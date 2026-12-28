const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const Project = require('../src/models/projectModel');
const packageJson = require('../package.json');

jest.setTimeout(20000);

const src = path.join(__dirname, '..', 'src');

describe('Gestão de Projetos (Projeto 15) - estrutura do domínio', () => {
  it('deve conter os models e controllers do domínio', () => {
    [
      'models/userModel.js',
      'models/projectModel.js',
      'models/taskModel.js',
      'models/teamMemberModel.js',
      'models/inventoryModel.js',
      'controllers/authController.js',
      'controllers/projectController.js',
      'controllers/taskController.js',
      'controllers/teamMemberController.js',
      'controllers/estoqueController.js',
    ].forEach((f) => expect(fs.existsSync(path.join(src, f))).toBe(true));
  });

  it('deve conter as rotas do domínio como plugins Hapi', () => {
    ['auth', 'projects', 'tasks', 'teamMembers', 'estoque'].forEach((name) => {
      const plugin = require(`../src/routes/${name}`);
      expect(typeof plugin.register).toBe('function');
      expect(plugin.name).toBeTruthy();
    });
  });

  it('deve rejeitar projeto sem nome e sem data de início', () => {
    const error = new Project({}).validateSync();
    expect(error.errors.name).toBeDefined();
    expect(error.errors.startDate).toBeDefined();
    expect(error.errors.createdBy).toBeDefined();
  });

  it('não deve depender mais do Express', () => {
    expect(packageJson.dependencies).not.toHaveProperty('express');
    const routeFiles = fs.readdirSync(path.join(src, 'routes'));
    routeFiles.forEach((file) => {
      const content = fs.readFileSync(path.join(src, 'routes', file), 'utf8');
      expect(content).not.toMatch(/require\(['"]express['"]\)/);
    });
  });

  it('deve registrar as rotas de domínio no servidor Hapi', async () => {
    const { buildServer } = require('../server');
    const server = await buildServer();
    const routes = server
      .table()
      .map((route) => `${String(route.method).toUpperCase()} ${route.path}`);

    expect(routes).toEqual(expect.arrayContaining([
      'GET /api/health',
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/projects',
      'POST /api/projects',
      'PUT /api/projects/{id}',
      'DELETE /api/projects/{id}',
      'GET /api/tasks',
      'POST /api/tasks',
      'GET /api/team-members',
      'POST /api/team-members',
      'GET /api/estoque',
      'PUT /api/estoque/{id}/stock',
    ]));
    await server.stop();
  });
});

const describeIntegration = process.env.MONGO_URI ? describe : describe.skip;

describeIntegration('Gestão de Projetos (Projeto 15) - API Hapi com MongoDB', () => {
  const mongoose = require('mongoose');
  const { buildServer, connectDb } = require('../server');

  let app;
  let token;
  let userId;

  const request = async (method, url, { payload, authToken = token } = {}) => {
    const headers = {};
    if (authToken) headers.authorization = `Bearer ${authToken}`;
    if (payload !== undefined) headers['content-type'] = 'application/json';
    const response = await app.inject({ method, url, payload, headers });
    let result;
    try {
      result = JSON.parse(response.payload);
    } catch (error) {
      result = response.payload;
    }
    return { statusCode: response.statusCode, result };
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
    await connectDb(process.env.MONGO_URI);
    await mongoose.connection.dropDatabase();
    app = await buildServer();
  });

  afterAll(async () => {
    if (app) await app.stop();
    await mongoose.disconnect();
  });

  it('responde health e protege rotas autenticadas', async () => {
    const health = await request('GET', '/api/health', { authToken: null });
    expect(health.statusCode).toBe(200);
    expect(health.result.status).toBe('online');

    const unauthorized = await request('GET', '/api/projects', { authToken: null });
    expect(unauthorized.statusCode).toBe(401);
    expect(unauthorized.result.error).toBe('Token não fornecido');
  });

  it('registra, autentica e rejeita credenciais inválidas', async () => {
    const invalid = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Sem Senha', email: 'sem@teste.com' },
    });
    expect(invalid.statusCode).toBe(400);

    const shortPassword = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Curto', email: 'curto@teste.com', password: '123' },
    });
    expect(shortPassword.statusCode).toBe(400);

    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Gerente Teste',
        email: 'gerente@teste.com',
        password: 'senha123',
        role: 'gerente',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.token).toBeTruthy();
    expect(registered.result.user).toMatchObject({
      name: 'Gerente Teste',
      email: 'gerente@teste.com',
      role: 'gerente',
    });
    token = registered.result.token;
    userId = registered.result.user.id;

    const duplicate = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Outro', email: 'gerente@teste.com', password: 'senha123' },
    });
    expect(duplicate.statusCode).toBe(400);

    const wrongLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'gerente@teste.com', password: 'errada' },
    });
    expect(wrongLogin.statusCode).toBe(401);

    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'gerente@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    expect(login.result.token).toBeTruthy();

    const invalidToken = await request('GET', '/api/projects', { authToken: 'token-invalido' });
    expect(invalidToken.statusCode).toBe(401);
  });

  it('executa CRUD de projetos usando o usuário do token como createdBy', async () => {
    const missing = await request('POST', '/api/projects', {
      payload: { name: 'Projeto sem data' },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/projects', {
      payload: {
        name: 'Projeto Alfa',
        description: 'Projeto de teste',
        startDate: '2026-01-15',
        endDate: '2026-06-30',
        budget: 50000,
        status: 'cancelado',
        createdBy: '000000000000000000000000',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.name).toBe('Projeto Alfa');
    expect(created.result.status).toBe('ativo');
    expect(created.result.createdBy).toBe(userId);
    const projectId = created.result._id;

    const list = await request('GET', '/api/projects');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === projectId)).toBe(true);

    const byId = await request('GET', `/api/projects/${projectId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.createdBy.email).toBe('gerente@teste.com');

    const updated = await request('PUT', `/api/projects/${projectId}`, {
      payload: { name: 'Projeto Alfa Atualizado', status: 'concluido', budget: 65000 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Projeto Alfa Atualizado');
    expect(updated.result.status).toBe('concluido');
    expect(updated.result.budget).toBe(65000);

    const invalidBudget = await request('PUT', `/api/projects/${projectId}`, {
      payload: { budget: -10 },
    });
    expect(invalidBudget.statusCode).toBe(400);

    const invalidId = await request('GET', '/api/projects/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/projects/${projectId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/projects/${projectId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de tarefas e filtro por projeto', async () => {
    const project = await request('POST', '/api/projects', {
      payload: { name: 'Projeto Tarefas', startDate: '2026-02-01' },
    });
    expect(project.statusCode).toBe(201);
    const projectId = project.result._id;

    const missing = await request('POST', '/api/tasks', {
      payload: { title: 'Tarefa sem projeto' },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/tasks', {
      payload: {
        title: 'Definir escopo',
        description: 'Documento de escopo',
        status: 'em_andamento',
        priority: 'alta',
        project: projectId,
        dueDate: '2026-03-10',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.title).toBe('Definir escopo');
    expect(created.result.status).toBe('em_andamento');
    expect(created.result.priority).toBe('alta');
    expect(created.result.project).toBe(projectId);
    const taskId = created.result._id;

    const list = await request('GET', `/api/tasks?projectId=${projectId}`);
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === taskId)).toBe(true);

    const invalidFilter = await request('GET', '/api/tasks?projectId=invalido');
    expect(invalidFilter.statusCode).toBe(400);

    const byId = await request('GET', `/api/tasks/${taskId}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/tasks/${taskId}`, {
      payload: { title: 'Escopo aprovado', status: 'concluida', completed: true },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.title).toBe('Escopo aprovado');
    expect(updated.result.status).toBe('concluida');
    expect(updated.result.completed).toBe(true);

    const invalidId = await request('GET', '/api/tasks/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/tasks/${taskId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/tasks/${taskId}`);
    expect(notFound.statusCode).toBe(404);

    await request('DELETE', `/api/projects/${projectId}`);
  });

  it('executa CRUD de membros da equipe e vínculo com projeto', async () => {
    const project = await request('POST', '/api/projects', {
      payload: { name: 'Projeto Equipe', startDate: '2026-04-01' },
    });
    expect(project.statusCode).toBe(201);
    const projectId = project.result._id;

    const missing = await request('POST', '/api/team-members', {
      payload: { name: 'Sem Projeto', email: 'semprojeto@teste.com' },
    });
    expect(missing.statusCode).toBe(400);

    const invalidProject = await request('POST', '/api/team-members', {
      payload: { name: 'Inválido', email: 'invalido@teste.com', project: 'nao-e-id' },
    });
    expect(invalidProject.statusCode).toBe(400);

    const notFoundProject = await request('POST', '/api/team-members', {
      payload: {
        name: 'Projeto inexistente',
        email: 'inexistente@teste.com',
        project: new mongoose.Types.ObjectId().toString(),
      },
    });
    expect(notFoundProject.statusCode).toBe(404);

    const created = await request('POST', '/api/team-members', {
      payload: {
        name: 'Ana Desenvolvedora',
        email: 'ana@teste.com',
        role: 'Desenvolvedora',
        project: projectId,
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.name).toBe('Ana Desenvolvedora');
    expect(created.result.project).toBe(projectId);
    const memberId = created.result._id;

    const projectWithMember = await request('GET', `/api/projects/${projectId}`);
    expect(projectWithMember.statusCode).toBe(200);
    expect(projectWithMember.result.teamMembers.some((m) => (m._id || m) === memberId)).toBe(true);

    const duplicate = await request('POST', '/api/team-members', {
      payload: { name: 'Outra Ana', email: 'ana@teste.com', project: projectId },
    });
    expect(duplicate.statusCode).toBe(400);

    const list = await request('GET', '/api/team-members');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === memberId)).toBe(true);

    const byId = await request('GET', `/api/team-members/${memberId}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/team-members/${memberId}`, {
      payload: { name: 'Ana Souza', role: 'Tech Lead' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Ana Souza');
    expect(updated.result.role).toBe('Tech Lead');

    const removed = await request('DELETE', `/api/team-members/${memberId}`);
    expect(removed.statusCode).toBe(200);

    const projectAfterDelete = await request('GET', `/api/projects/${projectId}`);
    expect(projectAfterDelete.result.teamMembers.some((m) => (m._id || m) === memberId)).toBe(false);

    const notFound = await request('GET', `/api/team-members/${memberId}`);
    expect(notFound.statusCode).toBe(404);

    await request('DELETE', `/api/projects/${projectId}`);
  });

  it('executa CRUD e movimentação de estoque', async () => {
    const invalid = await request('POST', '/api/estoque', {
      payload: { name: 'Sem SKU' },
    });
    expect(invalid.statusCode).toBe(400);

    const created = await request('POST', '/api/estoque', {
      payload: {
        name: 'Notebook de testes',
        sku: 'NOTE-001',
        quantity: 2,
        minQuantity: 5,
        category: 'eletronico',
        price: 3200,
      },
    });
    expect(created.statusCode).toBe(201);
    const itemId = created.result._id;

    const lowStock = await request('GET', '/api/estoque?lowStock=true');
    expect(lowStock.statusCode).toBe(200);
    expect(lowStock.result.some((item) => item._id === itemId)).toBe(true);

    const byId = await request('GET', `/api/estoque/${itemId}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/estoque/${itemId}`, {
      payload: { name: 'Notebook corporativo', price: 3500 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Notebook corporativo');
    expect(updated.result.price).toBe(3500);

    const stock = await request('PUT', `/api/estoque/${itemId}/stock`, {
      payload: { quantity: 10 },
    });
    expect(stock.statusCode).toBe(200);
    expect(stock.result.quantity).toBe(10);

    const invalidStock = await request('PUT', `/api/estoque/${itemId}/stock`, {
      payload: { quantity: -1 },
    });
    expect(invalidStock.statusCode).toBe(400);

    const missingStock = await request('PUT', `/api/estoque/${itemId}/stock`, {
      payload: {},
    });
    expect(missingStock.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/estoque/${itemId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/estoque/${itemId}`);
    expect(notFound.statusCode).toBe(404);
  });
});

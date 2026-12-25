const path = require('path');
const fs = require('fs');

const src = path.join(__dirname, '..', 'src');

describe('Gestão de Projetos (Projeto 15) - estrutura do domínio', () => {
  it('deve conter os models de project, task e teamMember', () => {
    ['models/projectModel.js', 'models/taskModel.js', 'models/teamMemberModel.js'].forEach((f) =>
      expect(fs.existsSync(path.join(src, f))).toBe(true)
    );
  });

  it('deve conter as rotas do domínio', () => {
    ['routes/projects.js', 'routes/tasks.js', 'routes/teamMembers.js'].forEach((f) =>
      expect(fs.existsSync(path.join(src, f))).toBe(true)
    );
  });

  it('controllers devem exportar funções CRUD', () => {
    const projectController = require('../src/controllers/projectController');
    expect(typeof projectController.getAllProjects).toBe('function');
    expect(typeof projectController.createProject).toBe('function');
  });
});

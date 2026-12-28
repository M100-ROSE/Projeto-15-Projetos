# Gestão de Projetos - Projeto 15

API REST em **Hapi** (`@hapi/hapi`) + **MongoDB (Mongoose)** para gerenciar projetos, tarefas, membros de equipe e estoque, com autenticação JWT. O frontend React permite login, dashboard e CRUD de tarefas.

Não há cálculo automático de prazo, gráfico de Gantt, acompanhamento em tempo real nem outras integrações externas nesta versão.

## Tecnologias

- **Frontend:** React 18, React Router, Axios, CSS próprio
- **Backend:** Node.js 18+, Hapi, Mongoose
- **Banco:** MongoDB
- **Autenticação:** JWT (`jsonwebtoken`) e hash com `bcryptjs`; rotas protegidas por um pre-handler nativo do Hapi
- **Testes:** Jest (estruturais e de integração com MongoDB)

## Estrutura

```
backend/
  server.js                 # servidor Hapi, plugins de rota e conexão MongoDB
  src/
    controllers/            # handlers Hapi (request, h)
    middleware/auth.js      # validação do token JWT
    models/
    routes/                 # plugins Hapi por domínio
    utils/
  tests/projetos.test.js
frontend/
  src/
    config.js
    pages/
    services/
  public/
```

## Configuração

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start        # ou npm run dev
```

Variáveis de ambiente:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `JWT_SECRET` | Sim | Segredo para assinar/validar tokens JWT. O servidor não inicia sem ela. |
| `MONGO_URI` | Recomendada | URI do MongoDB. Padrão: `mongodb://localhost:27017/projetos_db`. |
| `PORT` | Não | Porta HTTP do backend. Padrão: `5000`. |
| `CORS_ORIGIN` | Não | Origens permitidas, separadas por vírgula. Padrão: `http://localhost:3000`. |

O backend precisa de um MongoDB acessível. Exemplo com Docker:

```bash
docker run -d --name projetos-mongo -p 27017:27017 mongo:7
```

### Frontend

```bash
cd frontend
npm install
npm start        # http://localhost:3000
```

O frontend usa `REACT_APP_API_URL` (padrão `http://localhost:5000`). A tela de login autentica em `/api/auth/login`; o usuário pode ser criado via `POST /api/auth/register`. A rota `/tarefas` lista, cria, edita e remove tarefas usando `/api/tasks`. Como não há tela de projetos, o formulário de tarefa pede o ID do projeto (obtido via API em `/api/projects`).

## API

Exceto `/api/health` e `/api/auth/*`, todas as rotas exigem `Authorization: Bearer <token>` e retornam `401` com `{ "error": "..." }` quando o token falta ou é inválido.

### Autenticação

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica se o servidor está online. |
| `POST` | `/api/auth/register` | Cria usuário (`name`, `email`, `password`, `role` opcional: `admin`, `gerente`, `funcionario`, `cliente`). Retorna `201` com token e usuário sem senha. |
| `POST` | `/api/auth/login` | Autentica com `email` e `password`. Retorna `200` com token JWT (validade de 1h) e usuário. |

### Projetos (`Project`)

Campos: `name` e `startDate` (obrigatórios), `description`, `status` (`ativo`, `concluido`, `cancelado`; criado sempre como `ativo`), `endDate`, `budget` (não negativo), `createdBy` (preenchido com o usuário do token), `teamMembers`, `tasks`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/projects` | Lista projetos (ordem de criação decrescente). |
| `POST` | `/api/projects` | Cria projeto vinculado ao usuário autenticado. |
| `GET` | `/api/projects/{id}` | Busca projeto por ID, com `createdBy`, `teamMembers` e `tasks` populados. |
| `PUT` | `/api/projects/{id}` | Atualiza projeto. |
| `DELETE` | `/api/projects/{id}` | Remove apenas o projeto (tarefas e membros vinculados não são removidos em cascata). |

### Tarefas (`Task`)

Campos: `title` e `project` (obrigatórios), `description`, `status` (`pendente`, `em_andamento`, `concluida`; padrão `pendente`), `priority` (`baixa`, `media`, `alta`; padrão `media`), `assignee` (ID de `TeamMember`), `dueDate`, `completed` (padrão `false`).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/tasks` | Lista tarefas; aceita `?projectId=` (ou `?project=`) para filtrar por projeto. |
| `GET` | `/api/tasks/{id}` | Busca tarefa por ID. |
| `POST` | `/api/tasks` | Cria tarefa. |
| `PUT` | `/api/tasks/{id}` | Atualiza tarefa. |
| `DELETE` | `/api/tasks/{id}` | Remove tarefa. |

### Membros da equipe (`TeamMember`)

Campos: `name`, `email` (único) e `project` (obrigatórios), `role`, `user` (ID de `User`), `joinedAt`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/team-members` | Lista membros da equipe. |
| `POST` | `/api/team-members` | Cria membro vinculado a um projeto existente e o adiciona em `project.teamMembers`. |
| `GET` | `/api/team-members/{id}` | Busca membro por ID. |
| `PUT` | `/api/team-members/{id}` | Atualiza membro. |
| `DELETE` | `/api/team-members/{id}` | Remove membro e o retira de `project.teamMembers`. |

### Estoque (`Inventory`)

Campos: `name` e `sku` (obrigatórios; `sku` único), `quantity` (padrão `0`), `minQuantity` (padrão `5`), `maxQuantity` (padrão `100`), `unit` (padrão `un`), `category` (`eletronico`, `moveis`, `alimentos`, `vestuario`, `oficina`, `outros`; padrão `outros`), `price`, `supplier`, `status` (`ativo`, `inativo`, `esgotado`; padrão `ativo`).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/estoque` | Lista itens; aceita `?category=` e `?lowStock=true`. |
| `GET` | `/api/estoque/{id}` | Busca item por ID. |
| `POST` | `/api/estoque` | Cria item. |
| `PUT` | `/api/estoque/{id}` | Atualiza item. |
| `DELETE` | `/api/estoque/{id}` | Remove item. |
| `PUT` | `/api/estoque/{id}/stock` | Atualiza quantidade (`{ "quantity": 10 }`). |

## Testes

```bash
cd backend
npm test
```

- Sem `MONGO_URI`, executam 5 testes estruturais (models/controllers, plugins Hapi, validação de projeto, ausência de Express, registro das rotas no servidor Hapi).
- Com `MONGO_URI`, executam também 6 testes de integração contra MongoDB (health/autenticação, registro/login, CRUD de projetos, tarefas, membros da equipe e estoque).

Exemplo:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/projetos_test npm test
```

No PowerShell:

```powershell
$env:MONGO_URI="mongodb://127.0.0.1:27017/projetos_test"; npm test
```

Build do frontend:

```bash
cd frontend
npm run build
```

## Limitações conhecidas

- Não há cálculo automático de prazos, cronograma/Gantt ou acompanhamento em tempo real.
- O frontend cobre login, dashboard e CRUD de tarefas; projetos, membros da equipe e estoque são acessíveis apenas pela API.
- No frontend, o cadastro de tarefa exige informar manualmente o ID do projeto e, opcionalmente, o ID do responsável.
- Não há tela de cadastro de usuário no frontend (use `POST /api/auth/register`).
- O `role` do usuário é armazenado no token, mas não há autorização por perfil nas rotas (qualquer usuário autenticado pode gerenciar os cadastros).
- Excluir um projeto não remove em cascata suas tarefas nem seus membros de equipe.

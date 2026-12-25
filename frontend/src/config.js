const config = {
  "appName": "Projetos",
  "description": "Gestão de Projetos — tarefas, equipes, prazos e acompanhamento de entregas.",
  "tagline": "Gestão de projetos",
  "resource": {
    "route": "/projetos",
    "listPath": "/api/projects",
    "label": "Projetos",
    "subtitle": "Projetos em andamento",
    "fields": [
      {
        "name": "name",
        "label": "Nome do projeto",
        "required": true
      },
      {
        "name": "description",
        "label": "Descrição"
      },
      {
        "name": "startDate",
        "label": "Data de início",
        "type": "date",
        "required": true
      },
      {
        "name": "budget",
        "label": "Orçamento (R$)",
        "type": "number"
      },
      {
        "name": "createdBy",
        "label": "Criado por (usuário logado)",
        "type": "user",
        "required": true
      }
    ],
    "columns": [
      {
        "key": "name",
        "label": "Projeto"
      },
      {
        "key": "status",
        "label": "Status"
      },
      {
        "key": "startDate",
        "label": "Início"
      },
      {
        "key": "budget",
        "label": "Orçamento"
      }
    ]
  },
  "dashboardCards": [
    {
      "label": "Módulos",
      "value": "3",
      "hint": "Projetos, tarefas, equipe"
    },
    {
      "label": "API",
      "value": "REST",
      "hint": "JWT + MongoDB"
    }
  ]
};

export default config;

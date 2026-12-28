const config = {
  appName: "Gestão de Projetos",
  description: "Gestão de Projetos — projetos, tarefas, equipe e estoque.",
  tagline: "Controle de projetos",
  resource: {
    route: "/tarefas",
    listPath: "/api/tasks",
    label: "Tarefas",
    subtitle: "Tarefas dos projetos",
    fields: [
      { name: "title", label: "Título", required: true },
      { name: "description", label: "Descrição" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["pendente", "em_andamento", "concluida"],
        default: "pendente"
      },
      {
        name: "priority",
        label: "Prioridade",
        type: "select",
        options: ["baixa", "media", "alta"],
        default: "media"
      },
      { name: "project", label: "Projeto (ID)", required: true, placeholder: "ID do projeto" },
      { name: "assignee", label: "Responsável (ID)", placeholder: "Opcional" },
      { name: "dueDate", label: "Prazo (AAAA-MM-DD)", placeholder: "2026-12-31" }
    ],
    columns: [
      { key: "title", label: "Título" },
      { key: "status", label: "Status" },
      { key: "priority", label: "Prioridade" },
      { key: "project", label: "Projeto" },
      { key: "dueDate", label: "Prazo" }
    ]
  },
  dashboardCards: [
    { label: "Módulos", value: "4", hint: "Projetos, tarefas, equipe e estoque" },
    { label: "Diferencial", value: "Hapi", hint: "API REST com autenticação JWT" }
  ]
};
export default config;

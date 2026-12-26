const config = {
  appName: "Gestão de Projetos",
  description: "Gestão de Projetos — tarefas, prazos e cálculo de prazo.",
  tagline: "Controle de projetos",
  resource: {
    route: "/tarefas",
    listPath: "/api/tarefas",
    label: "Tarefas",
    subtitle: "Tarefas do projeto",
    fields: [
      { name: "titulo", label: "Título", required: true },
      { name: "descricao", label: "Descrição" },
      { name: "prazo", label: "Prazo", required: true },
      { name: "status", label: "Status" }
    ],
    columns: [
      { key: "titulo", label: "Título" },
      { key: "descricao", label: "Descrição" },
      { key: "prazo", label: "Prazo" },
      { key: "status", label: "Status" }
    ],
    cards: [
      { label: "Módulos", value: "3", hint: "Tarefas, prazos, status" },
      { label: "Diferencial", value: "Prazo", hint: "cálculo de prazo estimado" }
    ]
  }
};
export default config;
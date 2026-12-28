# Sistema de Gestão de Projetos - Projeto 15

## Descrição
Sistema completo para gestão de projetos com módulos de **Tarefas, Equipes, Prazos e Acompanhamento de Entregas**.

## Tecnologias
- **Frontend:** React 18 + CSS próprio
- **Backend:** Node.js + Hapi (`@hapi/hapi`) + MongoDB (Mongoose)
- **API:** RESTful com JWT
- **Testes:** Jest

## Estrutura do Projeto
```
backend/
  ├── src/
  ├── models/
  └── server.js
frontend/
  ├── src/
  └── public/
docs/
```

## Instruções Rápidas

### Backend
```bash
cd backend
npm install
npm run dev      # Start no localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm start       # Start no localhost:3000
```

### Acesse o Painel de Projetos
Abra `http://localhost:3000/projetos` e faça login como gerente ou membro da equipe.

## Módulos
- [Tarefas](#tarefas) - Criação, atribuição e rastreamento de tarefas
- [Equipes](#equipes) - Gestão de membros e equipes projetuais
- [Prazos](#prazos) - Cronograma e vencimentos de entregas
- [Acompanhamento](#acompanhamento) - Progresso em tempo real das entregas

## README
Este é o arquivo README profissional com imagens e instruções.

---

*Projeto 15/15*
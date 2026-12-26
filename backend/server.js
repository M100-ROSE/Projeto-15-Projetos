const Hapi = require('@hapi/hapi');
const mongoose = require('mongoose');
const Joi = require('joi');
const init = async () => {
  const server = Hapi.server({ port: process.env.PORT || 5000, host: '0.0.0.0' });
  await server.register(require('@hapi/inert'));
  await server.register(require('vision'));
  server.route({
    method: 'GET', path: '/api/health',
    handler: (request, h) => ({ status: 'online', service: 'Projetos', timestamp: new Date().toISOString() })
  });
  server.route({ method: 'GET', path: '/api/tarefas', handler: (request, h) => [] });
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/projetos_db');
  await server.start();
  console.log('Servidor rodando na porta ' + server.info.port);
};
init();
module.exports = { init };
const projectController = require('../controllers/projectController');
const authMiddleware = require('../middleware/auth');

const authenticated = { pre: [{ method: authMiddleware }] };

module.exports = {
  name: 'projects-routes',
  register(server) {
    server.route([
      {
        method: 'GET',
        path: '/',
        options: authenticated,
        handler: projectController.getAllProjects,
      },
      {
        method: 'POST',
        path: '/',
        options: authenticated,
        handler: projectController.createProject,
      },
      {
        method: 'GET',
        path: '/{id}',
        options: authenticated,
        handler: projectController.getProjectById,
      },
      {
        method: 'PUT',
        path: '/{id}',
        options: authenticated,
        handler: projectController.updateProject,
      },
      {
        method: 'DELETE',
        path: '/{id}',
        options: authenticated,
        handler: projectController.deleteProject,
      },
    ]);
  },
};

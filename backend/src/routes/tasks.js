const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/auth');

const authenticated = { pre: [{ method: authMiddleware }] };

module.exports = {
  name: 'tasks-routes',
  register(server) {
    server.route([
      {
        method: 'GET',
        path: '/',
        options: authenticated,
        handler: taskController.getAllTasks,
      },
      {
        method: 'GET',
        path: '/{id}',
        options: authenticated,
        handler: taskController.getTaskById,
      },
      {
        method: 'POST',
        path: '/',
        options: authenticated,
        handler: taskController.createTask,
      },
      {
        method: 'PUT',
        path: '/{id}',
        options: authenticated,
        handler: taskController.updateTask,
      },
      {
        method: 'DELETE',
        path: '/{id}',
        options: authenticated,
        handler: taskController.deleteTask,
      },
    ]);
  },
};

const estoqueController = require('../controllers/estoqueController');
const authMiddleware = require('../middleware/auth');

const authenticated = { pre: [{ method: authMiddleware }] };

module.exports = {
  name: 'estoque-routes',
  register(server) {
    server.route([
      {
        method: 'GET',
        path: '/',
        options: authenticated,
        handler: estoqueController.getAll,
      },
      {
        method: 'GET',
        path: '/{id}',
        options: authenticated,
        handler: estoqueController.getById,
      },
      {
        method: 'POST',
        path: '/',
        options: authenticated,
        handler: estoqueController.create,
      },
      {
        method: 'PUT',
        path: '/{id}',
        options: authenticated,
        handler: estoqueController.update,
      },
      {
        method: 'DELETE',
        path: '/{id}',
        options: authenticated,
        handler: estoqueController.remove,
      },
      {
        method: 'PUT',
        path: '/{id}/stock',
        options: authenticated,
        handler: estoqueController.updateStock,
      },
    ]);
  },
};

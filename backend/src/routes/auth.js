const authController = require('../controllers/authController');

module.exports = {
  name: 'auth-routes',
  register(server) {
    server.route([
      {
        method: 'POST',
        path: '/register',
        handler: authController.register,
      },
      {
        method: 'POST',
        path: '/login',
        handler: authController.login,
      },
    ]);
  },
};

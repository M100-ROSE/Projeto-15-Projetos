const teamMemberController = require('../controllers/teamMemberController');
const authMiddleware = require('../middleware/auth');

const authenticated = { pre: [{ method: authMiddleware }] };

module.exports = {
  name: 'team-members-routes',
  register(server) {
    server.route([
      {
        method: 'GET',
        path: '/',
        options: authenticated,
        handler: teamMemberController.getAllTeamMembers,
      },
      {
        method: 'POST',
        path: '/',
        options: authenticated,
        handler: teamMemberController.createTeamMember,
      },
      {
        method: 'GET',
        path: '/{id}',
        options: authenticated,
        handler: teamMemberController.getTeamMemberById,
      },
      {
        method: 'PUT',
        path: '/{id}',
        options: authenticated,
        handler: teamMemberController.updateTeamMember,
      },
      {
        method: 'DELETE',
        path: '/{id}',
        options: authenticated,
        handler: teamMemberController.deleteTeamMember,
      },
    ]);
  },
};

const express = require('express');
const router = express.Router();
const teamMemberController = require('../controllers/teamMemberController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, teamMemberController.getAllTeamMembers);
router.post('/', authMiddleware, teamMemberController.createTeamMember);
router.get('/:id', authMiddleware, teamMemberController.getTeamMemberById);
router.put('/:id', authMiddleware, teamMemberController.updateTeamMember);
router.delete('/:id', authMiddleware, teamMemberController.deleteTeamMember);

module.exports = router;
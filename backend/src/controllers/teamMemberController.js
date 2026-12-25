const TeamMember = require('../models/teamMemberModel');
const Project = require('../models/projectModel');

// GET /api/team-members - Listar todos os membros da equipe
exports.getAllTeamMembers = async (req, res) => {
  try {
    const members = await TeamMember.find({}).sort({ createdAt: -1 });
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar membros da equipe' });
  }
};

// POST /api/team-members - Vincular membro a um projeto
exports.createTeamMember = async (req, res) => {
  try {
    const { name, email, role, project } = req.body;
    
    // Verificar se o projeto existe
    const projectDoc = await Project.findById(project);
    if (!projectDoc) {
      return res.status(404).json({ error: 'Projeto não encontrado' });
    }
    
    // Verificar se o e-mail já existe
    const existing = await TeamMember.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: 'E-mail já cadastrado' });
    }
    
    const member = new TeamMember({
      name,
      email,
      role,
      project,
    });
    
    const saved = await member.save();
    
    // Adicionar o membro à lista de membros do projeto
    if (projectDoc.teamMembers.includes(saved._id)) {
      // já incluso
    } else {
      projectDoc.teamMembers.push(saved._id);
      await projectDoc.save();
    }
    
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// GET /api/team-members/:id - Buscar membro por ID
exports.getTeamMemberById = async (req, res) => {
  try {
    const { id } = req.params;
    const member = await TeamMember.findById(id);
    if (!member) {
      return res.status(404).json({ error: 'Membro da equipe não encontrado' });
    }
    res.json(member);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar membro' });
  }
};

// PUT /api/team-members/:id - Atualizar membro da equipe
exports.updateTeamMember = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const member = await TeamMember.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!member) {
      return res.status(404).json({ error: 'Membro da equipe não encontrado' });
    }
    res.json(member);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE /api/team-members/:id - Remover membro da equipe
exports.deleteTeamMember = async (req, res) => {
  try {
    const { id } = req.params;
    const member = await TeamMember.findByIdAndDelete(id);
    if (!member) {
      return res.status(404).json({ error: 'Membro da equipe não encontrado' });
    }
    // Remover o membro da lista do projeto
    if (member.project) {
      const project = await Project.findById(member.project);
      if (project) {
        project.teamMembers.pull(member._id);
        await project.save();
      }
    }
    res.json({ message: 'Membro da equipe removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover membro' });
  }
};
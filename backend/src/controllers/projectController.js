const Project = require('../models/projectModel');
const Task = require('../models/taskModel');
const TeamMember = require('../models/teamMemberModel');

// GET /api/projects - Listar todos os projetos
exports.getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find({}).sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar projetos' });
  }
};

// POST /api/projects - Criar novo projeto
exports.createProject = async (req, res) => {
  try {
    const { name, description, startDate, endDate, budget, createdBy } = req.body;
    
    const project = new Project({
      name,
      description,
      status: 'ativo',
      startDate,
      endDate,
      budget,
      createdBy,
    });
    
    const saved = await project.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// GET /api/projects/:id - Buscar projeto por ID
exports.getProjectById = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ error: 'Projeto não encontrado' });
    }
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar projeto' });
  }
};

// PUT /api/projects/:id - Atualizar projeto
exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const project = await Project.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!project) {
      return res.status(404).json({ error: 'Projeto não encontrado' });
    }
    res.json(project);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE /api/projects/:id - Remover projeto
exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findByIdAndDelete(id);
    if (!project) {
      return res.status(404).json({ error: 'Projeto não encontrado' });
    }
    res.json({ message: 'Projeto removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover projeto' });
  }
};
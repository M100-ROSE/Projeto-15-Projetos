const Project = require('../models/projectModel');
const { isValidObjectId, pick, handleError } = require('../utils/http');

const PROJECT_FIELDS = [
  'name',
  'description',
  'status',
  'startDate',
  'endDate',
  'budget',
];

exports.getAllProjects = async (request, h) => {
  try {
    const projects = await Project.find({})
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    return projects;
  } catch (error) {
    return handleError(h, error, 'Erro ao listar projetos');
  }
};

exports.createProject = async (request, h) => {
  try {
    const projectData = pick(request.payload, PROJECT_FIELDS);
    projectData.status = 'ativo';
    projectData.createdBy = request.user.id;
    const project = new Project(projectData);
    const saved = await project.save();
    return h.response(saved).code(201);
  } catch (error) {
    return handleError(h, error, 'Erro ao criar projeto');
  }
};

exports.getProjectById = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const project = await Project.findById(id)
      .populate('createdBy', 'name email')
      .populate('teamMembers', 'name email role')
      .populate('tasks', 'title status priority dueDate');
    if (!project) {
      return h.response({ error: 'Projeto não encontrado' }).code(404);
    }
    return project;
  } catch (error) {
    return handleError(h, error, 'Erro ao buscar projeto');
  }
};

exports.updateProject = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const updateData = pick(request.payload, PROJECT_FIELDS);
    const project = await Project.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate('createdBy', 'name email');
    if (!project) {
      return h.response({ error: 'Projeto não encontrado' }).code(404);
    }
    return project;
  } catch (error) {
    return handleError(h, error, 'Erro ao atualizar projeto');
  }
};

exports.deleteProject = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const project = await Project.findByIdAndDelete(id);
    if (!project) {
      return h.response({ error: 'Projeto não encontrado' }).code(404);
    }
    return { message: 'Projeto removido com sucesso' };
  } catch (error) {
    return handleError(h, error, 'Erro ao remover projeto');
  }
};

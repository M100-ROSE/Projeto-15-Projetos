const TeamMember = require('../models/teamMemberModel');
const Project = require('../models/projectModel');
const { isValidObjectId, pick, handleError } = require('../utils/http');

const MEMBER_FIELDS = ['name', 'email', 'role', 'project', 'user'];

exports.getAllTeamMembers = async (request, h) => {
  try {
    const members = await TeamMember.find({})
      .populate('project', 'name status')
      .sort({ createdAt: -1 });
    return members;
  } catch (error) {
    return handleError(h, error, 'Erro ao listar membros da equipe');
  }
};

exports.createTeamMember = async (request, h) => {
  try {
    const { name, email, role, project, user } = request.payload || {};

    if (!project) {
      return h.response({ error: 'Projeto é obrigatório' }).code(400);
    }
    if (!isValidObjectId(project)) {
      return h.response({ error: 'ID do projeto inválido' }).code(400);
    }

    const projectDoc = await Project.findById(project);
    if (!projectDoc) {
      return h.response({ error: 'Projeto não encontrado' }).code(404);
    }

    if (email) {
      const existing = await TeamMember.findOne({ email: String(email).trim().toLowerCase() });
      if (existing) {
        return h.response({ error: 'E-mail já cadastrado' }).code(400);
      }
    }

    const member = new TeamMember(pick({ name, email, role, project, user }, MEMBER_FIELDS));
    const saved = await member.save();

    if (!projectDoc.teamMembers.some((memberId) => memberId.toString() === saved._id.toString())) {
      projectDoc.teamMembers.push(saved._id);
      await projectDoc.save();
    }

    return h.response(saved).code(201);
  } catch (error) {
    return handleError(h, error, 'Erro ao criar membro da equipe');
  }
};

exports.getTeamMemberById = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const member = await TeamMember.findById(id).populate('project', 'name status');
    if (!member) {
      return h.response({ error: 'Membro da equipe não encontrado' }).code(404);
    }
    return member;
  } catch (error) {
    return handleError(h, error, 'Erro ao buscar membro');
  }
};

exports.updateTeamMember = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const updateData = pick(request.payload, MEMBER_FIELDS);
    if (updateData.project && !isValidObjectId(updateData.project)) {
      return h.response({ error: 'ID do projeto inválido' }).code(400);
    }
    const member = await TeamMember.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate('project', 'name status');
    if (!member) {
      return h.response({ error: 'Membro da equipe não encontrado' }).code(404);
    }
    return member;
  } catch (error) {
    return handleError(h, error, 'Erro ao atualizar membro');
  }
};

exports.deleteTeamMember = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const member = await TeamMember.findByIdAndDelete(id);
    if (!member) {
      return h.response({ error: 'Membro da equipe não encontrado' }).code(404);
    }
    if (member.project) {
      const project = await Project.findById(member.project);
      if (project) {
        project.teamMembers.pull(member._id);
        await project.save();
      }
    }
    return { message: 'Membro da equipe removido com sucesso' };
  } catch (error) {
    return handleError(h, error, 'Erro ao remover membro');
  }
};

const Task = require('../models/taskModel');
const { isValidObjectId, pick, handleError } = require('../utils/http');

const TASK_FIELDS = [
  'title',
  'description',
  'status',
  'priority',
  'project',
  'assignee',
  'dueDate',
  'completed',
];

exports.getAllTasks = async (request, h) => {
  try {
    const { projectId, project } = request.query;
    const filter = {};
    const projectFilter = projectId || project;
    if (projectFilter) {
      if (!isValidObjectId(projectFilter)) {
        return h.response({ error: 'ID do projeto inválido' }).code(400);
      }
      filter.project = projectFilter;
    }
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return tasks;
  } catch (error) {
    return handleError(h, error, 'Erro ao listar tarefas');
  }
};

exports.createTask = async (request, h) => {
  try {
    const taskData = pick(request.payload, TASK_FIELDS);
    const task = new Task(taskData);
    const saved = await task.save();
    return h.response(saved).code(201);
  } catch (error) {
    return handleError(h, error, 'Erro ao criar tarefa');
  }
};

exports.getTaskById = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const task = await Task.findById(id);
    if (!task) {
      return h.response({ error: 'Tarefa não encontrada' }).code(404);
    }
    return task;
  } catch (error) {
    return handleError(h, error, 'Erro ao buscar tarefa');
  }
};

exports.updateTask = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const updateData = pick(request.payload, TASK_FIELDS);
    const task = await Task.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!task) {
      return h.response({ error: 'Tarefa não encontrada' }).code(404);
    }
    return task;
  } catch (error) {
    return handleError(h, error, 'Erro ao atualizar tarefa');
  }
};

exports.deleteTask = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const task = await Task.findByIdAndDelete(id);
    if (!task) {
      return h.response({ error: 'Tarefa não encontrada' }).code(404);
    }
    return { message: 'Tarefa removida com sucesso' };
  } catch (error) {
    return handleError(h, error, 'Erro ao remover tarefa');
  }
};

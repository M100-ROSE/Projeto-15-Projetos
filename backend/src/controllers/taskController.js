const Task = require('../models/taskModel');

// GET /api/tasks - Listar todas as tarefas
exports.getAllTasks = async (req, res) => {
  try {
    const { projectId } = req.query;
    let query = {};
    
    if (projectId) {
      query.project = projectId;
    }
    
    const tasks = await Task.find(query).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar tarefas' });
  }
};

// POST /api/tasks - Criar nova tarefa
exports.createTask = async (req, res) => {
  try {
    const { title, description, status, priority, project, assignee, dueDate } = req.body;
    
    const task = new Task({
      title,
      description,
      status: status || 'pendente',
      priority: priority || 'media',
      project,
      assignee,
      dueDate,
    });
    
    const saved = await task.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// GET /api/tasks/:id - Buscar tarefa por ID
exports.getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar tarefa' });
  }
};

// PUT /api/tasks/:id - Atualizar tarefa
exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const task = await Task.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    res.json(task);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE /api/tasks/:id - Remover tarefa
exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findByIdAndDelete(id);
    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    res.json({ message: 'Tarefa removida com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover tarefa' });
  }
};
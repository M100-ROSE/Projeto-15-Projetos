const mongoose = require('mongoose');

const taskStatus = ['pendente', 'em_andamento', 'concluida'];
const taskPriority = ['baixa', 'media', 'alta'];

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Título da tarefa é obrigatório'],
    trim: true,
  },
  description: {
    type: String,
  },
  status: {
    type: String,
    enum: taskStatus,
    default: 'pendente',
  },
  priority: {
    type: String,
    enum: taskPriority,
    default: 'media',
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Tarefa deve estar vinculada a um projeto'],
  },
  assignee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TeamMember',
  },
  dueDate: {
    type: Date,
  },
  completed: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Task', taskSchema);
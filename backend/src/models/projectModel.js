const mongoose = require('mongoose');

const projectStatus = ['ativo', 'concluido', 'cancelado'];

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do projeto é obrigatório'],
    trim: true,
  },
  description: {
    type: String,
  },
  status: {
    type: String,
    enum: projectStatus,
    default: 'ativo',
  },
  startDate: {
    type: Date,
    required: [true, 'Data de início é obrigatória'],
  },
  endDate: {
    type: Date,
  },
  budget: {
    type: Number,
    min: [0, 'Orçamento não pode ser negativo'],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Projeto deve ser criado por um usuário'],
  },
  teamMembers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TeamMember',
  }],
  tasks: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Project', projectSchema);
const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do item é obrigatório'],
    trim: true,
  },
  sku: {
    type: String,
    required: [true, 'SKU é obrigatório'],
    unique: true,
    trim: true,
  },
  quantity: {
    type: Number,
    default: 0,
    min: [0, 'Quantidade não pode ser negativa'],
  },
  minQuantity: {
    type: Number,
    default: 5,
    min: 0,
  },
  maxQuantity: {
    type: Number,
    default: 100,
  },
  unit: {
    type: String,
    default: 'un',
  },
  category: {
    type: String,
    enum: ['eletronico', 'moveis', 'alimentos', 'vestuario', 'oficina', 'outros'],
    default: 'outros',
  },
  price: {
    type: Number,
    default: 0,
    min: [0, 'Preço não pode ser negativo'],
  },
  supplier: {
    type: String,
    trim: true,
  },
  lastStockUpdate: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['ativo', 'inativo', 'esgotado'],
    default: 'ativo',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Inventory', inventorySchema);
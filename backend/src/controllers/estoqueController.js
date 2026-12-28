const Inventory = require('../models/inventoryModel');
const { isValidObjectId, pick, handleError } = require('../utils/http');

const INVENTORY_FIELDS = [
  'name',
  'sku',
  'quantity',
  'minQuantity',
  'maxQuantity',
  'unit',
  'category',
  'price',
  'supplier',
  'status',
];

exports.getAll = async (request, h) => {
  try {
    const { category, lowStock } = request.query;
    const query = {};
    if (category) {
      query.category = category;
    }

    const inventories = await Inventory.find(query).sort({ name: 1 });
    const filtered = lowStock === 'true'
      ? inventories.filter((item) => item.quantity <= item.minQuantity)
      : inventories;

    return filtered;
  } catch (error) {
    return handleError(h, error, 'Erro ao listar itens');
  }
};

exports.getById = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const item = await Inventory.findById(id);
    if (!item) {
      return h.response({ error: 'Item não encontrado' }).code(404);
    }
    return item;
  } catch (error) {
    return handleError(h, error, 'Erro ao buscar item');
  }
};

exports.create = async (request, h) => {
  try {
    const item = new Inventory(pick(request.payload, INVENTORY_FIELDS));
    const saved = await item.save();
    return h.response(saved).code(201);
  } catch (error) {
    return handleError(h, error, 'Erro ao criar item');
  }
};

exports.update = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const item = await Inventory.findByIdAndUpdate(
      id,
      pick(request.payload, INVENTORY_FIELDS),
      { new: true, runValidators: true }
    );
    if (!item) {
      return h.response({ error: 'Item não encontrado' }).code(404);
    }
    return item;
  } catch (error) {
    return handleError(h, error, 'Erro ao atualizar item');
  }
};

exports.remove = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const item = await Inventory.findByIdAndDelete(id);
    if (!item) {
      return h.response({ error: 'Item não encontrado' }).code(404);
    }
    return { message: 'Item removido com sucesso' };
  } catch (error) {
    return handleError(h, error, 'Erro ao remover item');
  }
};

exports.updateStock = async (request, h) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return h.response({ error: 'ID inválido' }).code(400);
    }
    const { quantity } = request.payload || {};
    if (quantity === undefined || quantity === null || quantity === '') {
      return h.response({ error: 'Quantidade é obrigatória' }).code(400);
    }
    const numericQuantity = Number(quantity);
    if (!Number.isFinite(numericQuantity) || numericQuantity < 0) {
      return h.response({ error: 'Quantidade deve ser um número não negativo' }).code(400);
    }

    const item = await Inventory.findById(id);
    if (!item) {
      return h.response({ error: 'Item não encontrado' }).code(404);
    }

    item.quantity = numericQuantity;
    item.lastStockUpdate = new Date();
    const saved = await item.save();
    return saved;
  } catch (error) {
    return handleError(h, error, 'Erro ao atualizar estoque');
  }
};

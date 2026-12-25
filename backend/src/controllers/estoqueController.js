const Inventory = require('../models/inventoryModel');

// GET /api/estoque - Listar todos os itens
exports.getAll = async (req, res) => {
  try {
    const { category, lowStock } = req.query;
    
    let query = {};
    if (category) {
      query.category = category;
    }
    
    const inventories = await Inventory.find(query).sort({ name: 1 });
    
    // Filtrar itens com estoque baixo se solicitado
    let filtered = inventories;
    if (lowStock === 'true') {
      filtered = inventories.filter(item => item.quantity <= item.minQuantity);
    }
    
    res.json(filtered);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar itens' });
  }
};

// GET /api/estoque/:id - Buscar item por ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Inventory.findById(id);
    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar item' });
  }
};

// POST /api/estoque - Criar item
exports.create = async (req, res) => {
  try {
    const itemData = req.body;
    const item = new Inventory(itemData);
    const saved = await item.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// PUT /api/estoque/:id - Atualizar item
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const item = await Inventory.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }
    res.json(item);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE /api/estoque/:id - Remover item
exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Inventory.findByIdAndDelete(id);
    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }
    res.json({ message: 'Item removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover item' });
  }
};

// PUT /api/estoque/:id/stock - Atualizar estoque (entrada/saída)
exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    
    if (quantity === undefined) {
      return res.status(400).json({ error: 'Quantidade é obrigatória' });
    }
    
    const item = await Inventory.findById(id);
    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }
    
    item.quantity = quantity;
    item.lastStockUpdate = new Date();
    const saved = await item.save();
    res.json(saved);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar estoque' });
  }
};
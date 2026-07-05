const Food = require('../models/Food');

exports.getFoods = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { where: { category } } : {};
    const foods = await Food.findAll(filter);
    res.json(foods);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching food items', error: error.message });
  }
};

exports.getFoodById = async (req, res) => {
  try {
    const food = await Food.findByPk(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Food item not found' });
    }
    res.json(food);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching food item', error: error.message });
  }
};

exports.createFood = async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    
    if (!name || !price) {
      return res.status(400).json({ message: 'Name and price are required' });
    }

    let image = null;
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    } else if (req.body.imageUrl) {
      image = req.body.imageUrl;
    }

    const food = await Food.create({
      name,
      description,
      price,
      image,
      category: category || 'General'
    });

    res.status(201).json({ message: 'Food item created successfully', food });
  } catch (error) {
    res.status(500).json({ message: 'Error creating food item', error: error.message });
  }
};

exports.updateFood = async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    const food = await Food.findByPk(req.params.id);

    if (!food) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    let image = food.image;
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    } else if (req.body.imageUrl) {
      image = req.body.imageUrl;
    }

    await food.update({
      name: name || food.name,
      description: description !== undefined ? description : food.description,
      price: price || food.price,
      image,
      category: category || food.category
    });

    res.json({ message: 'Food item updated successfully', food });
  } catch (error) {
    res.status(500).json({ message: 'Error updating food item', error: error.message });
  }
};

exports.deleteFood = async (req, res) => {
  try {
    const food = await Food.findByPk(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    await food.destroy();
    res.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting food item', error: error.message });
  }
};

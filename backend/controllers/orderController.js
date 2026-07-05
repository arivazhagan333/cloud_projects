const { Order, OrderItem } = require('../models/Order');
const Food = require('../models/Food');
const User = require('../models/User');
const { sequelize } = require('../config/db');

exports.createOrder = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { items, deliveryAddress, phone } = req.body;
    const userId = req.user.id;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order items are required' });
    }
    if (!deliveryAddress || !phone) {
      return res.status(400).json({ message: 'Delivery address and phone are required' });
    }

    let totalPrice = 0;
    const orderItemsToCreate = [];

    // Validate items and calculate total price
    for (const item of items) {
      const food = await Food.findByPk(item.foodId);
      if (!food) {
        await transaction.rollback();
        return res.status(404).json({ message: `Food item with ID ${item.foodId} not found` });
      }
      
      const price = parseFloat(food.price);
      const quantity = parseInt(item.quantity) || 1;
      totalPrice += price * quantity;

      orderItemsToCreate.push({
        foodId: food.id,
        quantity,
        price
      });
    }

    // Create Order
    const order = await Order.create({
      userId,
      totalPrice,
      deliveryAddress,
      phone,
      status: 'Pending'
    }, { transaction });

    // Create OrderItems
    const itemsWithOrderId = orderItemsToCreate.map(item => ({
      ...item,
      orderId: order.id
    }));

    await OrderItem.bulkCreate(itemsWithOrderId, { transaction });

    await transaction.commit();

    // Fetch the complete order with items
    const completeOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Food, as: 'food' }]
        }
      ]
    });

    res.status(201).json({ message: 'Order placed successfully', order: completeOrder });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: 'Error placing order', error: error.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let filter = {};
    // If not admin, restrict to user's own orders
    if (userRole !== 'admin') {
      filter = { where: { userId } };
    }

    const orders = await Order.findAll({
      ...filter,
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Food, as: 'food' }]
        },
        {
          model: User,
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders', error: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const validStatuses = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await order.update({ status });

    // Fetch updated order
    const updatedOrder = await Order.findByPk(id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Food, as: 'food' }]
        },
        {
          model: User,
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.json({ message: 'Order status updated successfully', order: updatedOrder });
  } catch (error) {
    res.status(500).json({ message: 'Error updating order status', error: error.message });
  }
};

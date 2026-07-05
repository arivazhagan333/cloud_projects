const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { connectDB, sequelize } = require('./config/db');

// Import models to register them
const User = require('./models/User');
const Food = require('./models/Food');
const { Order, OrderItem } = require('./models/Order');

const authRoutes = require('./routes/authRoutes');
const foodRoutes = require('./routes/foodRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Uploaded Images Statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/foods', foodRoutes);
app.use('/api/orders', orderRoutes);

// Serve Frontend Statically (allows running on a single port)
app.use(express.static(path.join(__dirname, '../frontend')));

// Fallback for single page navigation - serve frontend index.html
app.get('*', (req, res, next) => {
  if (req.url.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Database Synchronization and Start Server
const startServer = async () => {
  try {
    await connectDB();
    
    // Sync Database
    await sequelize.sync({ alter: true });
    console.log('Database synchronized successfully.');

    // Seed some initial food items if database is empty
    const foodCount = await Food.count();
    if (foodCount === 0) {
      await Food.bulkCreate([
        {
          name: 'Gourmet Truffle Pizza',
          description: 'A luxurious pizza topped with white truffle oil, wild mushrooms, fresh mozzarella, and microgreens.',
          price: 18.99,
          image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500',
          category: 'Pizza'
        },
        {
          name: 'Signature Wagyu Burger',
          description: 'Premium Wagyu beef patty, sharp white cheddar, caramelized onions, black truffle aioli, on a brioche bun.',
          price: 15.49,
          image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500',
          category: 'Burgers'
        },
        {
          name: 'Crispy Avocado Rolls',
          description: 'Fresh avocado, sun-dried tomatoes, and red onions rolled in a crispy wrapper, served with sweet chili sauce.',
          price: 9.99,
          image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500',
          category: 'Sides'
        },
        {
          name: 'Signature Iced Matcha Latte',
          description: 'Ceremonial grade Japanese Uji matcha whisked with organic oat milk and a touch of lavender syrup.',
          price: 5.99,
          image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=500',
          category: 'Drinks'
        },
        {
          name: 'Madagascar Vanilla Bean Panna Cotta',
          description: 'Silky panna cotta infused with real Madagascar vanilla beans, topped with a fresh raspberry coulis.',
          price: 7.99,
          image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500',
          category: 'Desserts'
        }
      ]);
      console.log('Database seeded with initial gourmet food items.');
    }

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
  }
};

startServer();

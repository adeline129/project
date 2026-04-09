// server.js
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// Helper function: check if user is admin
const isAdmin = (req) => req.user.role === 'admin';

// --------------------- AUTH ROUTES --------------------- //

// Register
app.post('/api/register', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, role || 'user']
    );

    res.status(201).json({ message: 'User registered', userId: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'Username or email already exists' });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'All fields required' });

    const [rows] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const user = rows[0];
    const validPass = await bcrypt.compare(password, user.password_hash);
    if (!validPass) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------- PRODUCT ROUTES --------------------- //

// Get all products
app.get('/api/products', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT p.id, p.name, p.price, p.stock, c.name as category
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add product (admin only)
app.post('/api/products', authenticateToken, async (req, res) => {
  if (!isAdmin(req)) return res.status(403).json({ error: 'Admin only' });

  try {
    const { name, price, stock = 0, category_id } = req.body;
    if (!name || !price || !category_id) {
      return res.status(400).json({ error: 'Name, price, and category required' });
    }

    const [result] = await pool.execute(
      'INSERT INTO products (name, price, stock, category_id) VALUES (?, ?, ?, ?)',
      [name, price, stock, category_id]
    );

    // Track stock as initial movement
    await pool.execute(
      'INSERT INTO stock_movements (product_id, user_id, type, quantity, description) VALUES (?, ?, ?, ?, ?)',
      [result.insertId, req.user.id, 'in', stock, 'Initial stock']
    );

    res.status(201).json({ message: 'Product added', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update stock
app.put('/api/products/:id/stock', authenticateToken, async (req, res) => {
  try {
    const { stock, type, description } = req.body;
    if (!stock || !type || !['in', 'out'].includes(type)) {
      return res.status(400).json({ error: 'Stock, type (in/out), and description required' });
    }

    // Check product exists
    const [products] = await pool.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (products.length === 0) return res.status(404).json({ error: 'Product not found' });

    let newStock = type === 'in' ? products[0].stock + stock : products[0].stock - stock;
    if (newStock < 0) return res.status(400).json({ error: 'Insufficient stock' });

    await pool.execute('UPDATE products SET stock = ? WHERE id = ?', [newStock, req.params.id]);

    // Add stock movement
    await pool.execute(
      'INSERT INTO stock_movements (product_id, user_id, type, quantity, description) VALUES (?, ?, ?, ?, ?)',
      [req.params.id, req.user.id, type, stock, description]
    );

    res.json({ message: 'Stock updated', stock: newStock });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete product (admin only)
app.delete('/api/products/:id', authenticateToken, async (req, res) => {
  if (!isAdmin(req)) return res.status(403).json({ error: 'Admin only' });

  try {
    const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Product not found' });

    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get stock movements (all users)
app.get('/api/stock-movements', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT sm.id, p.name as product, sm.type, sm.quantity, sm.description, u.username, sm.movement_date
      FROM stock_movements sm
      LEFT JOIN products p ON sm.product_id = p.id
      LEFT JOIN users u ON sm.user_id = u.id
      ORDER BY sm.movement_date DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
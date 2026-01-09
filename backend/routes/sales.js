const express = require('express');
const pool = require('../config/database');
const authenticateToken = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Get all sales
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate, meatType } = req.query;
    let query = 'SELECT * FROM sales WHERE 1=1';
    const params = [];

    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }
    if (meatType) {
      query += ' AND meat_type = ?';
      params.push(meatType);
    }

    query += ' ORDER BY date DESC, created_at DESC';

    const [sales] = await pool.query(query, params);
    res.json(sales);
  } catch (error) {
    console.error('Get sales error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create sale
router.post('/', authenticateToken, [
  body('date').notEmpty().withMessage('Date is required'),
  body('meat_type').isIn(['Boiler Chicken', 'Country Chicken', 'Goat']).withMessage('Invalid meat type'),
  body('kg').isFloat({ min: 0.01 }).withMessage('Kg must be greater than 0'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { date, meat_type, kg, amount } = req.body;
    // Round to 2 decimal places to avoid floating-point precision issues
    const kgRounded = Math.round(parseFloat(kg) * 100) / 100;
    const amountRounded = Math.round(parseFloat(amount) * 100) / 100;

    const [result] = await pool.query(
      'INSERT INTO sales (date, meat_type, kg, amount) VALUES (?, ?, ?, ?)',
      [date, meat_type, kgRounded, amountRounded]
    );

    res.status(201).json({ id: result.insertId, ...req.body });
  } catch (error) {
    console.error('Create sale error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update sale
router.put('/:id', authenticateToken, [
  body('date').notEmpty().withMessage('Date is required'),
  body('meat_type').isIn(['Boiler Chicken', 'Country Chicken', 'Goat']).withMessage('Invalid meat type'),
  body('kg').isFloat({ min: 0.01 }).withMessage('Kg must be greater than 0'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { date, meat_type, kg, amount } = req.body;
    // Round to 2 decimal places to avoid floating-point precision issues
    const kgRounded = Math.round(parseFloat(kg) * 100) / 100;
    const amountRounded = Math.round(parseFloat(amount) * 100) / 100;

    await pool.query(
      'UPDATE sales SET date = ?, meat_type = ?, kg = ?, amount = ? WHERE id = ?',
      [date, meat_type, kgRounded, amountRounded, id]
    );

    res.json({ id, ...req.body });
  } catch (error) {
    console.error('Update sale error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete sale
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM sales WHERE id = ?', [id]);
    res.json({ message: 'Sale deleted successfully' });
  } catch (error) {
    console.error('Delete sale error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;


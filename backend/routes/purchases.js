const express = require('express');
const pool = require('../config/database');
const authenticateToken = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Get all purchases
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate, meatType } = req.query;
    let query = 'SELECT * FROM purchases WHERE 1=1';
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

    query += ' ORDER BY date DESC, time DESC';

    const [purchases] = await pool.query(query, params);
    res.json(purchases);
  } catch (error) {
    console.error('Get purchases error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create purchase
router.post('/', authenticateToken, [
  body('date').notEmpty().withMessage('Date is required'),
  body('time').notEmpty().withMessage('Time is required'),
  body('meat_type').isIn(['Boiler Chicken', 'Country Chicken', 'Goat']).withMessage('Invalid meat type'),
  body('kg').isFloat({ min: 0.01 }).withMessage('Kg must be greater than 0'),
  body('rate_per_kg').isFloat({ min: 0.01 }).withMessage('Rate per kg must be greater than 0')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { date, time, meat_type, kg, rate_per_kg } = req.body;
    // Round to 2 decimal places to avoid floating-point precision issues
    const kgRounded = Math.round(parseFloat(kg) * 100) / 100;
    const rateRounded = Math.round(parseFloat(rate_per_kg) * 100) / 100;
    const total_amount = Math.round((kgRounded * rateRounded) * 100) / 100;

    const [result] = await pool.query(
      'INSERT INTO purchases (date, time, meat_type, kg, rate_per_kg, total_amount) VALUES (?, ?, ?, ?, ?, ?)',
      [date, time, meat_type, kgRounded, rateRounded, total_amount]
    );

    res.status(201).json({ id: result.insertId, ...req.body, total_amount });
  } catch (error) {
    console.error('Create purchase error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update purchase
router.put('/:id', authenticateToken, [
  body('date').notEmpty().withMessage('Date is required'),
  body('time').notEmpty().withMessage('Time is required'),
  body('meat_type').isIn(['Boiler Chicken', 'Country Chicken', 'Goat']).withMessage('Invalid meat type'),
  body('kg').isFloat({ min: 0.01 }).withMessage('Kg must be greater than 0'),
  body('rate_per_kg').isFloat({ min: 0.01 }).withMessage('Rate per kg must be greater than 0')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { date, time, meat_type, kg, rate_per_kg } = req.body;
    // Round to 2 decimal places to avoid floating-point precision issues
    const kgRounded = Math.round(parseFloat(kg) * 100) / 100;
    const rateRounded = Math.round(parseFloat(rate_per_kg) * 100) / 100;
    const total_amount = Math.round((kgRounded * rateRounded) * 100) / 100;

    await pool.query(
      'UPDATE purchases SET date = ?, time = ?, meat_type = ?, kg = ?, rate_per_kg = ?, total_amount = ? WHERE id = ?',
      [date, time, meat_type, kgRounded, rateRounded, total_amount, id]
    );

    res.json({ id, ...req.body, total_amount });
  } catch (error) {
    console.error('Update purchase error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete purchase
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM purchases WHERE id = ?', [id]);
    res.json({ message: 'Purchase deleted successfully' });
  } catch (error) {
    console.error('Delete purchase error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;


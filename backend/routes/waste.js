const express = require('express');
const pool = require('../config/database');
const authenticateToken = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Get all waste records
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate, meatType } = req.query;
    let query = 'SELECT * FROM waste WHERE 1=1';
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

    const [waste] = await pool.query(query, params);
    res.json(waste);
  } catch (error) {
    console.error('Get waste error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create waste record
router.post('/', authenticateToken, [
  body('date').notEmpty().withMessage('Date is required'),
  body('meat_type').isIn(['Boiler Chicken', 'Country Chicken', 'Goat']).withMessage('Invalid meat type'),
  body('kg_wasted').isFloat({ min: 0.01 }).withMessage('Kg wasted must be greater than 0')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { date, meat_type, kg_wasted, reason } = req.body;
    // Round to 2 decimal places to avoid floating-point precision issues
    const kgRounded = Math.round(parseFloat(kg_wasted) * 100) / 100;

    const [result] = await pool.query(
      'INSERT INTO waste (date, meat_type, kg_wasted, reason) VALUES (?, ?, ?, ?)',
      [date, meat_type, kgRounded, reason || null]
    );

    res.status(201).json({ id: result.insertId, ...req.body });
  } catch (error) {
    console.error('Create waste error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update waste record
router.put('/:id', authenticateToken, [
  body('date').notEmpty().withMessage('Date is required'),
  body('meat_type').isIn(['Boiler Chicken', 'Country Chicken', 'Goat']).withMessage('Invalid meat type'),
  body('kg_wasted').isFloat({ min: 0.01 }).withMessage('Kg wasted must be greater than 0')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { date, meat_type, kg_wasted, reason } = req.body;
    // Round to 2 decimal places to avoid floating-point precision issues
    const kgRounded = Math.round(parseFloat(kg_wasted) * 100) / 100;

    await pool.query(
      'UPDATE waste SET date = ?, meat_type = ?, kg_wasted = ?, reason = ? WHERE id = ?',
      [date, meat_type, kgRounded, reason || null, id]
    );

    res.json({ id, ...req.body });
  } catch (error) {
    console.error('Update waste error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete waste record
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM waste WHERE id = ?', [id]);
    res.json({ message: 'Waste record deleted successfully' });
  } catch (error) {
    console.error('Delete waste error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;


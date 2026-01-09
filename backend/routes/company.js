const express = require('express');
const pool = require('../config/database');
const authenticateToken = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Get all company orders
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate, companyName } = req.query;
    let query = 'SELECT * FROM company_orders WHERE 1=1';
    const params = [];

    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }
    if (companyName) {
      query += ' AND company_name LIKE ?';
      params.push(`%${companyName}%`);
    }

    query += ' ORDER BY date DESC, created_at DESC';

    const [orders] = await pool.query(query, params);
    res.json(orders);
  } catch (error) {
    console.error('Get company orders error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get company balance summary
router.get('/balance', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.query(`
      SELECT 
        company_name,
        SUM(order_amount) as total_orders,
        SUM(payment_amount) as total_payments,
        SUM(balance) as pending_balance
      FROM company_orders
      GROUP BY company_name
      ORDER BY pending_balance DESC
    `);
    res.json(result);
  } catch (error) {
    console.error('Get company balance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create company order
router.post('/', authenticateToken, [
  body('date').notEmpty().withMessage('Date is required'),
  body('company_name').notEmpty().withMessage('Company name is required'),
  body('order_amount').isFloat({ min: 0.01 }).withMessage('Order amount must be greater than 0')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { date, company_name, order_amount, payment_amount, note } = req.body;
    // Round to 2 decimal places to avoid floating-point precision issues
    const orderRounded = Math.round(parseFloat(order_amount) * 100) / 100;
    const paymentRounded = Math.round(parseFloat(payment_amount || 0) * 100) / 100;
    const balance = Math.round((orderRounded - paymentRounded) * 100) / 100;

    const [result] = await pool.query(
      'INSERT INTO company_orders (date, company_name, order_amount, payment_amount, balance, note) VALUES (?, ?, ?, ?, ?, ?)',
      [date, company_name, orderRounded, paymentRounded, balance, note || null]
    );

    res.status(201).json({ id: result.insertId, ...req.body, balance });
  } catch (error) {
    console.error('Create company order error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update company order
router.put('/:id', authenticateToken, [
  body('date').notEmpty().withMessage('Date is required'),
  body('company_name').notEmpty().withMessage('Company name is required'),
  body('order_amount').isFloat({ min: 0.01 }).withMessage('Order amount must be greater than 0')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { date, company_name, order_amount, payment_amount, note } = req.body;
    // Round to 2 decimal places to avoid floating-point precision issues
    const orderRounded = Math.round(parseFloat(order_amount) * 100) / 100;
    const paymentRounded = Math.round(parseFloat(payment_amount || 0) * 100) / 100;
    const balance = Math.round((orderRounded - paymentRounded) * 100) / 100;

    await pool.query(
      'UPDATE company_orders SET date = ?, company_name = ?, order_amount = ?, payment_amount = ?, balance = ?, note = ? WHERE id = ?',
      [date, company_name, orderRounded, paymentRounded, balance, note || null, id]
    );

    res.json({ id, ...req.body, balance });
  } catch (error) {
    console.error('Update company order error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add payment to company order
router.post('/:id/payment', authenticateToken, [
  body('payment_amount').isFloat({ min: 0.01 }).withMessage('Payment amount must be greater than 0')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { payment_amount } = req.body;

    const [orders] = await pool.query('SELECT * FROM company_orders WHERE id = ?', [id]);
    if (orders.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orders[0];
    // Round to 2 decimal places to avoid floating-point precision issues
    const currentPayment = Math.round(parseFloat(order.payment_amount) * 100) / 100;
    const additionalPayment = Math.round(parseFloat(payment_amount) * 100) / 100;
    const newPayment = Math.round((currentPayment + additionalPayment) * 100) / 100;
    const orderAmount = Math.round(parseFloat(order.order_amount) * 100) / 100;
    const newBalance = Math.round((orderAmount - newPayment) * 100) / 100;

    await pool.query(
      'UPDATE company_orders SET payment_amount = ?, balance = ? WHERE id = ?',
      [newPayment, newBalance, id]
    );

    res.json({ message: 'Payment added successfully', balance: newBalance });
  } catch (error) {
    console.error('Add payment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete company order
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM company_orders WHERE id = ?', [id]);
    res.json({ message: 'Company order deleted successfully' });
  } catch (error) {
    console.error('Delete company order error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;


const express = require('express');
const pool = require('../config/database');
const authenticateToken = require('../middleware/auth');
const stockModule = require('./stock');

const router = express.Router();

// Get dashboard data
router.get('/', authenticateToken, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Today's purchases
    const [purchases] = await pool.query(
      'SELECT SUM(total_amount) as total FROM purchases WHERE date = ?',
      [today]
    );
    const todayPurchases = parseFloat(purchases[0]?.total || 0);

    // Today's sales
    const [sales] = await pool.query(
      'SELECT SUM(amount) as total FROM sales WHERE date = ?',
      [today]
    );
    const todaySales = parseFloat(sales[0]?.total || 0);

    // Today's expenses
    const [expenses] = await pool.query(
      'SELECT SUM(amount) as total FROM expenses WHERE date = ?',
      [today]
    );
    const todayExpenses = parseFloat(expenses[0]?.total || 0);

    // Today's profit/loss
    const profitLoss = todaySales - todayPurchases - todayExpenses;

    // Current stock
    const stock = await stockModule.calculateStock(today);

    // Company pending balance
    const [companyBalance] = await pool.query(
      'SELECT SUM(balance) as total FROM company_orders WHERE balance > 0'
    );
    const pendingBalance = parseFloat(companyBalance[0]?.total || 0);

    // Sales by meat type today
    const [salesByType] = await pool.query(
      'SELECT meat_type, SUM(kg) as kg, SUM(amount) as amount FROM sales WHERE date = ? GROUP BY meat_type',
      [today]
    );

    // Purchases by meat type today
    const [purchasesByType] = await pool.query(
      'SELECT meat_type, SUM(kg) as kg, SUM(total_amount) as amount FROM purchases WHERE date = ? GROUP BY meat_type',
      [today]
    );

    res.json({
      today: {
        purchases: todayPurchases,
        sales: todaySales,
        expenses: todayExpenses,
        profitLoss: profitLoss
      },
      stock: {
        boiler_chicken: stock.boiler_chicken,
        country_chicken: stock.country_chicken,
        goat: stock.goat
      },
      company: {
        pendingBalance: pendingBalance
      },
      salesByType: salesByType,
      purchasesByType: purchasesByType
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;


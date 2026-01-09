const express = require('express');
const pool = require('../config/database');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// Get current stock
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().split('T')[0];

    // Get stock for the date
    const [stock] = await pool.query('SELECT * FROM stock WHERE date = ?', [targetDate]);

    if (stock.length > 0) {
      return res.json(stock[0]);
    }

    // Calculate stock if not exists
    const calculatedStock = await calculateStock(targetDate);
    res.json(calculatedStock);
  } catch (error) {
    console.error('Get stock error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Calculate stock for a date
async function calculateStock(date) {
  const yesterday = new Date(date);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  // Get yesterday's stock
  const [yesterdayStock] = await pool.query('SELECT * FROM stock WHERE date = ?', [yesterdayStr]);
  
  let yesterdayBoiler = 0;
  let yesterdayCountry = 0;
  let yesterdayGoat = 0;

  if (yesterdayStock.length > 0) {
    yesterdayBoiler = parseFloat(yesterdayStock[0].boiler_chicken) || 0;
    yesterdayCountry = parseFloat(yesterdayStock[0].country_chicken) || 0;
    yesterdayGoat = parseFloat(yesterdayStock[0].goat) || 0;
  }

  // Get purchases for the date
  const [purchases] = await pool.query(
    'SELECT meat_type, SUM(kg) as total_kg FROM purchases WHERE date = ? GROUP BY meat_type',
    [date]
  );

  // Get sales for the date
  const [sales] = await pool.query(
    'SELECT meat_type, SUM(kg) as total_kg FROM sales WHERE date = ? GROUP BY meat_type',
    [date]
  );

  // Get waste for the date
  const [waste] = await pool.query(
    'SELECT meat_type, SUM(kg_wasted) as total_kg FROM waste WHERE date = ? GROUP BY meat_type',
    [date]
  );

  // Calculate stock
  let boilerChicken = yesterdayBoiler;
  let countryChicken = yesterdayCountry;
  let goat = yesterdayGoat;

  purchases.forEach(p => {
    const kg = parseFloat(p.total_kg) || 0;
    if (p.meat_type === 'Boiler Chicken') boilerChicken += kg;
    if (p.meat_type === 'Country Chicken') countryChicken += kg;
    if (p.meat_type === 'Goat') goat += kg;
  });

  sales.forEach(s => {
    const kg = parseFloat(s.total_kg) || 0;
    if (s.meat_type === 'Boiler Chicken') boilerChicken -= kg;
    if (s.meat_type === 'Country Chicken') countryChicken -= kg;
    if (s.meat_type === 'Goat') goat -= kg;
  });

  waste.forEach(w => {
    const kg = parseFloat(w.total_kg) || 0;
    if (w.meat_type === 'Boiler Chicken') boilerChicken -= kg;
    if (w.meat_type === 'Country Chicken') countryChicken -= kg;
    if (w.meat_type === 'Goat') goat -= kg;
  });

  // Ensure non-negative
  boilerChicken = Math.max(0, boilerChicken);
  countryChicken = Math.max(0, countryChicken);
  goat = Math.max(0, goat);

  // Save or update stock
  const [existing] = await pool.query('SELECT * FROM stock WHERE date = ?', [date]);
  if (existing.length > 0) {
    await pool.query(
      'UPDATE stock SET boiler_chicken = ?, country_chicken = ?, goat = ? WHERE date = ?',
      [boilerChicken, countryChicken, goat, date]
    );
  } else {
    await pool.query(
      'INSERT INTO stock (date, boiler_chicken, country_chicken, goat) VALUES (?, ?, ?, ?)',
      [date, boilerChicken, countryChicken, goat]
    );
  }

  return {
    date,
    boiler_chicken: boilerChicken,
    country_chicken: countryChicken,
    goat: goat
  };
}

// Recalculate stock for a date range
router.post('/recalculate', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);

    const results = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      const stock = await calculateStock(dateStr);
      results.push(stock);
    }

    res.json({ message: 'Stock recalculated', results });
  } catch (error) {
    console.error('Recalculate stock error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
module.exports.calculateStock = calculateStock;


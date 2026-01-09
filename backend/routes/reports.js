const express = require('express');
const pool = require('../config/database');
const authenticateToken = require('../middleware/auth');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

const router = express.Router();

// Get report data
router.get('/data', authenticateToken, async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;

    let data = {};

    if (type === 'daily' || !type) {
      // Daily report
      const [dailySales] = await pool.query(`
        SELECT date, 
               SUM(amount) as total_sales,
               SUM(CASE WHEN meat_type = 'Boiler Chicken' THEN amount ELSE 0 END) as boiler_sales,
               SUM(CASE WHEN meat_type = 'Country Chicken' THEN amount ELSE 0 END) as country_sales,
               SUM(CASE WHEN meat_type = 'Goat' THEN amount ELSE 0 END) as goat_sales
        FROM sales
        WHERE date >= ? AND date <= ?
        GROUP BY date
        ORDER BY date DESC
      `, [startDate, endDate]);

      const [dailyPurchases] = await pool.query(`
        SELECT date, SUM(total_amount) as total_purchases
        FROM purchases
        WHERE date >= ? AND date <= ?
        GROUP BY date
        ORDER BY date DESC
      `, [startDate, endDate]);

      const [dailyExpenses] = await pool.query(`
        SELECT date, SUM(amount) as total_expenses
        FROM expenses
        WHERE date >= ? AND date <= ?
        GROUP BY date
        ORDER BY date DESC
      `, [startDate, endDate]);

      data.daily = {
        sales: dailySales,
        purchases: dailyPurchases,
        expenses: dailyExpenses
      };
    }

    if (type === 'monthly' || !type) {
      // Monthly report
      const [monthlySales] = await pool.query(`
        SELECT DATE_FORMAT(date, '%Y-%m') as month,
               SUM(amount) as total_sales,
               SUM(CASE WHEN meat_type = 'Boiler Chicken' THEN amount ELSE 0 END) as boiler_sales,
               SUM(CASE WHEN meat_type = 'Country Chicken' THEN amount ELSE 0 END) as country_sales,
               SUM(CASE WHEN meat_type = 'Goat' THEN amount ELSE 0 END) as goat_sales
        FROM sales
        WHERE date >= ? AND date <= ?
        GROUP BY month
        ORDER BY month DESC
      `, [startDate, endDate]);

      const [monthlyPurchases] = await pool.query(`
        SELECT DATE_FORMAT(date, '%Y-%m') as month, SUM(total_amount) as total_purchases
        FROM purchases
        WHERE date >= ? AND date <= ?
        GROUP BY month
        ORDER BY month DESC
      `, [startDate, endDate]);

      const [monthlyExpenses] = await pool.query(`
        SELECT DATE_FORMAT(date, '%Y-%m') as month, SUM(amount) as total_expenses
        FROM expenses
        WHERE date >= ? AND date <= ?
        GROUP BY month
        ORDER BY month DESC
      `, [startDate, endDate]);

      data.monthly = {
        sales: monthlySales,
        purchases: monthlyPurchases,
        expenses: monthlyExpenses
      };
    }

    res.json(data);
  } catch (error) {
    console.error('Get report data error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Export to Excel
router.get('/export/excel', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const workbook = new ExcelJS.Workbook();
    
    // Sales sheet
    const salesSheet = workbook.addWorksheet('Sales');
    const [sales] = await pool.query(
      'SELECT * FROM sales WHERE date >= ? AND date <= ? ORDER BY date DESC',
      [startDate, endDate]
    );
    salesSheet.columns = [
      { header: 'Date', key: 'date', width: 12 },
      { header: 'Meat Type', key: 'meat_type', width: 18 },
      { header: 'Kg', key: 'kg', width: 10 },
      { header: 'Amount', key: 'amount', width: 15 }
    ];
    sales.forEach(sale => salesSheet.addRow(sale));

    // Purchases sheet
    const purchasesSheet = workbook.addWorksheet('Purchases');
    const [purchases] = await pool.query(
      'SELECT * FROM purchases WHERE date >= ? AND date <= ? ORDER BY date DESC',
      [startDate, endDate]
    );
    purchasesSheet.columns = [
      { header: 'Date', key: 'date', width: 12 },
      { header: 'Time', key: 'time', width: 10 },
      { header: 'Meat Type', key: 'meat_type', width: 18 },
      { header: 'Kg', key: 'kg', width: 10 },
      { header: 'Rate/Kg', key: 'rate_per_kg', width: 12 },
      { header: 'Total Amount', key: 'total_amount', width: 15 }
    ];
    purchases.forEach(purchase => purchasesSheet.addRow(purchase));

    // Expenses sheet
    const expensesSheet = workbook.addWorksheet('Expenses');
    const [expenses] = await pool.query(
      'SELECT * FROM expenses WHERE date >= ? AND date <= ? ORDER BY date DESC',
      [startDate, endDate]
    );
    expensesSheet.columns = [
      { header: 'Date', key: 'date', width: 12 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Amount', key: 'amount', width: 15 },
      { header: 'Note', key: 'note', width: 30 }
    ];
    expenses.forEach(expense => expensesSheet.addRow(expense));

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=butcher_shop_report_${startDate}_${endDate}.xlsx`);
    
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export Excel error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Export to PDF
router.get('/export/pdf', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=butcher_shop_report_${startDate}_${endDate}.pdf`);
    doc.pipe(res);

    doc.fontSize(20).text('Butcher Shop Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Period: ${startDate} to ${endDate}`, { align: 'center' });
    doc.moveDown(2);

    // Sales
    doc.fontSize(16).text('Sales', { underline: true });
    doc.moveDown();
    const [sales] = await pool.query(
      'SELECT * FROM sales WHERE date >= ? AND date <= ? ORDER BY date DESC',
      [startDate, endDate]
    );
    sales.forEach(sale => {
      doc.fontSize(10).text(`${sale.date} | ${sale.meat_type} | ${sale.kg} kg | ₹${sale.amount}`);
    });

    doc.moveDown(2);

    // Purchases
    doc.fontSize(16).text('Purchases', { underline: true });
    doc.moveDown();
    const [purchases] = await pool.query(
      'SELECT * FROM purchases WHERE date >= ? AND date <= ? ORDER BY date DESC',
      [startDate, endDate]
    );
    purchases.forEach(purchase => {
      doc.fontSize(10).text(`${purchase.date} | ${purchase.meat_type} | ${purchase.kg} kg | ₹${purchase.total_amount}`);
    });

    doc.end();
  } catch (error) {
    console.error('Export PDF error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;


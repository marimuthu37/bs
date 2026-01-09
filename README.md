# 🥩 Butcher Shop Management System

A production-ready, mobile-first web application for managing a butcher shop's daily operations including purchases, sales, waste, expenses, company orders, and stock management.

## 🧩 Tech Stack

- **Frontend:** React + Tailwind CSS + Vite
- **Backend:** Node.js + Express
- **Database:** MySQL
- **Authentication:** JWT

## ✨ Features

- ✅ **Daily Purchases** - Track multiple purchases per day with auto-calculations
- ✅ **Daily Sales** - Record sales per meat type
- ✅ **Waste Management** - Track wasted meat with reasons
- ✅ **Expenses** - Manage shop expenses by category
- ✅ **Company Orders & Balance** - Track company orders and pending payments
- ✅ **Smart Stock System** - Auto-calculated stock (yesterday + purchases - sales - waste)
- ✅ **Real-Time Dashboard** - Today's summary, stock, and company dues
- ✅ **Reports & Charts** - Daily/monthly reports with PDF/Excel export
- ✅ **Mobile-First Design** - Optimized for mobile phones with responsive layout

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MySQL (v8 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your database credentials:
```env
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=butcher_shop
NODE_ENV=development
```

5. Create MySQL database:
```sql
CREATE DATABASE butcher_shop;
```

6. Start the server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```
The backend will automatically create all tables and a default admin user:
- **Username:** `admin`
- **Password:** `admin123`

**⚠️ Important:** Change the default password in production!

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 📱 Meat Types

The system manages exactly three meat types:
- Boiler Chicken
- Country Chicken
- Goat (Mutton)

## 🗄️ Database Schema

The system automatically creates the following tables:
- `users` - Admin users
- `purchases` - Daily purchase records
- `sales` - Daily sales records
- `waste` - Waste management records
- `expenses` - Expense records
- `company_orders` - Company order ledger
- `stock` - Daily stock calculations

## 📊 Stock Calculation

Stock is automatically calculated using the formula:
```
Stock = Yesterday's Stock + Purchases - Sales - Waste
```

The system calculates stock for each meat type separately and ensures non-negative values.

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/login` - Login

### Purchases
- `GET /api/purchases` - Get all purchases
- `POST /api/purchases` - Create purchase
- `PUT /api/purchases/:id` - Update purchase
- `DELETE /api/purchases/:id` - Delete purchase

### Sales
- `GET /api/sales` - Get all sales
- `POST /api/sales` - Create sale
- `PUT /api/sales/:id` - Update sale
- `DELETE /api/sales/:id` - Delete sale

### Waste
- `GET /api/waste` - Get all waste records
- `POST /api/waste` - Create waste record
- `PUT /api/waste/:id` - Update waste record
- `DELETE /api/waste/:id` - Delete waste record

### Expenses
- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Company Orders
- `GET /api/company` - Get all orders
- `GET /api/company/balance` - Get balance summary
- `POST /api/company` - Create order
- `PUT /api/company/:id` - Update order
- `POST /api/company/:id/payment` - Add payment
- `DELETE /api/company/:id` - Delete order

### Stock
- `GET /api/stock?date=YYYY-MM-DD` - Get stock for date
- `POST /api/stock/recalculate` - Recalculate stock for date range

### Dashboard
- `GET /api/dashboard` - Get dashboard data

### Reports
- `GET /api/reports/data?type=daily|monthly&startDate=&endDate=` - Get report data
- `GET /api/reports/export/excel?startDate=&endDate=` - Export to Excel
- `GET /api/reports/export/pdf?startDate=&endDate=` - Export to PDF

## 🎨 UI Features

- **Mobile-First Design** - Optimized for one-hand use
- **Large Touch Targets** - Minimum 44px buttons
- **Bottom Navigation** - Easy thumb access
- **Responsive Tables** - Horizontal scroll on mobile
- **Real-Time Updates** - Instant data refresh
- **Offline-Friendly Forms** - Form data persists

## 📦 Production Build

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm run preview
```

## 🔒 Security Notes

1. Change the default admin password immediately
2. Use a strong `JWT_SECRET` in production
3. Keep database credentials secure
4. Use HTTPS in production
5. Regularly backup your database

## 🐛 Troubleshooting

### Database Connection Issues
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database exists: `CREATE DATABASE butcher_shop;`

### Port Already in Use
- Change `PORT` in backend `.env`
- Update frontend proxy in `vite.config.js` if needed

### CORS Issues
- Backend CORS is configured for development
- Update CORS settings in `server.js` for production

## 📝 License

This project is open source and available for use.

## 🤝 Support

For issues or questions, please check the code comments or create an issue in the repository.

---

**Built with ❤️ for efficient butcher shop management**


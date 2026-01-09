import { useState, useEffect } from 'react';
import api from '../utils/api';
import { format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/dashboard');
      setData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No data available</p>
      </div>
    );
  }

  const chartData = [
    { name: 'Boiler', sales: parseFloat(data.salesByType.find(s => s.meat_type === 'Boiler Chicken')?.amount || 0) },
    { name: 'Country', sales: parseFloat(data.salesByType.find(s => s.meat_type === 'Country Chicken')?.amount || 0) },
    { name: 'Goat', sales: parseFloat(data.salesByType.find(s => s.meat_type === 'Goat')?.amount || 0) },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Today's Summary</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-sm text-gray-600">Sales</p>
            <p className="text-2xl font-bold text-green-600">₹{(parseFloat(data.today.sales) || 0).toFixed(2)}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-gray-600">Purchases</p>
            <p className="text-2xl font-bold text-blue-600">₹{(parseFloat(data.today.purchases) || 0).toFixed(2)}</p>
          </div>
          <div className="bg-red-50 rounded-lg p-4">
            <p className="text-sm text-gray-600">Expenses</p>
            <p className="text-2xl font-bold text-red-600">₹{(parseFloat(data.today.expenses) || 0).toFixed(2)}</p>
          </div>
          <div className={`rounded-lg p-4 ${data.today.profitLoss >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
            <p className="text-sm text-gray-600">Profit/Loss</p>
            <p className={`text-2xl font-bold ${data.today.profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₹{(parseFloat(data.today.profitLoss) || 0).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Current Stock (Kg)</h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span className="font-medium">Boiler Chicken</span>
            <span className="text-lg font-bold text-primary-600">{(parseFloat(data.stock.boiler_chicken) || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span className="font-medium">Country Chicken</span>
            <span className="text-lg font-bold text-primary-600">{(parseFloat(data.stock.country_chicken) || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span className="font-medium">Goat</span>
            <span className="text-lg font-bold text-primary-600">{(parseFloat(data.stock.goat) || 0).toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Company Pending Balance</h2>
        <div className="text-center py-4">
          <p className="text-3xl font-bold text-orange-600">₹{(parseFloat(data.company.pendingBalance) || 0).toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Today's Sales by Type</h2>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value) => `₹${(parseFloat(value) || 0).toFixed(2)}`} />
            <Bar dataKey="sales" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;


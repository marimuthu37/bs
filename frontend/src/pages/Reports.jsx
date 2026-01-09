import { useState, useEffect } from 'react';
import api from '../utils/api';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { formatDate } from '../utils/formatDate';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Reports = () => {
  const [reportType, setReportType] = useState('daily');
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 7), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReports();
  }, [reportType, startDate, endDate]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/reports/data?type=${reportType}&startDate=${startDate}&endDate=${endDate}`);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      const response = await api.get(`/reports/export/excel?startDate=${startDate}&endDate=${endDate}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `butcher_shop_report_${startDate}_${endDate}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Error exporting to Excel');
    }
  };

  const handleExportPDF = async () => {
    try {
      const response = await api.get(`/reports/export/pdf?startDate=${startDate}&endDate=${endDate}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `butcher_shop_report_${startDate}_${endDate}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Error exporting to PDF');
    }
  };

  const setThisMonth = () => {
    setStartDate(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
    setEndDate(format(endOfMonth(new Date()), 'yyyy-MM-dd'));
  };

  const setLastMonth = () => {
    const lastMonth = subDays(startOfMonth(new Date()), 1);
    setStartDate(format(startOfMonth(lastMonth), 'yyyy-MM-dd'));
    setEndDate(format(endOfMonth(lastMonth), 'yyyy-MM-dd'));
  };

  if (loading) {
    return <div className="text-center py-8">Loading reports...</div>;
  }

  const chartData = data?.daily?.sales?.map(item => ({
    date: formatDate(item.date),
    sales: parseFloat(item.total_sales || 0),
    boiler: parseFloat(item.boiler_sales || 0),
    country: parseFloat(item.country_sales || 0),
    goat: parseFloat(item.goat_sales || 0),
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Reports & Analytics</h2>
        <div className="flex gap-2">
          <button
            onClick={handleExportExcel}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 active:bg-green-800 text-sm"
          >
            📊 Excel
          </button>
          <button
            onClick={handleExportPDF}
            className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 active:bg-red-800 text-sm"
          >
            📄 PDF
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="daily">Daily</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <div className="flex gap-2 items-end">
            <button
              onClick={setThisMonth}
              className="flex-1 bg-gray-100 text-gray-800 px-4 py-3 rounded-lg font-medium hover:bg-gray-200 text-sm"
            >
              This Month
            </button>
            <button
              onClick={setLastMonth}
              className="flex-1 bg-gray-100 text-gray-800 px-4 py-3 rounded-lg font-medium hover:bg-gray-200 text-sm"
            >
              Last Month
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      {data && (
        <>
          {reportType === 'daily' && data.daily && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-xl font-bold mb-4">Daily Sales Chart</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
                  <Legend />
                  <Line type="monotone" dataKey="sales" stroke="#ef4444" strokeWidth={2} name="Total Sales" />
                  <Line type="monotone" dataKey="boiler" stroke="#3b82f6" strokeWidth={2} name="Boiler" />
                  <Line type="monotone" dataKey="country" stroke="#10b981" strokeWidth={2} name="Country" />
                  <Line type="monotone" dataKey="goat" stroke="#f59e0b" strokeWidth={2} name="Goat" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="font-semibold text-gray-700 mb-2">Total Sales</h4>
              <p className="text-2xl font-bold text-green-600">
                ₹{data.daily?.sales?.reduce((sum, s) => sum + parseFloat(s.total_sales || 0), 0).toFixed(2) || '0.00'}
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="font-semibold text-gray-700 mb-2">Total Purchases</h4>
              <p className="text-2xl font-bold text-blue-600">
                ₹{data.daily?.purchases?.reduce((sum, p) => sum + parseFloat(p.total_purchases || 0), 0).toFixed(2) || '0.00'}
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="font-semibold text-gray-700 mb-2">Total Expenses</h4>
              <p className="text-2xl font-bold text-red-600">
                ₹{data.daily?.expenses?.reduce((sum, e) => sum + parseFloat(e.total_expenses || 0), 0).toFixed(2) || '0.00'}
              </p>
            </div>
          </div>

          {data.daily && (
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <h3 className="text-xl font-bold p-6">Daily Report Details</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Sales</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Purchases</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Expenses</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Profit/Loss</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {data.daily.sales.map((sale, idx) => {
                      const purchase = data.daily.purchases.find(p => p.date === sale.date);
                      const expense = data.daily.expenses.find(e => e.date === sale.date);
                      const profit = parseFloat(sale.total_sales || 0) - parseFloat(purchase?.total_purchases || 0) - parseFloat(expense?.total_expenses || 0);
                      return (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm">{formatDate(sale.date)}</td>
                          <td className="px-4 py-3 text-sm">₹{parseFloat(sale.total_sales || 0).toFixed(2)}</td>
                          <td className="px-4 py-3 text-sm">₹{parseFloat(purchase?.total_purchases || 0).toFixed(2)}</td>
                          <td className="px-4 py-3 text-sm">₹{parseFloat(expense?.total_expenses || 0).toFixed(2)}</td>
                          <td className={`px-4 py-3 text-sm font-semibold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ₹{profit.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Reports;


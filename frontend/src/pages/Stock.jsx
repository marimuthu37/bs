import { useState, useEffect } from 'react';
import api from '../utils/api';
import { format, subDays } from 'date-fns';

const Stock = () => {
  const [stock, setStock] = useState(null);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);

  useEffect(() => {
    fetchStock();
  }, [date]);

  const fetchStock = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/stock?date=${date}`);
      setStock(response.data);
    } catch (error) {
      console.error('Error fetching stock:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = async () => {
    const startDate = format(subDays(new Date(), 30), 'yyyy-MM-dd');
    const endDate = format(new Date(), 'yyyy-MM-dd');
    
    if (!window.confirm(`Recalculate stock from ${startDate} to ${endDate}?`)) return;
    
    try {
      setRecalculating(true);
      await api.post('/stock/recalculate', { startDate, endDate });
      alert('Stock recalculated successfully');
      fetchStock();
    } catch (error) {
      alert('Error recalculating stock');
    } finally {
      setRecalculating(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (!stock) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No stock data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Stock Management</h2>
        <button
          onClick={handleRecalculate}
          disabled={recalculating}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50"
        >
          {recalculating ? 'Recalculating...' : 'Recalculate Stock'}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div className="space-y-4">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Boiler Chicken</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">{parseFloat(stock.boiler_chicken || 0).toFixed(2)} kg</p>
              </div>
              <div className="text-4xl">🐔</div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Country Chicken</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{parseFloat(stock.country_chicken || 0).toFixed(2)} kg</p>
              </div>
              <div className="text-4xl">🐓</div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Goat (Mutton)</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">{parseFloat(stock.goat || 0).toFixed(2)} kg</p>
              </div>
              <div className="text-4xl">🐐</div>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            <strong>Stock Formula:</strong> Yesterday's Stock + Purchases - Sales - Waste
          </p>
        </div>
      </div>
    </div>
  );
};

export default Stock;


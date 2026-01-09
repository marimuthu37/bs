import { useState, useEffect } from 'react';
import api from '../utils/api';
import { format } from 'date-fns';
import { formatDate, formatTime } from '../utils/formatDate';

const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    time: format(new Date(), 'HH:mm'),
    meat_type: 'Boiler Chicken',
    kg: '',
    rate_per_kg: '',
  });

  useEffect(() => {
    fetchPurchases();
  }, []);

  const fetchPurchases = async () => {
    try {
      const response = await api.get('/purchases');
      setPurchases(response.data);
    } catch (error) {
      console.error('Error fetching purchases:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/purchases/${editing.id}`, formData);
      } else {
        await api.post('/purchases', formData);
      }
      fetchPurchases();
      resetForm();
    } catch (error) {
      alert(error.response?.data?.error || 'Error saving purchase');
    }
  };

  const handleEdit = (purchase) => {
    setEditing(purchase);
    setFormData({
      date: purchase.date,
      time: purchase.time,
      meat_type: purchase.meat_type,
      kg: purchase.kg,
      rate_per_kg: purchase.rate_per_kg,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this purchase?')) return;
    try {
      await api.delete(`/purchases/${id}`);
      fetchPurchases();
    } catch (error) {
      alert('Error deleting purchase');
    }
  };

  const resetForm = () => {
    setFormData({
      date: format(new Date(), 'yyyy-MM-dd'),
      time: format(new Date(), 'HH:mm'),
      meat_type: 'Boiler Chicken',
      kg: '',
      rate_per_kg: '',
    });
    setEditing(null);
    setShowForm(false);
  };

  const totalAmount = formData.kg && formData.rate_per_kg 
    ? (parseFloat(formData.kg) * parseFloat(formData.rate_per_kg)).toFixed(2)
    : '0.00';

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Daily Purchases</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 active:bg-primary-800"
        >
          {showForm ? 'Cancel' : '+ Add Purchase'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold mb-4">{editing ? 'Edit' : 'Add'} Purchase</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Meat Type</label>
              <select
                value={formData.meat_type}
                onChange={(e) => setFormData({ ...formData, meat_type: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="Boiler Chicken">Boiler Chicken</option>
                <option value="Country Chicken">Country Chicken</option>
                <option value="Goat">Goat</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Kg</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.kg}
                  onChange={(e) => setFormData({ ...formData, kg: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rate/Kg</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.rate_per_kg}
                  onChange={(e) => setFormData({ ...formData, rate_per_kg: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total Amount:</span>
                <span className="text-xl font-bold text-primary-600">₹{totalAmount}</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 active:bg-primary-800"
              >
                {editing ? 'Update' : 'Save'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 active:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Kg</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Rate</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Total</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {purchases.map((purchase) => (
                <tr key={purchase.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">
                    <div>{formatDate(purchase.date)}</div>
                    <div className="text-xs text-gray-500">{formatTime(purchase.time)}</div>
                  </td>
                  <td className="px-4 py-3 text-sm">{purchase.meat_type}</td>
                  <td className="px-4 py-3 text-sm">{purchase.kg}</td>
                  <td className="px-4 py-3 text-sm">₹{purchase.rate_per_kg}</td>
                  <td className="px-4 py-3 text-sm font-semibold">₹{purchase.total_amount}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(purchase)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(purchase.id)}
                        className="text-red-600 hover:text-red-800 font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {purchases.length === 0 && (
          <div className="text-center py-8 text-gray-500">No purchases recorded</div>
        )}
      </div>
    </div>
  );
};

export default Purchases;


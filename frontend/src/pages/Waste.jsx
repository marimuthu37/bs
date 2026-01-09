import { useState, useEffect } from 'react';
import api from '../utils/api';
import { format } from 'date-fns';
import { formatDate } from '../utils/formatDate';

const Waste = () => {
  const [waste, setWaste] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    meat_type: 'Boiler Chicken',
    kg_wasted: '',
    reason: '',
  });

  useEffect(() => {
    fetchWaste();
  }, []);

  const fetchWaste = async () => {
    try {
      const response = await api.get('/waste');
      setWaste(response.data);
    } catch (error) {
      console.error('Error fetching waste:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/waste/${editing.id}`, formData);
      } else {
        await api.post('/waste', formData);
      }
      fetchWaste();
      resetForm();
    } catch (error) {
      alert(error.response?.data?.error || 'Error saving waste record');
    }
  };

  const handleEdit = (w) => {
    setEditing(w);
    setFormData({
      date: w.date,
      meat_type: w.meat_type,
      kg_wasted: w.kg_wasted,
      reason: w.reason || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this waste record?')) return;
    try {
      await api.delete(`/waste/${id}`);
      fetchWaste();
    } catch (error) {
      alert('Error deleting waste record');
    }
  };

  const resetForm = () => {
    setFormData({
      date: format(new Date(), 'yyyy-MM-dd'),
      meat_type: 'Boiler Chicken',
      kg_wasted: '',
      reason: '',
    });
    setEditing(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Waste Management</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 active:bg-primary-800"
        >
          {showForm ? 'Cancel' : '+ Add Waste'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold mb-4">{editing ? 'Edit' : 'Add'} Waste Record</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Kg Wasted</label>
              <input
                type="number"
                step="0.01"
                value={formData.kg_wasted}
                onChange={(e) => setFormData({ ...formData, kg_wasted: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Reason (Optional)</label>
              <textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                rows="3"
                placeholder="Enter reason for waste..."
              />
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
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Kg Wasted</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Reason</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {waste.map((w) => (
                <tr key={w.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{formatDate(w.date)}</td>
                  <td className="px-4 py-3 text-sm">{w.meat_type}</td>
                  <td className="px-4 py-3 text-sm">{w.kg_wasted}</td>
                  <td className="px-4 py-3 text-sm">{w.reason || '-'}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(w)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(w.id)}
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
        {waste.length === 0 && (
          <div className="text-center py-8 text-gray-500">No waste records</div>
        )}
      </div>
    </div>
  );
};

export default Waste;


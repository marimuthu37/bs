import { useState, useEffect } from 'react';
import api from '../utils/api';
import { format } from 'date-fns';
import { formatDate } from '../utils/formatDate';
import { roundToTwoDecimals } from '../utils/formatNumber';

const Company = () => {
  const [orders, setOrders] = useState([]);
  const [balance, setBalance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    company_name: '',
    order_amount: '',
    payment_amount: '',
    note: '',
  });
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, balanceRes] = await Promise.all([
        api.get('/company'),
        api.get('/company/balance')
      ]);
      setOrders(ordersRes.data);
      setBalance(balanceRes.data);
    } catch (error) {
      console.error('Error fetching company data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Round numbers to 2 decimal places before sending
      const submitData = {
        ...formData,
        order_amount: roundToTwoDecimals(formData.order_amount),
        payment_amount: formData.payment_amount ? roundToTwoDecimals(formData.payment_amount) : 0
      };
      
      if (editing) {
        await api.put(`/company/${editing.id}`, submitData);
      } else {
        await api.post('/company', submitData);
      }
      fetchData();
      resetForm();
    } catch (error) {
      alert(error.response?.data?.error || 'Error saving order');
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    try {
      // Round payment amount to 2 decimal places before sending
      await api.post(`/company/${selectedOrder.id}/payment`, {
        payment_amount: roundToTwoDecimals(paymentAmount)
      });
      fetchData();
      setShowPaymentForm(false);
      setSelectedOrder(null);
      setPaymentAmount('');
    } catch (error) {
      alert(error.response?.data?.error || 'Error adding payment');
    }
  };

  const handleEdit = (order) => {
    setEditing(order);
    setFormData({
      date: order.date,
      company_name: order.company_name,
      // Format numbers properly when editing
      order_amount: parseFloat(order.order_amount) || '',
      payment_amount: parseFloat(order.payment_amount) || '',
      note: order.note || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    try {
      await api.delete(`/company/${id}`);
      fetchData();
    } catch (error) {
      alert('Error deleting order');
    }
  };

  const resetForm = () => {
    setFormData({
      date: format(new Date(), 'yyyy-MM-dd'),
      company_name: '',
      order_amount: '',
      payment_amount: '',
      note: '',
    });
    setEditing(null);
    setShowForm(false);
  };

  const calculatedBalance = formData.order_amount
    ? roundToTwoDecimals(formData.order_amount) - roundToTwoDecimals(formData.payment_amount || 0)
    : 0;

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Company Orders & Balance</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 active:bg-primary-800"
        >
          {showForm ? 'Cancel' : '+ Add Order'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold mb-4">{editing ? 'Edit' : 'Add'} Company Order</h3>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
              <input
                type="text"
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="Enter company name"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Order Amount (₹)</label>
                  <input
                  type="number"
                  step="0.01"
                  value={formData.order_amount}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Allow empty string or valid number
                    if (value === '' || !isNaN(parseFloat(value))) {
                      setFormData({ ...formData, order_amount: value });
                    }
                  }}
                  onBlur={(e) => {
                    // Round to 2 decimals when user leaves the field
                    if (e.target.value) {
                      const rounded = roundToTwoDecimals(e.target.value);
                      setFormData({ ...formData, order_amount: rounded });
                    }
                  }}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.payment_amount}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Allow empty string or valid number
                    if (value === '' || !isNaN(parseFloat(value))) {
                      setFormData({ ...formData, payment_amount: value });
                    }
                  }}
                  onBlur={(e) => {
                    // Round to 2 decimals when user leaves the field
                    if (e.target.value) {
                      const rounded = roundToTwoDecimals(e.target.value);
                      setFormData({ ...formData, payment_amount: rounded });
                    }
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="font-medium">Pending Balance:</span>
                <span className="text-xl font-bold text-orange-600">₹{calculatedBalance.toFixed(2)}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Note (Optional)</label>
              <textarea
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                rows="3"
                placeholder="Additional details..."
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

      {showPaymentForm && selectedOrder && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold mb-4">Add Payment</h3>
          <p className="text-sm text-gray-600 mb-4">
            Company: <strong>{selectedOrder.company_name}</strong><br />
            Order Amount: ₹{selectedOrder.order_amount}<br />
            Paid: ₹{selectedOrder.payment_amount}<br />
            Balance: ₹{selectedOrder.balance}
          </p>
          <form onSubmit={handlePayment} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Amount (₹)</label>
                <input
                type="number"
                step="0.01"
                value={paymentAmount}
                onChange={(e) => {
                  const value = e.target.value;
                  // Allow empty string or valid number
                  if (value === '' || !isNaN(parseFloat(value))) {
                    setPaymentAmount(value);
                  }
                }}
                onBlur={(e) => {
                  // Round to 2 decimals when user leaves the field
                  if (e.target.value) {
                    const rounded = roundToTwoDecimals(e.target.value);
                    setPaymentAmount(rounded);
                  }
                }}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="0.00"
              />
            </div>
            <div className="flex gap-4">
              <button
                type="submit"
                className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 active:bg-green-800"
              >
                Add Payment
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPaymentForm(false);
                  setSelectedOrder(null);
                  setPaymentAmount('');
                }}
                className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 active:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold mb-4">Company Balance Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Company</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Total Orders</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Total Paid</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Pending</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {balance.map((b, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium">{b.company_name}</td>
                  <td className="px-4 py-3 text-sm">₹{parseFloat(b.total_orders).toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm">₹{parseFloat(b.total_payments).toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm font-bold text-orange-600">₹{parseFloat(b.pending_balance).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {balance.length === 0 && (
          <div className="text-center py-8 text-gray-500">No company orders</div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <h3 className="text-xl font-bold p-6">All Orders</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Company</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Order</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Paid</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Balance</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{formatDate(order.date)}</td>
                  <td className="px-4 py-3 text-sm font-medium">{order.company_name}</td>
                  <td className="px-4 py-3 text-sm">₹{order.order_amount}</td>
                  <td className="px-4 py-3 text-sm">₹{order.payment_amount}</td>
                  <td className="px-4 py-3 text-sm font-bold text-orange-600">₹{order.balance}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowPaymentForm(true);
                        }}
                        className="text-green-600 hover:text-green-800 font-medium text-xs"
                      >
                        Add Payment
                      </button>
                      <button
                        onClick={() => handleEdit(order)}
                        className="text-blue-600 hover:text-blue-800 font-medium text-xs"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(order.id)}
                        className="text-red-600 hover:text-red-800 font-medium text-xs"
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
        {orders.length === 0 && (
          <div className="text-center py-8 text-gray-500">No orders recorded</div>
        )}
      </div>
    </div>
  );
};

export default Company;


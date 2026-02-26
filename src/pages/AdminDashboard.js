import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Calendar, IndianRupee, TrendingUp, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '@/utils/api';

const AdminDashboard = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/events');
      return;
    }
    fetchAdminData();
  }, [isAuthenticated]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/bookings')
      ]);
      setStats(statsRes.data);
      setBookings(bookingsRes.data);
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#CCFF00]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" data-testid="admin-dashboard-page">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold font-heading mb-2" data-testid="admin-title">
                Admin <span className="text-[#CCFF00]">Dashboard</span>
              </h1>
              <p className="text-zinc-400 text-lg">Platform overview and management</p>
            </div>
            <Button
              onClick={fetchAdminData}
              variant="outline"
              className="border-[#CCFF00] text-[#CCFF00] hover:bg-[#CCFF00]/10"
              data-testid="refresh-btn"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="p-6 rounded-3xl glass-effect border border-white/10"
                data-testid="stat-users"
              >
                <Users className="w-10 h-10 text-[#CCFF00] mb-4" />
                <div className="text-3xl font-bold mb-1">{stats.total_users}</div>
                <div className="text-sm text-zinc-400">Total Users</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="p-6 rounded-3xl glass-effect border border-white/10"
                data-testid="stat-events"
              >
                <Calendar className="w-10 h-10 text-[#8B5CF6] mb-4" />
                <div className="text-3xl font-bold mb-1">{stats.total_events}</div>
                <div className="text-sm text-zinc-400">Total Events</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="p-6 rounded-3xl glass-effect border border-white/10"
                data-testid="stat-bookings"
              >
                <TrendingUp className="w-10 h-10 text-[#EC4899] mb-4" />
                <div className="text-3xl font-bold mb-1">{stats.completed_bookings}</div>
                <div className="text-sm text-zinc-400">Completed Bookings</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="p-6 rounded-3xl glass-effect border border-white/10"
                data-testid="stat-revenue"
              >
                <IndianRupee className="w-10 h-10 text-[#CCFF00] mb-4" />
                <div className="text-3xl font-bold mb-1">₹{stats.total_revenue.toLocaleString()}</div>
                <div className="text-sm text-zinc-400">Total Revenue</div>
              </motion.div>
            </>
          )}
        </div>

        {/* Recent Bookings */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h2 className="text-2xl font-bold font-heading mb-4">Recent Bookings</h2>
          <div className="overflow-x-auto rounded-3xl glass-effect border border-white/10">
            <table className="w-full" data-testid="bookings-table">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-4 text-zinc-400 font-semibold">User</th>
                  <th className="text-left p-4 text-zinc-400 font-semibold">Event</th>
                  <th className="text-left p-4 text-zinc-400 font-semibold">Quantity</th>
                  <th className="text-left p-4 text-zinc-400 font-semibold">Amount</th>
                  <th className="text-left p-4 text-zinc-400 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.slice(0, 10).map((booking) => (
                  <tr key={booking.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-4">
                      {booking.user ? (
                        <div>
                          <div className="font-semibold">{booking.user.name}</div>
                          <div className="text-sm text-zinc-500">{booking.user.email}</div>
                        </div>
                      ) : (
                        <span className="text-zinc-500">N/A</span>
                      )}
                    </td>
                    <td className="p-4">
                      {booking.event ? (
                        <div>
                          <div className="font-semibold">{booking.event.title}</div>
                          <div className="text-sm text-zinc-500">{booking.event.sport}</div>
                        </div>
                      ) : (
                        <span className="text-zinc-500">N/A</span>
                      )}
                    </td>
                    <td className="p-4">{booking.quantity}</td>
                    <td className="p-4 font-semibold text-[#CCFF00]">₹{booking.total_amount}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          booking.payment_status === 'completed'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}
                      >
                        {booking.payment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;

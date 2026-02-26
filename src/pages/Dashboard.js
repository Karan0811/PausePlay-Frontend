import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Bell,
  User,
  Gift,
  IndianRupee,
  CheckCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import api from '@/utils/api';

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const defaultTab = searchParams.get('tab') || 'bookings';

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/events');
      return;
    }
    fetchUserData();
  }, [isAuthenticated]);

  const fetchUserData = async () => {
    try {
      const [bookingsRes, notificationsRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/notifications')
      ]);
      setBookings(bookingsRes.data);
      setNotifications(notificationsRes.data);
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const markNotificationRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      setNotifications(
        notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const upcomingBookings = bookings.filter((b) => new Date(b.event?.date) >= new Date());
  const pastBookings = bookings.filter((b) => new Date(b.event?.date) < new Date());

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#CCFF00]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold font-heading mb-2" data-testid="dashboard-title">
            Welcome, <span className="text-[#CCFF00]">{user?.name}!</span>
          </h1>
          <p className="text-zinc-400 text-lg">Manage your bookings and stay updated</p>
        </motion.div>

        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="bg-zinc-900 border border-zinc-800 mb-8">
            <TabsTrigger value="bookings" data-testid="tab-bookings">My Bookings</TabsTrigger>
            <TabsTrigger value="notifications" data-testid="tab-notifications">
              Notifications
              {notifications.filter((n) => !n.read).length > 0 && (
                <Badge className="ml-2 bg-[#EC4899] h-5 w-5 p-0 flex items-center justify-center">
                  {notifications.filter((n) => !n.read).length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="profile" data-testid="tab-profile">Profile</TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-6">
            {/* Upcoming Bookings */}
            <div>
              <h2 className="text-2xl font-bold font-heading mb-4">Upcoming Events</h2>
              {upcomingBookings.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {upcomingBookings.map((booking) => (
                    <motion.div
                      key={booking.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 rounded-3xl glass-effect border border-white/10 hover:border-[#CCFF00]/50 transition-all"
                      data-testid={`upcoming-booking-${booking.id}`}
                    >
                      {booking.event && (
                        <>
                          <div className="flex gap-4 mb-4">
                            <img
                              src={booking.event.image}
                              alt={booking.event.title}
                              className="w-20 h-20 rounded-xl object-cover"
                            />
                            <div className="flex-1">
                              <h3 className="font-bold text-lg mb-1">{booking.event.title}</h3>
                              <Badge className="bg-[#CCFF00] text-black">{booking.event.sport}</Badge>
                            </div>
                          </div>
                          <div className="space-y-2 text-sm text-zinc-400 mb-4">
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-2" />
                              {booking.event.date} at {booking.event.time}
                            </div>
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-2" />
                              {booking.event.location}
                            </div>
                            <div className="flex items-center">
                              <User className="w-4 h-4 mr-2" />
                              {booking.quantity} spot{booking.quantity > 1 ? 's' : ''}
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                            <div className="flex items-center text-[#CCFF00] font-bold">
                              <IndianRupee className="w-4 h-4" />
                              {booking.total_amount}
                            </div>
                            <Badge
                              className={`${
                                booking.payment_status === 'completed'
                                  ? 'bg-green-500/20 text-green-400'
                                  : 'bg-yellow-500/20 text-yellow-400'
                              }`}
                            >
                              {booking.payment_status === 'completed' ? (
                                <>
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Confirmed
                                </>
                              ) : (
                                'Pending'
                              )}
                            </Badge>
                          </div>
                        </>
                      )}
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 glass-effect rounded-3xl border border-white/10">
                  <Calendar className="w-16 h-16 mx-auto mb-4 text-zinc-600" />
                  <p className="text-zinc-400 mb-4">No upcoming bookings</p>
                  <Button
                    onClick={() => navigate('/events')}
                    className="bg-[#CCFF00] text-black hover:bg-[#B3E600] rounded-full px-6"
                  >
                    Browse Events
                  </Button>
                </div>
              )}
            </div>

            {/* Past Bookings */}
            {pastBookings.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold font-heading mb-4">Past Events</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {pastBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="p-6 rounded-3xl glass-effect border border-white/10 opacity-60"
                      data-testid={`past-booking-${booking.id}`}
                    >
                      {booking.event && (
                        <>
                          <div className="flex gap-4 mb-4">
                            <img
                              src={booking.event.image}
                              alt={booking.event.title}
                              className="w-20 h-20 rounded-xl object-cover grayscale"
                            />
                            <div className="flex-1">
                              <h3 className="font-bold text-lg mb-1">{booking.event.title}</h3>
                              <p className="text-sm text-zinc-500">{booking.event.date}</p>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            {notifications.length > 0 ? (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-4 rounded-2xl glass-effect border ${
                      notification.read ? 'border-white/10 opacity-60' : 'border-[#CCFF00]/30'
                    }`}
                    onClick={() => !notification.read && markNotificationRead(notification.id)}
                    data-testid={`notification-${notification.id}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <Bell className={`w-5 h-5 ${
                          notification.read ? 'text-zinc-500' : 'text-[#CCFF00]'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{notification.title}</h3>
                        <p className="text-sm text-zinc-400">{notification.message}</p>
                        <p className="text-xs text-zinc-600 mt-2">
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 rounded-full bg-[#CCFF00]"></div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 glass-effect rounded-3xl border border-white/10">
                <Bell className="w-16 h-16 mx-auto mb-4 text-zinc-600" />
                <p className="text-zinc-400">No notifications yet</p>
              </div>
            )}
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl p-8 rounded-3xl glass-effect border border-white/10"
            >
              <h2 className="text-2xl font-bold font-heading mb-6">Profile Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-zinc-400">Name</label>
                  <p className="text-lg font-semibold">{user?.name}</p>
                </div>
                <div>
                  <label className="text-sm text-zinc-400">Email</label>
                  <p className="text-lg font-semibold">{user?.email}</p>
                </div>
                {user?.phone && (
                  <div>
                    <label className="text-sm text-zinc-400">Phone</label>
                    <p className="text-lg font-semibold">{user.phone}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm text-zinc-400">Member Since</label>
                  <p className="text-lg font-semibold">
                    {new Date(user?.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;

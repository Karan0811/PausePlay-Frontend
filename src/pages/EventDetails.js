import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Users,
  IndianRupee,
  Clock,
  User,
  Share2,
  Minus,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import api from '@/utils/api';
import AuthDialog from '@/components/AuthDialog';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [booking, setBooking] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const response = await api.get(`/events/${id}`);
      setEvent(response.data);
    } catch (error) {
      console.error('Failed to fetch event:', error);
      toast.error('Event not found');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated) {
      setShowAuth(true);
      return;
    }

    if (quantity > event.spots_remaining) {
      toast.error('Not enough spots available');
      return;
    }

    setBooking(true);
    try {
      const response = await api.post('/bookings', {
        event_id: event.id,
        quantity: quantity
      });
      
      toast.success('Booking created! Redirecting to payment...');
      navigate(`/checkout/${response.data.id}`);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create booking');
    } finally {
      setBooking(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: event.title,
        text: event.description,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#CCFF00]"></div>
      </div>
    );
  }

  if (!event) return null;

  const totalPrice = event.price * quantity;

  return (
    <>
      <div className="min-h-screen py-8" data-testid="event-details-page">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          {/* Hero Image */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative h-[400px] rounded-3xl overflow-hidden mb-8"
          >
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
            <div className="absolute bottom-8 left-8">
              <div className="inline-block bg-[#CCFF00] text-black px-4 py-2 rounded-full font-semibold mb-4">
                {event.sport}
              </div>
              <h1 className="text-4xl md:text-5xl font-bold font-heading" data-testid="event-details-title">
                {event.title}
              </h1>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="bg-zinc-900 border border-zinc-800 mb-6">
                  <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
                  <TabsTrigger value="details" data-testid="tab-details">Details</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-6 rounded-3xl glass-effect border border-white/10"
                  >
                    <h2 className="text-2xl font-bold font-heading mb-4">About This Event</h2>
                    <p className="text-zinc-400 leading-relaxed" data-testid="event-description">
                      {event.description}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-6 rounded-3xl glass-effect border border-white/10"
                  >
                    <h2 className="text-2xl font-bold font-heading mb-4">Event Details</h2>
                    <div className="space-y-4">
                      <div className="flex items-start">
                        <Calendar className="w-5 h-5 text-[#CCFF00] mt-1 mr-3" />
                        <div>
                          <div className="font-semibold">Date & Time</div>
                          <div className="text-zinc-400">{event.date} at {event.time}</div>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <MapPin className="w-5 h-5 text-[#CCFF00] mt-1 mr-3" />
                        <div>
                          <div className="font-semibold">Location</div>
                          <div className="text-zinc-400">{event.location}, {event.city}</div>
                          {event.venue_details && (
                            <div className="text-sm text-zinc-500 mt-1">{event.venue_details}</div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-start">
                        <User className="w-5 h-5 text-[#CCFF00] mt-1 mr-3" />
                        <div>
                          <div className="font-semibold">Organizer</div>
                          <div className="text-zinc-400">{event.organizer}</div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </TabsContent>

                <TabsContent value="details" className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-6 rounded-3xl glass-effect border border-white/10"
                  >
                    <h2 className="text-2xl font-bold font-heading mb-4">Venue Information</h2>
                    <p className="text-zinc-400 mb-4">{event.venue_details || 'Venue details will be shared after booking.'}</p>
                    {event.latitude && event.longitude && (
                      <div className="h-64 bg-zinc-800 rounded-2xl flex items-center justify-center">
                        <MapPin className="w-12 h-12 text-zinc-600" />
                        <span className="ml-2 text-zinc-500">Map view</span>
                      </div>
                    )}
                  </motion.div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Booking Panel */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="sticky top-24 p-6 rounded-3xl glass-effect border border-white/10"
                data-testid="booking-panel"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="text-3xl font-bold text-[#CCFF00] flex items-center">
                      <IndianRupee className="w-6 h-6" />
                      {event.price}
                    </div>
                    <div className="text-sm text-zinc-400">per person</div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleShare}
                    className="rounded-full"
                    data-testid="share-btn"
                  >
                    <Share2 className="w-5 h-5" />
                  </Button>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-900/50">
                    <Users className="w-5 h-5 text-[#CCFF00]" />
                    <span className="text-zinc-400">
                      {event.spots_remaining} / {event.total_spots} spots left
                    </span>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">Number of Spots</label>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-900/50">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="h-8 w-8"
                        data-testid="decrease-quantity-btn"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="text-xl font-bold" data-testid="quantity-value">{quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setQuantity(Math.min(event.spots_remaining, quantity + 1))}
                        disabled={quantity >= event.spots_remaining}
                        className="h-8 w-8"
                        data-testid="increase-quantity-btn"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-zinc-900/50">
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-400">Total</span>
                      <span className="text-2xl font-bold text-[#CCFF00] flex items-center" data-testid="total-price">
                        <IndianRupee className="w-5 h-5" />
                        {totalPrice}
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleBooking}
                  disabled={booking || event.spots_remaining === 0}
                  className="w-full bg-[#CCFF00] text-black hover:bg-[#B3E600] rounded-full py-6 font-bold text-lg shadow-[0_0_20px_rgba(204,255,0,0.3)]"
                  data-testid="book-now-main-btn"
                >
                  {booking ? 'Processing...' : event.spots_remaining === 0 ? 'Sold Out' : 'Book Now'}
                </Button>

                <div className="mt-4 text-center text-sm text-zinc-500">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Instant confirmation
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      <AuthDialog open={showAuth} onOpenChange={setShowAuth} />
    </>
  );
};

export default EventDetails;

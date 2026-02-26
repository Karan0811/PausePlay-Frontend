import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Download, Share2, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Confetti from 'react-confetti';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import api from '@/utils/api';

const Success = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [booking, setBooking] = useState(null);
  const [showConfetti, setShowConfetti] = useState(true);
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/events');
      return;
    }
    fetchBooking();

    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);

    setTimeout(() => setShowConfetti(false), 5000);

    return () => window.removeEventListener('resize', handleResize);
  }, [bookingId]);

  const fetchBooking = async () => {
    try {
      const response = await api.get(`/bookings/${bookingId}`);
      setBooking(response.data);
    } catch (error) {
      toast.error('Booking not found');
      navigate('/events');
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `I'm going to ${booking.event.title}!`,
        text: `Join me at ${booking.event.title} on ${booking.event.date}`,
        url: window.location.origin + `/events/${booking.event.id}`
      });
    } else {
      toast.success('Share link copied!');
    }
  };

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#CCFF00]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 relative" data-testid="success-page">
      {showConfetti && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={500}
          colors={['#CCFF00', '#8B5CF6', '#EC4899']}
        />
      )}

      <div className="max-w-4xl mx-auto px-4 md:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#CCFF00] mb-6 animate-bounce">
            <CheckCircle className="w-12 h-12 text-black" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4" data-testid="success-title">
            You're In! <span className="text-[#CCFF00]">🎉</span>
          </h1>
          <p className="text-xl text-zinc-400">See you on the court!</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-8 rounded-3xl glass-effect border border-white/10 mb-8"
          data-testid="booking-details"
        >
          <h2 className="text-2xl font-bold font-heading mb-6">Booking Confirmed</h2>
          
          <div className="flex gap-6 mb-6">
            <img
              src={booking.event.image}
              alt={booking.event.title}
              className="w-32 h-32 rounded-2xl object-cover"
            />
            <div className="flex-1">
              <h3 className="text-xl font-bold mb-2">{booking.event.title}</h3>
              <div className="space-y-1 text-zinc-400">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  {booking.event.date} at {booking.event.time}
                </div>
                <div>Location: {booking.event.location}</div>
                <div>Spots booked: {booking.quantity}</div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-zinc-900/50 border border-[#CCFF00]/20">
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Booking ID</span>
              <span className="font-mono" data-testid="booking-id">{booking.id}</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <Button
            onClick={() => navigate('/dashboard')}
            className="bg-[#CCFF00] text-black hover:bg-[#B3E600] rounded-full py-6 font-semibold"
            data-testid="view-bookings-btn"
          >
            View My Bookings
          </Button>
          <Button
            onClick={handleShare}
            className="glass-effect hover:bg-white/10 rounded-full py-6 font-semibold border border-white/10"
            data-testid="share-with-friends-btn"
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share with Friends
          </Button>
          <Button
            onClick={() => navigate('/events')}
            className="glass-effect hover:bg-white/10 rounded-full py-6 font-semibold border border-white/10"
            data-testid="browse-more-events-btn"
          >
            Browse More Events
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default Success;

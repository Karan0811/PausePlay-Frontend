import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, IndianRupee, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import api from '@/utils/api';

const Checkout = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/events');
      return;
    }
    fetchBooking();
  }, [bookingId]);

  const fetchBooking = async () => {
    try {
      const response = await api.get(`/bookings/${bookingId}`);
      setBooking(response.data);
    } catch (error) {
      toast.error('Booking not found');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    setProcessing(true);
    
    try {
      // Create Razorpay order
      const orderResponse = await api.post(`/payments/create-order?booking_id=${bookingId}`);
      const { order_id, amount, currency, key_id } = orderResponse.data;

      // Razorpay options
      const options = {
        key: key_id,
        amount: amount,
        currency: currency,
        order_id: order_id,
        name: 'Pause.play',
        description: booking.event.title,
        image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=200',
        handler: async function (response) {
          try {
            // Verify payment
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              booking_id: bookingId
            });

            toast.success('Payment successful!');
            navigate(`/success/${bookingId}`);
          } catch (error) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone || ''
        },
        theme: {
          color: '#CCFF00'
        },
        modal: {
          ondismiss: function () {
            setProcessing(false);
          }
        }
      };

      // Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => {
        const rzp = new window.Razorpay(options);
        rzp.open();
      };
      document.body.appendChild(script);
    } catch (error) {
      toast.error('Failed to initiate payment');
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#CCFF00]"></div>
      </div>
    );
  }

  if (!booking) return null;

  return (
    <div className="min-h-screen py-12" data-testid="checkout-page">
      <div className="max-w-4xl mx-auto px-4 md:px-8">
        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-12">
          <div className="flex items-center">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#CCFF00] text-black font-bold">
              1
            </div>
            <div className="w-24 h-1 bg-[#CCFF00]"></div>
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#CCFF00] text-black font-bold">
              2
            </div>
            <div className="w-24 h-1 bg-zinc-700"></div>
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-zinc-700 text-zinc-400 font-bold">
              3
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold font-heading mb-2" data-testid="checkout-title">
            Complete Your <span className="text-[#CCFF00]">Booking</span>
          </h1>
          <p className="text-zinc-400">Secure payment powered by Razorpay</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-6 rounded-3xl glass-effect border border-white/10"
            data-testid="order-summary"
          >
            <h2 className="text-2xl font-bold font-heading mb-6">Order Summary</h2>
            
            <div className="space-y-4">
              <div className="flex gap-4">
                <img
                  src={booking.event.image}
                  alt={booking.event.title}
                  className="w-20 h-20 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-semibold">{booking.event.title}</h3>
                  <p className="text-sm text-zinc-400">{booking.event.sport}</p>
                  <p className="text-sm text-zinc-400">{booking.event.date} at {booking.event.time}</p>
                </div>
              </div>

              <div className="border-t border-zinc-800 pt-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Price per person</span>
                  <span className="flex items-center">
                    <IndianRupee className="w-4 h-4" />
                    {booking.event.price}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Quantity</span>
                  <span>{booking.quantity}</span>
                </div>
                <div className="border-t border-zinc-800 pt-3 flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-[#CCFF00] flex items-center">
                    <IndianRupee className="w-5 h-5" />
                    {booking.total_amount}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Payment Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-6 rounded-3xl glass-effect border border-white/10"
          >
            <h2 className="text-2xl font-bold font-heading mb-6">Payment Details</h2>
            
            <div className="space-y-4 mb-6">
              <div className="p-4 rounded-xl bg-zinc-900/50 flex items-center">
                <Lock className="w-5 h-5 text-[#CCFF00] mr-3" />
                <span className="text-sm text-zinc-400">Secure payment powered by Razorpay</span>
              </div>
              <div className="p-4 rounded-xl bg-zinc-900/50 flex items-center">
                <CheckCircle className="w-5 h-5 text-[#CCFF00] mr-3" />
                <span className="text-sm text-zinc-400">Instant confirmation</span>
              </div>
            </div>

            <Button
              onClick={handlePayment}
              disabled={processing || booking.payment_status === 'completed'}
              className="w-full bg-[#CCFF00] text-black hover:bg-[#B3E600] rounded-full py-6 font-bold text-lg shadow-[0_0_20px_rgba(204,255,0,0.3)]"
              data-testid="pay-now-btn"
            >
              {processing
                ? 'Processing...'
                : booking.payment_status === 'completed'
                ? 'Payment Completed'
                : `Pay ₹${booking.total_amount}`}
            </Button>

            <p className="text-xs text-zinc-500 text-center mt-4">
              By completing this purchase, you agree to our Terms & Conditions
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

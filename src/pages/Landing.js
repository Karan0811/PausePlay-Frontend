import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Users, Calendar, ArrowRight, Play, Heart, Trophy, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import EventCard from '@/components/EventCard';
import api from '@/utils/api';

const Landing = () => {
  const navigate = useNavigate();
  const [trendingEvents, setTrendingEvents] = useState([]);

  useEffect(() => {
    fetchTrendingEvents();
  }, []);

  const fetchTrendingEvents = async () => {
    try {
      const response = await api.get('/events/trending/list');
      setTrendingEvents(response.data);
    } catch (error) {
      console.error('Failed to fetch trending events:', error);
    }
  };

  const stats = [
    { icon: Users, label: 'Active Players', value: '500+' },
    { icon: Calendar, label: 'Events Monthly', value: '200+' },
    { icon: Trophy, label: 'Sports Categories', value: '15+' },
    { icon: MapPin, label: 'Cities', value: '10+' }
  ];

  const features = [
    {
      icon: Zap,
      title: 'Instant Booking',
      description: 'Book your spot in seconds with our seamless payment flow'
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: 'Connect with like-minded sports enthusiasts in your city'
    },
    {
      icon: Heart,
      title: 'Curated Events',
      description: 'Handpicked sports and social experiences just for you'
    }
  ];

  return (
    <div className="min-h-screen" data-testid="landing-page">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1763044939081-e2c29ffddefd?q=80&w=2000&auto=format&fit=crop)',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[#09090B]/80 via-[#09090B]/70 to-[#09090B]"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold font-heading mb-6 leading-tight" data-testid="hero-title">
              Play More. <span className="text-[#CCFF00]">Meet More.</span>
              <br />
              Live More.
            </h1>
            <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-12" data-testid="hero-subtitle">
              Curated sports & social experiences powered by community. Find your next game, make new friends, and stay
              active.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => navigate('/events')}
                className="bg-[#CCFF00] text-black hover:bg-[#B3E600] rounded-full px-8 py-6 font-bold text-lg shadow-[0_0_30px_rgba(204,255,0,0.3)] hover:scale-105 transition-transform"
                data-testid="explore-events-btn"
              >
                Explore Events <ArrowRight className="ml-2" />
              </Button>
              <Button
                onClick={() => navigate('/events')}
                className="glass-effect hover:bg-white/10 rounded-full px-8 py-6 font-semibold text-lg"
                data-testid="how-it-works-btn"
              >
                <Play className="mr-2" /> How It Works
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-white/10 glass-effect">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
                data-testid={`stat-${index}`}
              >
                <stat.icon className="w-10 h-10 mx-auto mb-3 text-[#CCFF00]" />
                <div className="text-3xl md:text-4xl font-bold font-heading mb-1">{stat.value}</div>
                <div className="text-sm text-zinc-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Events */}
      <section className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold font-heading mb-4" data-testid="trending-title">
              Trending <span className="text-[#CCFF00]">Events</span>
            </h2>
            <p className="text-zinc-400 text-lg">Join the hottest events in your city</p>
          </div>

          {trendingEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {trendingEvents.slice(0, 6).map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <div className="text-center text-zinc-400 py-12">Loading events...</div>
          )}

          <div className="text-center mt-12">
            <Button
              onClick={() => navigate('/events')}
              className="bg-white/10 hover:bg-white/20 rounded-full px-8 py-6 font-semibold text-lg border border-white/10"
              data-testid="view-all-events-btn"
            >
              View All Events <ArrowRight className="ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-32 glass-effect border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold font-heading mb-4">
              How It <span className="text-[#CCFF00]">Works</span>
            </h2>
            <p className="text-zinc-400 text-lg">Get started in three simple steps</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Discover', desc: 'Browse events by sport, location, or date' },
              { step: '02', title: 'Book', desc: 'Secure your spot with instant payment' },
              { step: '03', title: 'Play', desc: 'Show up, meet people, and have fun!' }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                className="relative p-8 rounded-3xl bg-zinc-900/50 border border-white/10 hover:border-[#CCFF00]/50 transition-all group"
                data-testid={`how-it-works-step-${index}`}
              >
                <div className="text-6xl font-bold text-[#CCFF00]/20 mb-4">{item.step}</div>
                <h3 className="text-2xl font-bold font-heading mb-2 group-hover:text-[#CCFF00] transition-colors">
                  {item.title}
                </h3>
                <p className="text-zinc-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-8 rounded-3xl glass-effect hover:bg-white/10 transition-all group"
                data-testid={`feature-${index}`}
              >
                <feature.icon className="w-12 h-12 mb-4 text-[#CCFF00] group-hover:scale-110 transition-transform" />
                <h3 className="text-xl font-bold font-heading mb-2">{feature.title}</h3>
                <p className="text-zinc-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32">
        <div className="max-w-4xl mx-auto px-4 md:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="p-12 md:p-16 rounded-3xl bg-gradient-to-br from-[#CCFF00]/20 via-[#8B5CF6]/20 to-[#EC4899]/20 border border-[#CCFF00]/30"
            data-testid="cta-section"
          >
            <h2 className="text-4xl md:text-5xl font-bold font-heading mb-4">
              Ready to <span className="text-[#CCFF00]">Play?</span>
            </h2>
            <p className="text-lg text-zinc-400 mb-8 max-w-2xl mx-auto">
              Join thousands of players already making new friends and staying active through Pause.play
            </p>
            <Button
              onClick={() => navigate('/events')}
              className="bg-[#CCFF00] text-black hover:bg-[#B3E600] rounded-full px-10 py-6 font-bold text-lg shadow-[0_0_30px_rgba(204,255,0,0.4)] hover:scale-105 transition-transform"
              data-testid="join-community-btn"
            >
              Join the Community <ArrowRight className="ml-2" />
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Landing;

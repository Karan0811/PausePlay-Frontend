import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, IndianRupee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const EventCard = ({ event }) => {
  const navigate = useNavigate();
  const urgency = event.spots_remaining <= 3 ? 'Almost Full' : event.is_popular ? 'Popular' : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8 }}
      className="group relative overflow-hidden rounded-3xl bg-zinc-900/50 border border-white/10 hover:border-[#CCFF00]/50 card-hover cursor-pointer"
      onClick={() => navigate(`/events/${event.id}`)}
      data-testid={`event-card-${event.id}`}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        
        {/* Sport Badge */}
        <Badge className="absolute top-4 left-4 bg-[#CCFF00] text-black font-semibold" data-testid="event-sport-badge">
          {event.sport}
        </Badge>
        
        {/* Urgency Badge */}
        {urgency && (
          <Badge className={`absolute top-4 right-4 font-semibold ${
            urgency === 'Almost Full' ? 'bg-[#EC4899]' : 'bg-[#8B5CF6]'
          }`} data-testid="event-urgency-badge">
            {urgency === 'Almost Full' ? '🔥' : '⭐'} {urgency}
          </Badge>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="text-xl font-bold font-heading mb-3 group-hover:text-[#CCFF00] transition-colors" data-testid="event-title">
          {event.title}
        </h3>

        <div className="space-y-2 text-sm text-zinc-400 mb-4">
          <div className="flex items-center" data-testid="event-date">
            <Calendar className="w-4 h-4 mr-2" />
            {event.date} • {event.time}
          </div>
          <div className="flex items-center" data-testid="event-location">
            <MapPin className="w-4 h-4 mr-2" />
            {event.location}
          </div>
          <div className="flex items-center" data-testid="event-spots">
            <Users className="w-4 h-4 mr-2" />
            {event.spots_remaining} / {event.total_spots} spots left
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center text-2xl font-bold text-[#CCFF00]" data-testid="event-price">
            <IndianRupee className="w-5 h-5" />
            {event.price}
          </div>
          <Button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/events/${event.id}`);
            }}
            className="bg-[#CCFF00] text-black hover:bg-[#B3E600] rounded-full px-6 py-2 font-semibold"
            data-testid="book-now-btn"
          >
            Book Now
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default EventCard;

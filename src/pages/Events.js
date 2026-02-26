import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import EventCard from '@/components/EventCard';
import api from '@/utils/api';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    sport: '',
    city: '',
    search: ''
  });
  const [filterOptions, setFilterOptions] = useState({
    sports: [],
    cities: []
  });

  useEffect(() => {
    fetchFilterOptions();
    fetchEvents();
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [filters]);

  const fetchFilterOptions = async () => {
    try {
      const response = await api.get('/filters/options');
      setFilterOptions(response.data);
    } catch (error) {
      console.error('Failed to fetch filter options:', error);
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.sport) params.append('sport', filters.sport);
      if (filters.city) params.append('city', filters.city);
      if (filters.search) params.append('search', filters.search);

      const response = await api.get(`/events?${params.toString()}`);
      setEvents(response.data);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setFilters({ sport: '', city: '', search: '' });
  };

  return (
    <div className="min-h-screen py-8 md:py-12" data-testid="events-page">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold font-heading mb-2" data-testid="events-page-title">
            Discover <span className="text-[#CCFF00]">Events</span>
          </h1>
          <p className="text-zinc-400 text-lg">Find your next sports adventure</p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-6 rounded-3xl glass-effect border border-white/10"
          data-testid="filters-section"
        >
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-[#CCFF00]" />
            <h2 className="text-lg font-semibold">Filters</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <Input
                placeholder="Search events..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="pl-10 bg-zinc-800/50 border-zinc-700 text-white"
                data-testid="search-input"
              />
            </div>

            {/* Sport Filter */}
            <Select
              value={filters.sport}
              onValueChange={(value) => setFilters({ ...filters, sport: value })}
            >
              <SelectTrigger className="bg-zinc-800/50 border-zinc-700 text-white" data-testid="sport-filter">
                <SelectValue placeholder="Sport" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800 border-zinc-700">
                <SelectItem value=" ">All Sports</SelectItem>
                {filterOptions.sports.map((sport) => (
                  <SelectItem key={sport} value={sport}>
                    {sport}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* City Filter */}
            <Select
              value={filters.city}
              onValueChange={(value) => setFilters({ ...filters, city: value })}
            >
              <SelectTrigger className="bg-zinc-800/50 border-zinc-700 text-white" data-testid="city-filter">
                <SelectValue placeholder="City" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800 border-zinc-700">
                <SelectItem value=" ">All Cities</SelectItem>
                {filterOptions.cities.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Clear Button */}
            <Button
              onClick={clearFilters}
              variant="outline"
              className="border-zinc-700 hover:bg-zinc-800"
              data-testid="clear-filters-btn"
            >
              Clear Filters
            </Button>
          </div>
        </motion.div>

        {/* Results Count */}
        <div className="mb-6 text-zinc-400">
          {loading ? 'Loading...' : `${events.length} event${events.length !== 1 ? 's' : ''} found`}
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-96 rounded-3xl bg-zinc-900/50 animate-pulse"></div>
            ))}
          </div>
        ) : events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8" data-testid="events-grid">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-zinc-400 text-lg mb-4">No events found matching your criteria</p>
            <Button
              onClick={clearFilters}
              className="bg-[#CCFF00] text-black hover:bg-[#B3E600] rounded-full px-6"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;

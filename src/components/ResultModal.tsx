'use client';

import React from 'react';
import { Restaurant } from '@/types';
import { 
  Star, 
  MapPin, 
  ExternalLink, 
  X,
  RotateCcw,
  BadgeCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ResultModalProps {
  restaurant: Restaurant | null;
  isOpen: boolean;
  onClose: () => void;
  onSkip: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({ 
  restaurant, 
  isOpen, 
  onClose,
  onSkip
}) => {
  if (!restaurant) return null;

  const photoUrl = restaurant.photos?.[0]?.url || 'https://via.placeholder.com/400x300?text=No+Photo';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="relative bg-white w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] overflow-hidden shadow-2xl z-10"
          >
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 z-20 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full backdrop-blur-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image Section */}
            <div className="relative h-64 bg-gray-200">
              <img 
                src={photoUrl} 
                alt={restaurant.name} 
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute bottom-4 left-4 flex gap-2">
                <div className="bg-white/90 backdrop-blur px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-bold text-gray-800 text-sm">{restaurant.rating}</span>
                </div>
                {restaurant.price_estimate?.source === 'gemini_vision' && (
                  <div className="bg-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 uppercase tracking-wider shadow-lg">
                    <BadgeCheck className="w-3 h-3" />
                    AI Verified
                  </div>
                )}
              </div>
            </div>

            {/* Info Section */}
            <div className="p-6 pb-10 sm:pb-8 space-y-6">
              <div>
                <h3 className="text-2xl font-black text-gray-800 leading-tight">{restaurant.name}</h3>
                <p className="text-sm text-gray-500 flex items-start gap-1 mt-2">
                  <MapPin className="w-4 h-4 shrink-0 text-orange-500" />
                  {restaurant.address}
                </p>
              </div>

              <div className="flex gap-3">
                <div className="flex-1 bg-orange-50 rounded-2xl p-3 border border-orange-100">
                  <p className="text-[10px] uppercase font-bold text-orange-400 tracking-wider">Estimasi</p>
                  <p className="text-lg font-bold text-orange-700">
                    {restaurant.price_estimate?.min 
                      ? `Rp ${restaurant.price_estimate.min.toLocaleString('id-ID')}` 
                      : 'N/A'}
                  </p>
                </div>
                <div className="flex-1 bg-gray-50 rounded-2xl p-3 border border-gray-100 text-center">
                  <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Jarak</p>
                  <p className="text-lg font-bold text-gray-700">
                    {restaurant.distance_meters ? `${(restaurant.distance_meters / 1000).toFixed(1)} km` : '-'}
                  </p>
                </div>
              </div>

              {/* Final Actions */}
              <div className="grid grid-cols-1 gap-3">
                <a 
                  href={restaurant.maps_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-200 text-lg"
                >
                  Buka Google Maps
                  <ExternalLink className="w-5 h-5" />
                </a>
                <button 
                  onClick={onSkip}
                  className="w-full py-4 border-2 border-gray-100 hover:bg-gray-50 text-gray-400 font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Coba Yang Lain
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

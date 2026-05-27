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
import { motion } from 'framer-motion';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onSkip: () => void;
  onSpinAgain: () => void;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({ 
  restaurant, 
  onSkip, 
  onSpinAgain 
}) => {
  const photoUrl = restaurant.photos?.[0]?.url || 'https://via.placeholder.com/400x300?text=No+Photo';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-md w-full mx-auto"
    >
      {/* Image Header */}
      <div className="relative h-56 bg-gray-200">
        <img 
          src={photoUrl} 
          alt={restaurant.name} 
          className="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          <span className="font-bold text-gray-800">{restaurant.rating}</span>
          <span className="text-xs text-gray-500">({restaurant.user_ratings_total})</span>
        </div>
        
        {restaurant.price_estimate?.source === 'gemini_vision' && (
          <div className="absolute bottom-4 left-4 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1 uppercase tracking-wider">
            <BadgeCheck className="w-3 h-3" />
            Verified by AI
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-800 leading-tight">{restaurant.name}</h3>
          <p className="text-sm text-gray-500 flex items-start gap-1 mt-1">
            <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-gray-400" />
            {restaurant.address}
          </p>
        </div>

        {/* Price Info */}
        <div className="bg-orange-50 rounded-2xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] uppercase font-bold text-orange-400 tracking-wider">Estimasi Harga</p>
            <p className="text-lg font-bold text-orange-700">
              {restaurant.price_estimate?.min 
                ? `Rp ${restaurant.price_estimate.min.toLocaleString('id-ID')}+` 
                : 'Harga tidak tersedia'}
            </p>
          </div>
          <div className="text-right">
             <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Jarak</p>
             <p className="text-sm font-semibold text-gray-600">
               {restaurant.distance_meters ? `${(restaurant.distance_meters / 1000).toFixed(1)} km` : '-'}
             </p>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3 pt-2">
          <a 
            href={restaurant.maps_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-200"
          >
            Buka di Google Maps
            <ExternalLink className="w-4 h-4" />
          </a>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={onSkip}
              className="flex items-center justify-center gap-2 py-3 border-2 border-gray-100 hover:bg-gray-50 text-gray-500 font-bold rounded-2xl transition-all"
            >
              <X className="w-4 h-4" />
              Skip Ini
            </button>
            <button 
              onClick={onSpinAgain}
              className="flex items-center justify-center gap-2 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-2xl transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              Spin Lagi
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

'use client';

import React from 'react';
import { useFilterStore } from '@/store/useFilterStore';
import { 
  Navigation, 
  Star, 
  Wallet, 
  Clock, 
  Utensils 
} from 'lucide-react';

const categories = [
  { id: 'all', name: 'Semua' },
  { id: 'warteg', name: 'Warteg & Nasi' },
  { id: 'mie_bakso', name: 'Mie & Bakso' },
  { id: 'cafe', name: 'Kafe' },
  { id: 'seafood', name: 'Seafood' },
  { id: 'fastfood', name: 'Fast Food' },
];

export const FilterPanel: React.FC = () => {
  const { 
    radius, setRadius,
    minRating, setMinRating,
    maxBudget, setMaxBudget,
    openNow, setOpenNow,
    category, setCategory
  } = useFilterStore();

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 space-y-6">
      <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
        <Navigation className="w-5 h-5 text-orange-500" />
        Filter Pencarian
      </h2>

      {/* Radius Filter */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-600 flex justify-between">
          <span>Radius Pencarian</span>
          <span className="text-orange-600 font-bold">{radius >= 1000 ? `${radius/1000} km` : `${radius} m`}</span>
        </label>
        <input 
          type="range" 
          min="500" 
          max="5000" 
          step="500"
          value={radius}
          onChange={(e) => setRadius(parseInt(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span>500m</span>
          <span>5km</span>
        </div>
      </div>

      {/* Rating Filter */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-600 flex justify-between">
          <span className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-500" /> Min. Rating</span>
          <span className="text-orange-600 font-bold">{minRating.toFixed(1)}</span>
        </label>
        <input 
          type="range" 
          min="3.0" 
          max="5.0" 
          step="0.1"
          value={minRating}
          onChange={(e) => setMinRating(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
        />
      </div>

      {/* Budget Filter */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-600 flex items-center gap-1">
          <Wallet className="w-4 h-4 text-green-500" /> Maks. Budget
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">Rp</span>
          <input 
            type="number" 
            value={maxBudget || ''}
            onChange={(e) => setMaxBudget(e.target.value ? parseInt(e.target.value) : null)}
            placeholder="Contoh: 35000"
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
          />
        </div>
      </div>

      {/* Open Now Toggle */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-600 flex items-center gap-1">
          <Clock className="w-4 h-4 text-blue-500" /> Hanya Buka Sekarang
        </label>
        <button 
          onClick={() => setOpenNow(!openNow)}
          className={`w-12 h-6 rounded-full transition-colors relative ${openNow ? 'bg-orange-500' : 'bg-gray-300'}`}
        >
          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${openNow ? 'translate-x-7' : 'translate-x-1'}`} />
        </button>
      </div>

      {/* Category Selection */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-600 flex items-center gap-1">
          <Utensils className="w-4 h-4 text-red-500" /> Kategori
        </label>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                category === cat.id 
                ? 'bg-orange-500 text-white shadow-md' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

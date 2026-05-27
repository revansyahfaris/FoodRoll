'use client';

import { useState, useEffect } from 'react';
import { useFilterStore } from '@/store/useFilterStore';
import { FilterPanel } from '@/components/FilterPanel';
import { ResultModal } from '@/components/ResultModal';
import { Restaurant, SpinResponse } from '@/types';
import { Dices, AlertCircle, MapPinOff, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const { 
    lat, lng, setLocation, 
    radius, minRating, maxBudget, openNow, category, 
    skipIds, addSkipId, resetSkips 
  } = useFilterStore();

  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<Restaurant | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(position.coords.latitude, position.coords.longitude);
        },
        () => {
          setLocationError(true);
        }
      );
    } else {
      const timer = setTimeout(() => setLocationError(true), 0);
      return () => clearTimeout(timer);
    }
  }, [setLocation]);

  const handleSpin = async () => {
    if (!lat || !lng) {
      setError("Lokasi tidak ditemukan. Pastikan izin lokasi aktif.");
      return;
    }

    setIsSpinning(true);
    setError(null);

    try {
      const response = await fetch('/api/spin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat, lng, radius, minRating, maxBudget, openNow, category, skipIds
        }),
      });

      const data: SpinResponse = await response.json();

      if (data.success && data.restaurant) {
        setTimeout(() => {
          setResult(data.restaurant);
          setIsSpinning(false);
          setIsModalOpen(true);
        }, 1500);
      } else {
        setError(data.meta?.message || "Tidak ada restoran yang cocok.");
        setIsSpinning(false);
      }
    } catch {
      setError("Terjadi kesalahan sistem.");
      setIsSpinning(false);
    }
  };

  const handleSkip = () => {
    if (result) {
      addSkipId(result.place_id);
      setIsModalOpen(false);
      handleSpin();
    }
  };

  return (
    <main className="h-screen h-[100dvh] bg-orange-50/50 flex flex-col overflow-hidden">
      {/* Header - Compact */}
      <div className="bg-white border-b border-orange-100 py-3 px-4 shrink-0 z-20">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500 p-1.5 rounded-lg shadow-sm">
              <Dices className="text-white w-5 h-5" />
            </div>
            <h1 className="text-lg font-black text-gray-800 tracking-tight">FoodRoll</h1>
          </div>
          {lat && (
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-full border border-green-100">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              Lokasi Aktif
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area - Scrollable */}
      <div className="flex-1 overflow-y-auto pt-4 pb-10 px-4 flex flex-col items-center">
        <div className="w-full max-w-md space-y-4">
          <FilterPanel />
          
          {locationError && (
            <div className="bg-red-50 border border-red-100 p-3 rounded-2xl flex items-start gap-3">
              <MapPinOff className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-[11px] font-bold text-red-800 leading-tight">Izin Lokasi Ditolak. Aktifkan GPS untuk mencari restoran.</p>
            </div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-orange-100/50 border border-orange-200 p-3 rounded-2xl flex items-center gap-3 text-center"
            >
              <AlertCircle className="w-4 h-4 text-orange-600 shrink-0" />
              <p className="text-[11px] font-bold text-orange-800">{error}</p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Bottom Action Area - Now part of flex flow to stay visible */}
      <div className="p-4 bg-white border-t border-orange-100 pb-8 shrink-0 flex justify-center z-20 shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
        <button
          disabled={isSpinning || !lat}
          onClick={handleSpin}
          className="group relative w-full max-w-md bg-gray-900 hover:bg-black disabled:bg-gray-300 text-white font-black text-xl py-5 rounded-3xl transition-all active:scale-95 shadow-xl flex items-center justify-center gap-3 overflow-hidden"
        >
          {isSpinning ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
              <span className="animate-pulse">MENCARI...</span>
            </>
          ) : (
            <>
              <span className="relative z-10">SPIN MAKANAN!</span>
              <Dices className="w-6 h-6 group-hover:rotate-12 transition-transform text-orange-500" />
            </>
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      </div>

      {/* Results Overlay */}
      <ResultModal 
        restaurant={result} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSkip={handleSkip}
      />

      {/* Footer Decoration */}
      <div className="h-1 bg-gradient-to-r from-orange-400 via-red-500 to-orange-400 shrink-0 z-30" />
    </main>
  );
}

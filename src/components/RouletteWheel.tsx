'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface RouletteWheelProps {
  isSpinning: boolean;
}

export const RouletteWheel: React.FC<RouletteWheelProps> = ({ isSpinning }) => {
  return (
    <div className="relative flex flex-col items-center justify-center py-10">
      <div className="w-64 h-64 relative">
        {/* Background Circle */}
        <div className="absolute inset-0 border-8 border-gray-100 rounded-full" />
        
        {/* Spinning Element */}
        <motion.div
          animate={isSpinning ? { rotate: 360 * 5 } : { rotate: 0 }}
          transition={isSpinning ? { duration: 3, ease: "easeInOut", repeat: Infinity } : { duration: 0.5 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {/* Decorative Slices */}
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-32 bg-orange-200 origin-bottom"
              style={{ transform: `rotate(${i * 45}deg) translateY(-16px)` }}
            />
          ))}
          
          <div className="w-4 h-4 bg-orange-500 rounded-full shadow-lg z-10" />
        </motion.div>

        {/* Center Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {isSpinning ? (
            <>
              <Loader2 className="w-12 h-12 text-orange-500 animate-spin mb-2" />
              <p className="text-sm font-bold text-gray-500 animate-pulse uppercase tracking-widest">
                Mencari...
              </p>
            </>
          ) : (
            <div className="text-center">
              <span className="text-4xl">🎲</span>
              <p className="text-xs font-medium text-gray-400 mt-2 uppercase">Siap Spin!</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Pointer */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[25px] border-t-orange-600 drop-shadow-md" />
    </div>
  );
};

/**
 * Modal Component
 * Displays the winning prize with confetti animation
 */

import React, { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import type { Prize } from '../services/api';

interface ModalProps {
  prize: Prize;
  onClose: () => void;
  muted?: boolean;
}

const Modal: React.FC<ModalProps> = ({ prize, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Trigger confetti on mount
  useEffect(() => {
    // Fire confetti from canvas
    const myConfetti = confetti.create(canvasRef.current!, {
      resize: true,
      useWorker: true,
    });

    // Celebration burst
    const duration = 2000;
    const end = Date.now() + duration;

    const frame = () => {
      myConfetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#ff6b6b', '#ffd93d', '#6BCB77', '#4D96FF'],
      });
      myConfetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#ff6b6b', '#ffd93d', '#6BCB77', '#4D96FF'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  // Check if it's a "Try Again" prize
  const isTryAgain = prize.name.toLowerCase().includes('try again');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Confetti canvas */}
      <canvas 
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-[55]"
      />

      {/* Modal card */}
      <div className="relative z-[60] bg-gradient-to-b from-slate-800/90 to-slate-900/90 
        backdrop-blur-xl border border-white/10 rounded-2xl p-8 
        min-w-[320px] max-w-md text-center shadow-2xl
        animate-in zoom-in-95 fade-in duration-300">
        
        {/* Celebration emoji */}
        <div className="text-5xl mb-4">
          {isTryAgain ? '😔' : '🎉'}
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold text-white mb-2">
          {isTryAgain ? 'Oops!' : 'Congratulations!'}
        </h2>

        {/* Prize name */}
        <div className="my-6">
          <span 
            className="inline-block px-6 py-3 rounded-xl text-xl font-bold text-white"
            style={{ backgroundColor: prize.color }}
          >
            {prize.name}
          </span>
        </div>

        {/* Description */}
        <p className="text-slate-400 mb-6">
          {isTryAgain 
            ? 'Better luck next time! Try again for another chance.'
            : 'You won this amazing prize! Claim it at the counter.'}
        </p>

        {/* Actions */}
        <div className="flex justify-center gap-4">
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-xl font-bold
              bg-gradient-to-r from-red-500 to-red-600
              hover:from-red-400 hover:to-red-500
              text-white shadow-lg shadow-red-500/20
              transition-all duration-200
              active:scale-95"
          >
            {isTryAgain ? 'Try Again' : 'Awesome!'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;

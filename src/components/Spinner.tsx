/**
 * Spinner Component
 * Casino-style spinning wheel with Canvas-based rendering
 * Perfect text alignment with automatic contrast colors
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import type { Prize } from '../services/api';
import { performSpin, fetchPrizes } from '../services/api';
import { startSpinSound, stopSpinSound, playWinSound } from '../utils/audio';

interface SpinnerProps {
  onStart?: () => void;
  onEnd?: (prize: Prize) => void;
  disabled?: boolean;
  muted?: boolean;
}

// Helper to determine if text should be white or black based on background
function getContrastColor(hexColor: string): string {
  // Remove # if present
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#1a1a1a' : '#ffffff';
}

const Spinner = ({ onStart, onEnd, disabled, muted }: SpinnerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [rotation, setRotation] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [lightsOn, setLightsOn] = useState(true);
  const isSpinning = useRef(false);
  const animationRef = useRef<number | undefined>(undefined);

  const size = 320;
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

  // Fetch prizes on mount
  useEffect(() => {
    fetchPrizes()
      .then(setPrizes)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  // Animate lights
  useEffect(() => {
    const interval = setInterval(() => setLightsOn(prev => !prev), 500);
    return () => clearInterval(interval);
  }, []);

  // Draw wheel on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prizes.length === 0) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Set up high-DPI canvas
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const centerX = size / 2;
    const centerY = size / 2;
    const outerRadius = size / 2 - 4;
    const innerRadius = 40; // Space for center button
    const segments = prizes.length;
    const segAngle = (2 * Math.PI) / segments;

    // Clear and fill background
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, size, size);

    // Save state and apply rotation
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.translate(-centerX, -centerY);

    // Enable anti-aliasing
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Draw segments
    prizes.forEach((prize, i) => {
      const startAngle = i * segAngle - Math.PI / 2;
      const endAngle = startAngle + segAngle;

      // Draw segment
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, outerRadius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = prize.color;
      ctx.fill();

      // Draw segment border
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Draw text labels - AFTER all segments so text is on top
    prizes.forEach((prize, i) => {
      const startAngle = i * segAngle - Math.PI / 2;
      const midAngle = startAngle + segAngle / 2;
      
      // Calculate text position - centered in the slice
      // Position at 58% of the way from center to edge (sweet spot)
      const textRadius = innerRadius + (outerRadius - innerRadius) * 0.58;
      const textX = centerX + Math.cos(midAngle) * textRadius;
      const textY = centerY + Math.sin(midAngle) * textRadius;

      ctx.save();
      ctx.translate(textX, textY);
      
      // Rotate text to be readable from outside (pointing outward from center)
      // Add 90 degrees so text is perpendicular to radius
      ctx.rotate(midAngle + Math.PI / 2);

      // Calculate font size based on available space
      const availableWidth = (outerRadius - innerRadius) * 0.65;
      const baseSize = Math.min(14, availableWidth / prize.name.length * 1.8);
      const fontSize = Math.max(9, Math.min(baseSize, 15));

      // Set font - using web-safe fonts with fallbacks
      ctx.font = `600 ${fontSize}px "Segoe UI", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Get contrast color based on background
      const textColor = getContrastColor(prize.color);
      const shadowColor = textColor === '#ffffff' ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.4)';

      // Draw text shadow for depth
      ctx.fillStyle = shadowColor;
      ctx.fillText(prize.name, 1, 1);
      
      // Draw main text with contrast color
      ctx.fillStyle = textColor;
      ctx.fillText(prize.name, 0, 0);

      ctx.restore();
    });

    // Draw inner circle (behind center button area)
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius + 2, 0, 2 * Math.PI);
    const gradient = ctx.createRadialGradient(
      centerX - 3, centerY - 3, 0,
      centerX, centerY, innerRadius + 2
    );
    gradient.addColorStop(0, '#ef4444');
    gradient.addColorStop(0.6, '#dc2626');
    gradient.addColorStop(1, '#991b1b');
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw outer ring decoration
    ctx.beginPath();
    ctx.arc(centerX, centerY, outerRadius, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }, [prizes, rotation, size, dpr]);

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const handleSpin = useCallback(async () => {
    if (isSpinning.current || disabled || prizes.length === 0) return;

    isSpinning.current = true;
    onStart?.();
    startSpinSound(muted);

    try {
      const result = await performSpin();
      const targetIndex = result.prizeIndex;
      const segAngle = 360 / prizes.length;

      const totalSpins = 5 + Math.random() * 3;
      const targetAngle = targetIndex * segAngle + segAngle / 2;
      const finalAngle = rotation + totalSpins * 360 + targetAngle;
      const duration = 5000;
      const startTime = performance.now();
      const startRotation = rotation;

      const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutQuart(progress);
        const currentRotation = startRotation + (finalAngle - startRotation) * easedProgress;
        
        setRotation(currentRotation);

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          setRotation(finalAngle);
          isSpinning.current = false;
          stopSpinSound();
          playWinSound(muted);
          onEnd?.(prizes[targetIndex]);
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    } catch (error) {
      console.error('Spin failed:', error);
      isSpinning.current = false;
      stopSpinSound();
    }
  }, [disabled, prizes, rotation, onStart, onEnd, muted]);

  if (isLoading) {
    return (
      <div className="w-80 h-96 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white/20 border-t-red-500 rounded-full animate-spin" />
      </div>
    );
  }

  const numLights = 24;

  return (
    <div className="relative flex flex-col items-center">
      {/* Pointer */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-30">
        <div 
          className="w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-t-[32px] border-t-yellow-400"
          style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))' }}
        />
      </div>

      {/* Wheel Container */}
      <div className="relative" style={{ width: size + 32, height: size + 32 }}>
        {/* Outer Golden Ring */}
        <div 
          className="absolute inset-0 rounded-full"
          style={{
            background: 'linear-gradient(145deg, #d4a574 0%, #c9923d 20%, #b8860b 50%, #c9923d 80%, #d4a574 100%)',
            boxShadow: '0 10px 40px rgba(0,0,0,0.5), inset 0 2px 6px rgba(255,255,255,0.3)',
            padding: '16px',
          }}
        >
          {/* Lights around the rim */}
          {Array.from({ length: numLights }).map((_, i) => {
            const angle = (i / numLights) * 360;
            const rad = (angle * Math.PI) / 180;
            const lightRadius = 47;
            const x = 50 + lightRadius * Math.cos(rad - Math.PI / 2);
            const y = 50 + lightRadius * Math.sin(rad - Math.PI / 2);
            const isEven = i % 2 === 0;
            const isLit = isEven ? lightsOn : !lightsOn;
            
            return (
              <div
                key={`light-${i}`}
                className="absolute w-2.5 h-2.5 rounded-full transition-all duration-150"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: 'translate(-50%, -50%)',
                  background: isLit 
                    ? 'radial-gradient(circle, #fffde7 0%, #ffd54f 40%, #ff8f00 100%)' 
                    : 'radial-gradient(circle, #4a3f30 0%, #3a2f20 100%)',
                  boxShadow: isLit ? '0 0 12px 4px rgba(255,213,79,0.9)' : 'inset 0 1px 2px rgba(0,0,0,0.5)',
                }}
              />
            );
          })}

          {/* Canvas Wheel */}
          <canvas
            ref={canvasRef}
            className="rounded-full cursor-pointer"
            style={{
              width: size,
              height: size,
              imageRendering: 'auto',
            }}
            onClick={handleSpin}
          />

          {/* Center SPIN button */}
          <button
            onClick={handleSpin}
            disabled={disabled || isSpinning.current || prizes.length === 0}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 
              w-[76px] h-[76px] rounded-full z-20
              disabled:opacity-60 disabled:cursor-not-allowed
              transition-all duration-150 active:scale-95 hover:scale-105
              flex items-center justify-center"
            style={{
              background: 'linear-gradient(145deg, #f87171 0%, #ef4444 30%, #dc2626 60%, #b91c1c 100%)',
              boxShadow: '0 6px 20px rgba(0,0,0,0.4), inset 0 2px 6px rgba(255,255,255,0.25), inset 0 -2px 4px rgba(0,0,0,0.2)',
              border: '4px solid rgba(255,255,255,0.5)',
            }}
          >
            <span 
              className="text-white font-extrabold text-lg tracking-wide"
              style={{ 
                fontFamily: '"Segoe UI", Arial, sans-serif',
                textShadow: '0 2px 4px rgba(0,0,0,0.4)',
              }}
            >
              SPIN
            </span>
          </button>
        </div>
      </div>

      {/* Stand */}
      <div className="relative -mt-3">
        <div 
          className="w-12 h-16 mx-auto rounded-t-sm"
          style={{
            background: 'linear-gradient(90deg, #0f0f0f 0%, #2a2a2a 30%, #3a3a3a 50%, #2a2a2a 70%, #0f0f0f 100%)',
          }}
        />
        <div 
          className="w-48 h-8 rounded-t-xl"
          style={{
            background: 'linear-gradient(180deg, #3a3a3a 0%, #1a1a1a 40%, #0f0f0f 100%)',
            boxShadow: '0 6px 16px rgba(0,0,0,0.6)',
          }}
        />
      </div>
    </div>
  );
};

export default Spinner;

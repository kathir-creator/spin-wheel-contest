/**
 * Home Page
 * Main spin wheel page - optimized for performance
 */

import { useCallback, useEffect, useState, memo } from 'react';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import type { Prize } from '../services/api';
import { fetchPrizes } from '../services/api';

// Memoized History component for performance
const History = memo(({ entries }: { entries: Prize[] }) => {
  if (entries.length === 0) return null;
  
  return (
    <div className="bg-slate-800/40 rounded-xl p-4 w-full max-w-xs">
      <h3 className="text-white font-semibold mb-2 text-sm">📜 Recent Wins</h3>
      <ul className="space-y-1">
        {entries.map((prize, i) => (
          <li key={i} className="flex items-center gap-2 text-sm text-slate-300">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: prize.color }} />
            {prize.name}
          </li>
        ))}
      </ul>
    </div>
  );
});

// Memoized Sound Toggle
const SoundToggle = memo(({ muted, setMuted }: { muted: boolean; setMuted: (m: boolean) => void }) => (
  <button
    onClick={() => setMuted(!muted)}
    className="fixed bottom-4 right-4 z-40 p-3 rounded-full bg-slate-800/80 backdrop-blur-sm text-white/80 hover:text-white transition-colors"
    aria-label={muted ? 'Unmute' : 'Mute'}
  >
    {muted ? '🔇' : '🔊'}
  </button>
));

const Home = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<Prize | null>(null);
  const [history, setHistory] = useState<Prize[]>([]);
  const [muted, setMuted] = useState(false);
  const [prizes, setPrizes] = useState<Prize[]>([]);

  // Load saved state
  useEffect(() => {
    const saved = localStorage.getItem('spinner_history');
    if (saved) {
      try { setHistory(JSON.parse(saved)); } catch {}
    }
    setMuted(localStorage.getItem('spinner_muted') === '1');
  }, []);

  // Save history
  useEffect(() => {
    localStorage.setItem('spinner_history', JSON.stringify(history));
  }, [history]);

  // Save muted
  useEffect(() => {
    localStorage.setItem('spinner_muted', muted ? '1' : '0');
  }, [muted]);

  // Fetch prizes
  useEffect(() => {
    fetchPrizes().then(setPrizes).catch(console.error);
  }, []);

  const onSpinStart = useCallback(() => setIsSpinning(true), []);

  const onSpinEnd = useCallback((prize: Prize) => {
    console.log("Received prize in Home component:", prize);
    setIsSpinning(false);
    setWinner(prize);
    setHistory(h => [prize, ...h].slice(0, 5));
  }, []);

  const closeModal = useCallback(() => setWinner(null), []);

  return (
    <div className="flex flex-col items-center px-4 py-6 gap-6">
      {/* Spin Wheel */}
      <Spinner
        onStart={onSpinStart}
        onEnd={onSpinEnd}
        disabled={isSpinning}
        muted={muted}
      />

      {/* Spin instruction */}
      <p className="text-slate-400 text-center text-sm">
        Tap <span className="text-red-400 font-bold">SPIN</span> to try your luck!
      </p>

      {/* History */}
      <History entries={history} />

      {/* Prizes and Rules - simplified */}
      <div className="grid sm:grid-cols-2 gap-4 w-full max-w-2xl">
        <div className="bg-slate-800/40 rounded-xl p-4">
          <h3 className="text-white font-semibold mb-2 text-sm">🎁 Prizes</h3>
          <div className="space-y-1">
            {prizes.map(p => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="text-slate-300">{p.name}</span>
                </div>
                <span className="text-slate-500">{Math.round((p.normalizedProbability || p.probability) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-800/40 rounded-xl p-4">
          <h3 className="text-white font-semibold mb-2 text-sm">📋 Rules</h3>
          <ul className="space-y-1 text-sm text-slate-400">
            <li>1. One spin per visit</li>
            <li>2. Claim prizes at counter</li>
            <li>3. Coupons valid 30 days</li>
          </ul>
        </div>
      </div>

      {/* Sound toggle */}
      <SoundToggle muted={muted} setMuted={setMuted} />

      {/* Winner modal */}
      {winner && <Modal prize={winner} onClose={closeModal} />}
    </div>
  );
};

export default Home;

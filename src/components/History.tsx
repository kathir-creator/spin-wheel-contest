/**
 * History Component
 * Displays recent spin results
 */

import React from 'react';
import type { Prize } from '../services/api';

interface HistoryProps {
  entries: Prize[];
}

const History: React.FC<HistoryProps> = ({ entries }) => {
  if (entries.length === 0) {
    return (
      <div className="text-center text-slate-400 text-sm">
        No spins yet. Try your luck!
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 min-w-[280px]">
      <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
        <span>📜</span> Recent Prizes
      </h3>
      <ul className="space-y-2">
        {entries.map((prize, index) => (
          <li 
            key={`history-${index}`}
            className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0"
          >
            <span 
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: prize.color }}
            />
            <span className="text-slate-300 text-sm">{prize.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default History;

/**
 * App Component
 * Main application with simple tab-based navigation (no login required)
 */

import { useState } from 'react';
import './index.css';

// Lazy load components to avoid initial bundle size
import Home from './pages/Home';
import Prizes from './pages/Prizes';

type Tab = 'wheel' | 'prizes';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('wheel');

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-sm border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-extrabold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
            🎰 Lucky Spinner
          </h1>
          
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('wheel')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'wheel'
                  ? 'bg-red-500 text-white'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              🎡 Spin
            </button>
            <button
              onClick={() => setActiveTab('prizes')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'prizes'
                  ? 'bg-red-500 text-white'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              🎁 Prizes
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1">
        {activeTab === 'wheel' && <Home />}
        {activeTab === 'prizes' && <Prizes />}
      </main>
    </div>
  );
}

export default App;

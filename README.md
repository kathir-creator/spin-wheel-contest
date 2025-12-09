# 🎰 Spin Wheel Contest - Frontend Only

A frontend-only spin wheel contest application built with React + Tailwind CSS. All data is stored in browser's localStorage instead of a backend database.

## Features

### User Features

- 🎡 **Animated Spin Wheel** - Smooth 5+ second physics-based spin animation
- 🎉 **Confetti Celebration** - Colorful confetti burst on winning
- 📜 **Prize History** - Track recent spin results
- 🔊 **Sound Effects** - Toggle game sounds on/off
- 📱 **Mobile Responsive** - Works on all device sizes
- 💾 **No Backend Required** - Runs entirely in the browser with localStorage

### Admin Features

- 🔐 **Secure Login** - Simulated authentication
- 📊 **Dashboard** - View spin statistics and recent activity
- ✏️ **Prize Management** - Full CRUD operations for prizes
- ⚖️ **Probability Settings** - Set weighted probability for each prize
- 📥 **CSV Export** - Download spin history as CSV file

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. **Install dependencies:**

```bash
npm install
```

2. **Start the development server:**

```bash
npm run dev
```

3. **Open in browser:**

- Application: http://localhost:5173

### Default Admin Credentials

- **Username:** admin
- **Password:** admin123

## Project Structure

```
spin-wheel-contest/
├── src/                    # Frontend (React + Tailwind)
│   ├── components/         # UI components
│   │   ├── Spinner.tsx     # Spin wheel component
│   │   ├── Modal.tsx       # Win modal with confetti
│   │   ├── History.tsx     # Recent spins display
│   │   └── SoundToggle.tsx # Sound on/off button
│   ├── pages/              # Page components
│   │   ├── Home.tsx        # Main spin wheel page
│   │   └── Prizes.tsx      # Prize management page
│   ├── services/           # Data services
│   │   ├── api.ts          # LocalStorage API service
│   │   └── localStorageService.ts # LocalStorage data management
│   ├── utils/              # Utilities
│   │   ├── audio.ts        # Sound effects
│   │   └── prizes.ts       # Prize utilities
│   └── ...
└── README.md
```

## API Endpoints

All data operations now use browser's localStorage instead of HTTP endpoints:

- Prizes stored in `spin_wheel_prizes` localStorage key
- Spin history stored in `spin_wheel_history` localStorage key

## Default Prizes

| Prize         | Probability | Color     |
| ------------- | ----------- | --------- |
| Small Gift    | 25%         | 🔴 Red    |
| Medium Gift   | 20%         | 🟠 Orange |
| Large Gift    | 15%         | 🟡 Yellow |
| Coupon        | 20%         | 🟣 Purple |
| Special Prize | 10%         | 🎄 Green  |
| Jackpot       | 5%          | 💚 Green  |
| Free Spin     | 5%          | 🔵 Blue   |

## Deployment

### Frontend (Vercel)

```bash
npm run build
# Deploy dist folder to Vercel
```

No environment variables needed since there's no backend.

## Tech Stack

**Frontend:**

- React 19
- TypeScript
- Tailwind CSS 4
- React Router 7
- Canvas Confetti
- Vite

**Data Storage:**

- Browser's localStorage

## UI Improvements Suggestions

1. **Add particle background** - Animated particles for more visual appeal
2. **Prize claim QR codes** - Generate QR code for prize redemption
3. **Leaderboard** - Show top winners
4. **Time-limited spins** - Add cooldown between spins
5. **Spin animations** - Multiple spin animation styles
6. **Prize images** - Add images to prizes
7. **Statistics charts** - Visual charts in admin dashboard

## License

MIT License

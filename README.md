# Financial Reconciliation Frontend

A modern React frontend for financial reconciliation with beautiful UI and responsive design.

## Features

- Modern React with TypeScript
- Responsive design with Tailwind CSS
- Intelligent navigation (mobile burger menu, desktop sidebar)
- Real-time data visualization
- CSV upload with preview
- Transaction matching interface
- Comprehensive error handling
- Loading states and animations

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/              # Route components
├── services/           # API and data services
├── types/              # TypeScript type definitions
└── App.tsx             # Main application component
```

## API Integration

The frontend communicates with the backend via HTTP requests. Configure the API base URL in `src/services/api.ts`:

- Development: `http://localhost:3001/api`
- Production: Set via environment variable

## Navigation

- **Mobile**: Top bar with burger menu and app name
- **Desktop**: Fixed sidebar with navigation items
- **Responsive**: Automatically adapts to screen size

## Pages

- **Dashboard**: Overview with statistics and quick actions
- **Ledger**: Paginated table of receipts with filtering
- **Upload**: CSV upload interface with data preview
- **Compare**: Transaction matching results in three columns

## Styling

- Tailwind CSS for utility-first styling
- Custom color scheme optimized for financial applications
- Consistent spacing and typography
- Smooth animations and transitions
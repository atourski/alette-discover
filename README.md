# Alette

A modern real estate investment analysis platform for evaluating fix-and-flip, BRRRR (Buy, Rehab, Rent, Refinance, Repeat), and short-term rental opportunities.

## Features

### Property Analysis
- **Multi-Strategy Support**: Analyze properties for three exit strategies:
  - Traditional Sale (Fix & Flip)
  - Hold (BRRRR)
  - Short-Term Rental (STR)
- **Comprehensive Financial Projections**: Calculate ROI, cash-on-cash returns, holding costs, and renovation budgets
- **Renovation Estimator**: Built-in cost estimators for different renovation levels (cosmetic, moderate, heavy)
- **Market Valuation**: Track low, mid, and high ARV estimates

### Deal Management
- Save and track multiple investment opportunities
- Organize deals with detailed property information
- View all opportunities in a clean, card-based interface
- Quick access to key metrics for each property

### Professional Export
- Generate investor-ready PDF packages
- Multiple export formats:
  - **Full Lender Package**: Complete analysis with all financial details
  - **Investment Summary**: Key metrics and ROI projections
  - **Property Overview**: Basic property and purchase details
- Export as formatted text for quick sharing
- Professional branding and formatting

### User Experience
- Mobile-first responsive design
- Clean, modern interface with thoughtful animations
- Intuitive step-by-step property creation wizard
- Secure authentication and user data isolation

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage (for property images)
- **Icons**: Lucide React
- **Routing**: React Router

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account and project

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd <project-directory>
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:

Create a `.env` file in the root directory with your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Run database migrations:

The project includes migrations in `supabase/migrations/`. These will create:
- `opportunities` table with Row Level Security
- `property-images` storage bucket for property photos

Apply these migrations through your Supabase dashboard or CLI.

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The optimized production build will be in the `dist/` directory.

## Project Structure

```
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── discover/     # Property creation wizard components
│   │   ├── export/       # Export and PDF generation components
│   │   ├── layout/       # Layout components (header, nav, etc.)
│   │   ├── opportunity/  # Property detail view components
│   │   └── ui/           # Base UI components (buttons, inputs, cards)
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utility functions and configurations
│   │   ├── dealCalculations.ts  # Financial calculations
│   │   ├── pdfGenerator.ts      # PDF export logic
│   │   └── supabase.ts          # Supabase client setup
│   ├── pages/            # Top-level page components
│   └── main.tsx          # Application entry point
├── supabase/
│   └── migrations/       # Database migration files
└── public/               # Static assets
```

## Key Features Explained

### Investment Calculations

The application automatically calculates:
- **Total Investment**: Purchase price + renovation + holding costs
- **ARV (After Repair Value)**: Based on comparable sales
- **Holding Costs**: Property taxes, insurance, HOA over construction period
- **Exit Strategy Metrics**:
  - Sell: ROI, net profit, annualized returns
  - Hold: Cash-on-cash return, equity position, monthly cashflow
  - STR: Nightly rate, occupancy, monthly net income

### Security

- Row Level Security (RLS) enabled on all tables
- Users can only access their own opportunities
- Authenticated routes protected with auth checks
- Secure image uploads with access policies

### Responsive Design

- Mobile-first approach with bottom navigation
- Tablet and desktop layouts with optimized spacing
- Touch-friendly interface elements
- Smooth transitions and micro-interactions

## License

This project is private and proprietary.

## Support

For questions or issues, please open an issue in the repository.

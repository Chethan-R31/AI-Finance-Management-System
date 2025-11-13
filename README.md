# FinanceAI - AI-Driven Personal Finance Management

A production-ready, AI-powered personal finance management application built with React, TypeScript, Vite, Tailwind CSS, and TanStack Query. Features comprehensive financial tracking, budgeting, goal management, and AI-driven spending predictions.

## Features

### Core Functionality
- **Dashboard**: Real-time financial overview with balance, spending, income, and savings rate
- **Transactions Management**: Filter, search, categorize, and paginate through your financial transactions
- **Goals & Budgets**: Create, track, and manage financial goals with progress visualization
- **AI Predictions**: Get intelligent spending forecasts based on historical patterns
- **Alerts & Notifications**: Stay informed about budget limits, goals, and unusual activity
- **Integrations**: Plaid integration stub for bank account connections (ready for backend implementation)
- **Profile & Security**: Manage account settings and security preferences
- **Admin Panel**: Debug and reset mock data for development

### Technical Highlights
- ✅ Production-ready architecture with TypeScript
- ✅ Beautiful, responsive UI following fintech design principles
- ✅ Comprehensive component library with shadcn/ui
- ✅ Real-time data synchronization with TanStack Query v5
- ✅ Accessible UI with ARIA labels and keyboard navigation
- ✅ In-memory mock backend for rapid development
- ✅ Chart.js visualizations for spending trends
- ✅ Dark mode support (optional)

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and optimized builds
- **Tailwind CSS** for utility-first styling
- **TanStack Query v5** for server state management
- **Wouter** for lightweight routing
- **Chart.js** with react-chartjs-2 for data visualization
- **shadcn/ui** component library
- **dayjs** for date handling
- **Axios** for HTTP requests

### Backend (Mock)
- **Express.js** for API server
- **In-memory storage** with seeded mock data
- **Zod** for request validation
- **TypeScript** for type safety

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Clone and install dependencies**:
```bash
npm install
```

2. **Environment setup**:
```bash
# Copy the example environment file
cp .env.example .env

# The default configuration should work for local development
```

### Running the Application

#### Development Mode

Start the full application (frontend + backend):
```bash
npm run dev
```

The application will be available at:
- Frontend & Backend: http://localhost:5000

#### Login Credentials
```
Username: demo
Password: demo123
```

### Available Scripts

- `npm run dev` - Start the development server (frontend + backend)
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── ui/         # shadcn/ui components
│   │   │   ├── AppSidebar.tsx
│   │   │   ├── CategoryModal.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── SpendingChart.tsx
│   │   │   └── SummaryCard.tsx
│   │   ├── contexts/       # React contexts
│   │   │   └── AuthContext.tsx
│   │   ├── pages/          # Page components
│   │   │   ├── Admin.tsx
│   │   │   ├── Alerts.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Goals.tsx
│   │   │   ├── Integrations.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Profile.tsx
│   │   │   └── Transactions.tsx
│   │   ├── lib/            # Utilities
│   │   │   ├── queryClient.ts
│   │   │   └── utils.ts
│   │   ├── App.tsx         # Main app component
│   │   └── index.css       # Global styles
│   └── index.html
├── server/                 # Backend Express server
│   ├── index.ts            # Server entry point
│   ├── routes.ts           # API routes
│   ├── storage.ts          # In-memory storage implementation
│   └── vite.ts             # Vite integration
├── shared/                 # Shared types and schemas
│   └── schema.ts           # TypeScript types and Zod schemas
└── design_guidelines.md    # UI/UX design system documentation
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Financial Data
- `GET /api/user/summary` - Get user financial summary
- `GET /api/transactions` - List transactions (supports filtering, search, pagination)
- `PUT /api/transactions/:id` - Update transaction category/notes

### Goals
- `GET /api/goals` - List all goals
- `POST /api/goals` - Create new goal
- `PUT /api/goals/:id` - Update goal
- `DELETE /api/goals/:id` - Delete goal

### Alerts
- `GET /api/alerts` - List all alerts
- `PUT /api/alerts/:id` - Mark alert as read

### AI & Predictions
- `GET /api/predictions` - Get spending predictions

### Integrations
- `POST /api/integrations/plaid` - Plaid integration stub

### Admin
- `POST /api/admin/reset` - Reset mock data

## Design System

The application follows a professional fintech design system inspired by Material Design 3 and modern financial applications. Key design principles:

- **Data Clarity**: Information hierarchy optimized for financial data
- **Trust & Consistency**: Polished, consistent UI patterns throughout
- **Accessibility**: WCAG AA compliant with keyboard navigation
- **Responsive**: Mobile-first design with breakpoints for tablet and desktop

For detailed design guidelines, see [design_guidelines.md](./design_guidelines.md).

## Development Notes

### Mock Data
The application uses in-memory storage with realistic seeded data:
- 25+ transactions across various categories
- 4 financial goals with different progress levels
- 5 alerts with different severity levels
- AI-generated spending predictions

Use the Admin panel to reset mock data during development.

### Adding Real Backend

To connect a real backend:

1. **Replace In-Memory Storage**: Update `server/storage.ts` to use a real database (PostgreSQL, MongoDB, etc.)

2. **Implement Authentication**: Replace stub authentication with proper session/JWT management

3. **Add Plaid Integration**:
   - Sign up at https://plaid.com/developers
   - Install Plaid SDK: `npm install plaid`
   - Implement endpoints in `server/routes.ts`:
     - `POST /api/integrations/plaid/create-link-token`
     - `POST /api/integrations/plaid/exchange-token`
     - `GET /api/integrations/plaid/transactions`

4. **Environment Variables**: Add necessary API keys to `.env`

### Testing

The application is designed for end-to-end testing with Playwright or Cypress. All interactive elements have `data-testid` attributes for easy test selection.

## Deployment

### Building for Production

```bash
npm run build
```

The build artifacts will be in the `dist` directory, ready for deployment to:
- Vercel
- Netlify
- AWS Amplify
- Any static hosting service

### Environment Variables

For production, update these variables in your deployment platform:
- `VITE_API_BASE`: Your production API URL
- `SESSION_SECRET`: Secure random string for sessions
- `NODE_ENV`: Set to `production`

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This is a demo/template project. Feel free to use it as a starting point for your own applications.

## Credits

Built with:
- [React](https://react.dev)
- [Vite](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [TanStack Query](https://tanstack.com/query)
- [Chart.js](https://www.chartjs.org)

---

**Note**: This is a demo application with mock data. For production use, implement proper authentication, use a real database, and follow security best practices.

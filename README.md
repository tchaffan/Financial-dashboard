# Trading Platform

A comprehensive cryptocurrency trading dashboard built with Next.js 16, React 18, and Tailwind CSS 4. Features real-time market data, technical analysis, risk management tools, and performance analytics.

## Features

### 📊 Market Intelligence
- **Real-time Price Streaming**: Live price updates with WebSocket simulation
- **Economic Calendar**: Track upcoming economic events with impact scoring
- **Sentiment Analysis**: Multi-platform sentiment monitoring (Twitter, Reddit, Telegram, Discord, YouTube, News)
- **Whale Alerts**: Real-time alerts for large cryptocurrency transactions
- **Fear & Greed Index**: Market sentiment indicator

### 📈 Technical Analysis
- **TradingView Charts**: Interactive charts with pre-loaded technical indicators
- **Multi-Timeframe Analysis**: Support for 1m, 5m, 15m, 30m, 1h, 4h, 1d, 1w, 1M timeframes
- **Custom Indicators Builder**: Create and save custom technical indicators
- **Drawing Tools**: 16+ drawing tools including trendlines, Fibonacci, Gann, and Elliott waves
- **Indicator Backtesting**: Test custom indicators against historical data

### 💰 Risk Management
- **Position Sizing Calculator**: Calculate optimal position sizes based on risk tolerance
- **Risk/Reward Ratio Tools**: Analyze potential returns vs. risk
- **Stop-Loss & Take-Profit Manager**: Set and manage exit points
- **Portfolio Risk Metrics**: Track overall portfolio risk exposure
- **VaR Calculations**: Value at Risk analysis
- **Concentration Analysis**: Monitor asset allocation concentration

### 📋 Trading Features
- **Order Entry**: Place market, limit, and stop orders
- **Order Book Display**: View current market depth
- **Position Panel**: Track open positions
- **One-Click Order Execution**: Fast order placement
- **Order Templates**: Save and reuse order configurations
- **Order History**: View past orders

### 📊 Performance Analytics
- **Trade Journal**: Log and review trades
- **Attribution Analysis**: Analyze performance by symbol, time period, and strategy
- **Trade Visualization**: Equity curves, P&L charts, and distribution analysis
- **Performance Reports**: Comprehensive performance summaries
- **Strategy Adherence Scoring**: Track how well you follow your trading plan
- **Post-Trade Review Workflow**: Structured trade review process

## Getting Started

### Prerequisites
- Bun package manager
- Node.js 20+

### Installation

```bash
# Install dependencies
bun install

# Start development server
bun dev

# Build for production
bun build

# Start production server
bun start
```

### Running Tests

```bash
# Run tests in watch mode
bun test

# Run tests once
bun test:run

# Run tests with coverage
bun test:coverage
```

### Type Checking & Linting

```bash
# Type check
bun typecheck

# Lint
bun lint
```

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main dashboard
│   ├── globals.css         # Global styles
│   └── animations.css      # CSS animations
├── components/
│   ├── ui/                 # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Select.tsx
│   │   ├── Tabs.tsx
│   │   ├── Tooltip.tsx
│   │   ├── Badge.tsx
│   │   └── Skeleton.tsx
│   ├── layout/             # Layout components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Footer.tsx
│   │   └── GridLayout.tsx
│   ├── market/             # Market data components
│   │   ├── PriceTicker.tsx
│   │   ├── MarketOverview.tsx
│   │   ├── WhaleAlerts.tsx
│   │   ├── FearGreedIndex.tsx
│   │   └── MarketDepth.tsx
│   ├── market-intelligence/ # Market intelligence components
│   │   ├── RealTimePriceStream.tsx
│   │   ├── EconomicCalendar.tsx
│   │   ├── SentimentAnalysis.tsx
│   │   ├── NewsAggregation.tsx
│   │   └── EventAlerts.tsx
│   ├── technical-analysis/ # Technical analysis components
│   │   ├── MultiTimeframeOverlays.tsx
│   │   ├── CustomIndicatorsBuilder.tsx
│   │   ├── DrawingToolsToolbar.tsx
│   │   └── IndicatorBacktesting.tsx
│   ├── risk-management/    # Risk management components
│   │   ├── PositionSizingCalculator.tsx
│   │   ├── RiskRewardRatioTools.tsx
│   │   ├── StopLossTakeProfitManager.tsx
│   │   ├── PortfolioRiskMetrics.tsx
│   │   └── VaRCalculations.tsx
│   ├── trading/            # Trading components
│   │   ├── OrderEntry.tsx
│   │   ├── OrderBookDisplay.tsx
│   │   ├── PositionPanel.tsx
│   │   └── OneClickOrderExecution.tsx
│   └── performance-analytics/ # Performance analytics components
│       ├── TradeJournal.tsx
│       ├── AttributionAnalysis.tsx
│       ├── TradeVisualization.tsx
│       └── PerformanceReports.tsx
├── lib/
│   ├── api/                # API utilities
│   │   └── crypto-api.ts
│   ├── hooks/              # Custom React hooks
│   │   ├── useIndicators.ts
│   │   ├── useLocalStorage.ts
│   │   ├── usePortfolio.ts
│   │   ├── usePriceStream.ts
│   │   ├── useRiskCalculator.ts
│   │   ├── useTradingView.ts
│   │   └── useWebSocket.ts
│   ├── utils/              # Utility functions
│   │   ├── formatters.ts
│   │   ├── calculations.ts
│   │   ├── validators.ts
│   │   ├── constants.ts
│   │   └── test-utils.ts
│   ├── security/           # Security utilities
│   │   ├── api-key-manager.ts
│   │   ├── input-validation.ts
│   │   └── xss-csrf-protection.ts
│   └── mock-data/          # Mock data for development
│       ├── market-intelligence.ts
│       └── technical-analysis.ts
├── types/                  # TypeScript type definitions
│   ├── market-intelligence.ts
│   ├── technical-analysis.ts
│   ├── risk-management.ts
│   └── performance-analytics.ts
└── test/                   # Test setup
    └── setup.ts
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `bun dev` | Start development server |
| `bun build` | Build for production |
| `bun start` | Start production server |
| `bun lint` | Run ESLint |
| `bun typecheck` | Run TypeScript type checking |
| `bun test` | Run tests in watch mode |
| `bun test:run` | Run tests once |
| `bun test:coverage` | Run tests with coverage |

## Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.x | React framework with App Router |
| React | 18.x | UI library |
| TypeScript | 5.9.x | Type-safe JavaScript |
| Tailwind CSS | 4.x | Utility-first CSS |
| Zustand | 5.x | State management |
| Vitest | 4.x | Testing framework |
| @testing-library/react | 16.x | React testing utilities |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + K` | Open command palette |
| `Ctrl/Cmd + /` | Toggle sidebar |
| `Ctrl/Cmd + T` | Switch tab |
| `Escape` | Close modal/dropdown |

## API Integration

The platform currently uses mock data for development. Real API integrations are planned for:

- **CoinGecko**: Price and market data
- **CoinMarketCap**: Alternative market data
- **Whale Alert**: Whale movement tracking
- **TradingView**: Chart data and indicators

## Security Features

- API key management with secure storage
- Input validation and sanitization
- XSS and CSRF protection
- Rate limiting support

## Performance Optimization

- Bundle size optimization
- Code splitting
- Lazy loading for components
- Performance monitoring
- Feature flags for gradual rollouts

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and type checking
5. Submit a pull request

## License

This project is private and confidential.

## Support

For issues or questions, please contact the development team.

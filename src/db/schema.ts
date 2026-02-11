import { sqliteTable, text, integer, real, blob } from "drizzle-orm/sqlite-core";

// ============================================================================
// Users Table (Google OAuth)
// ============================================================================

export const users = sqliteTable("users", {
  id: text("id").primaryKey(), // Google OAuth user ID
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  avatar: text("avatar"), // Profile picture URL
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  lastLoginAt: integer("last_login_at", { mode: "timestamp" }),
});

// ============================================================================
// User Settings Table (Chart settings, indicators, preferences)
// ============================================================================

export const userSettings = sqliteTable("user_settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  key: text("key").notNull(), // e.g., "defaultTimeframe", "theme", "chartLayout"
  value: text("value").notNull(), // JSON string
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ============================================================================
// Chart Indicators Table (Persisted indicator configurations)
// ============================================================================

export const chartIndicators = sqliteTable("chart_indicators", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(), // e.g., "BTC", "ETH"
  indicatorType: text("indicator_type").notNull(), // e.g., "SMA", "EMA", "RSI", "MACD"
  parameters: text("parameters").notNull(), // JSON string of parameters
  timeframe: text("timeframe").notNull(), // e.g., "1D", "1W", "1M"
  isEnabled: integer("is_enabled", { mode: "boolean" }).notNull().default(true),
  color: text("color"), // Indicator color
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ============================================================================
// Chart Drawings Table (Persisted chart annotations and drawings)
// ============================================================================

export const chartDrawings = sqliteTable("chart_drawings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  drawingType: text("drawing_type").notNull(), // e.g., "trendline", "fibonacci", "horizontal_line"
  coordinates: text("coordinates").notNull(), // JSON string of drawing coordinates
  properties: text("properties").notNull(), // JSON string of drawing properties (color, style, etc.)
  timeframe: text("timeframe").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ============================================================================
// Portfolio Connections Table (Crypto wallets, broker APIs)
// ============================================================================

export const portfolioConnections = sqliteTable("portfolio_connections", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  connectionType: text("connection_type").notNull(), // e.g., "crypto_wallet", "broker_api"
  provider: text("provider").notNull(), // e.g., "metamask", "trading212", "binance", "coinbase"
  name: text("name").notNull(), // User-defined name for the connection
  credentials: text("credentials").notNull(), // Encrypted JSON string of API keys, addresses, etc.
  network: text("network"), // For crypto: "ethereum", "bitcoin", "solana", etc.
  isEnabled: integer("is_enabled", { mode: "boolean" }).notNull().default(true),
  lastSyncedAt: integer("last_synced_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ============================================================================
// Portfolio Positions Table (Aggregated portfolio data)
// ============================================================================

export const portfolioPositions = sqliteTable("portfolio_positions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  connectionId: integer("connection_id").references(() => portfolioConnections.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  assetType: text("asset_type").notNull(), // e.g., "crypto", "stock", "etf"
  quantity: real("quantity").notNull(),
  averagePrice: real("average_price").notNull(),
  currentPrice: real("current_price"),
  currentValue: real("current_value"),
  profitLoss: real("profit_loss"),
  profitLossPercent: real("profit_loss_percent"),
  currency: text("currency").notNull().default("USD"),
  lastSyncedAt: integer("last_synced_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ============================================================================
// Trade Journal Table (For performance analytics)
// ============================================================================

export const tradeJournal = sqliteTable("trade_journal", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  side: text("side").notNull(), // "buy" or "sell"
  entryPrice: real("entry_price").notNull(),
  exitPrice: real("exit_price"),
  quantity: real("quantity").notNull(),
  profitLoss: real("profit_loss"),
  profitLossPercent: real("profit_loss_percent"),
  entryDate: integer("entry_date", { mode: "timestamp" }).notNull(),
  exitDate: integer("exit_date", { mode: "timestamp" }),
  reason: text("reason"), // Entry/exit reason
  marketCondition: text("market_condition"), // e.g., "trending", "ranging", "volatile"
  timeframe: text("timeframe"), // e.g., "1H", "4H", "1D"
  notes: text("notes"),
  tags: text("tags"), // JSON array of tags
  screenshots: text("screenshots"), // JSON array of screenshot URLs
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ============================================================================
// Watchlist Table (User's watchlist)
// ============================================================================

export const watchlist = sqliteTable("watchlist", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  name: text("name").notNull(),
  assetType: text("asset_type").notNull().default("crypto"), // "crypto", "stock", "etf"
  notes: text("notes"),
  alertPrice: real("alert_price"),
  alertCondition: text("alert_condition"), // "above", "below"
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ============================================================================
// Price Alerts Table
// ============================================================================

export const priceAlerts = sqliteTable("price_alerts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  condition: text("condition").notNull(), // "above", "below", "crosses_above", "crosses_below"
  targetPrice: real("target_price").notNull(),
  isTriggered: integer("is_triggered", { mode: "boolean" }).notNull().default(false),
  triggeredAt: integer("triggered_at", { mode: "timestamp" }),
  message: text("message"), // Custom alert message
  notificationMethod: text("notification_method").notNull().default("in_app"), // "in_app", "email", "push"
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ============================================================================
// Sessions Table (For session management)
// ============================================================================

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  lastAccessedAt: integer("last_accessed_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
});

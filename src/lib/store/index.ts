import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

// Types for the store
export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'error';

export interface PriceData {
  symbol: string;
  price: number;
  change24h: number;
  volume24h: number;
  timestamp: number;
}

export interface Order {
  id: string;
  symbol: string;
  type: 'market' | 'limit' | 'stop' | 'stop-limit';
  side: 'buy' | 'sell';
  quantity: number;
  price?: number;
  stopPrice?: number;
  status: 'pending' | 'filled' | 'cancelled' | 'rejected';
  filledQuantity: number;
  averagePrice?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Position {
  id: string;
  symbol: string;
  side: 'long' | 'short';
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  unrealizedPnL: number;
  realizedPnL: number;
  margin: number;
  liquidationPrice: number;
  leverage: number;
  openedAt: number;
}

export interface Trade {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  fee: number;
  timestamp: number;
  orderId: string;
}

export interface RiskMetrics {
  totalEquity: number;
  availableBalance: number;
  usedMargin: number;
  marginLevel: number;
  unrealizedPnL: number;
  dailyPnL: number;
  openDrawdown: number;
  maxDrawdown: number;
  riskOfRuin: number;
}

export interface Alert {
  id: string;
  type: 'price' | 'volume' | 'whale' | 'economic' | 'risk';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  data?: Record<string, unknown>;
  read: boolean;
  createdAt: number;
}

export interface Drawing {
  id: string;
  type: 'trendline' | 'horizontal' | 'vertical' | 'fibonacci' | 'rectangle' | 'text';
  symbol: string;
  timeframe: string;
  points: Array<{ x: number; y: number }>;
  color: string;
  lineWidth: number;
  style: 'solid' | 'dashed' | 'dotted';
  opacity: number;
  label?: string;
  createdAt: number;
}

export interface Indicator {
  id: string;
  name: string;
  type: string;
  parameters: Record<string, number | string | boolean | undefined>;
  enabled: boolean;
  color: string;
}

export interface ChartSettings {
  symbol: string;
  timeframe: string;
  indicators: Indicator[];
  drawings: Drawing[];
  showVolume: boolean;
  showGrid: boolean;
  candleStyle: 'candle' | 'bar' | 'line' | 'area';
}

// Market slice
interface MarketState {
  prices: Record<string, PriceData>;
  selectedSymbol: string;
  connectionStatus: ConnectionStatus;
  lastUpdate: number;
  setPrice: (symbol: string, data: PriceData) => void;
  setSelectedSymbol: (symbol: string) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  removePrice: (symbol: string) => void;
}

const createMarketSlice = (set: any) => ({
  prices: {},
  selectedSymbol: 'BTC',
  connectionStatus: 'disconnected' as ConnectionStatus,
  lastUpdate: 0,
  setPrice: (symbol: string, data: PriceData) =>
    set((state: MarketState) => {
      state.prices[symbol] = data;
      state.lastUpdate = Date.now();
    }),
  setSelectedSymbol: (symbol: string) =>
    set((state: MarketState) => {
      state.selectedSymbol = symbol;
    }),
  setConnectionStatus: (status: ConnectionStatus) =>
    set((state: MarketState) => {
      state.connectionStatus = status;
    }),
  removePrice: (symbol: string) =>
    set((state: MarketState) => {
      delete state.prices[symbol];
    }),
});

// Orders slice
interface OrdersState {
  orders: Order[];
  trades: Trade[];
  activeOrders: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  cancelOrder: (id: string) => void;
  addTrade: (trade: Trade) => void;
  clearOrders: () => void;
}

const createOrdersSlice = (set: any) => ({
  orders: [],
  trades: [],
  get activeOrders() {
    return this.orders.filter((o: Order) => o.status === 'pending');
  },
  addOrder: (order: Order) =>
    set((state: OrdersState) => {
      state.orders.push(order);
    }),
  updateOrder: (id: string, updates: Partial<Order>) =>
    set((state: OrdersState) => {
      const index = state.orders.findIndex((o: Order) => o.id === id);
      if (index !== -1) {
        state.orders[index] = { ...state.orders[index], ...updates, updatedAt: Date.now() };
      }
    }),
  cancelOrder: (id: string) =>
    set((state: OrdersState) => {
      const order = state.orders.find((o: Order) => o.id === id);
      if (order && order.status === 'pending') {
        order.status = 'cancelled';
        order.updatedAt = Date.now();
      }
    }),
  addTrade: (trade: Trade) =>
    set((state: OrdersState) => {
      state.trades.push(trade);
    }),
  clearOrders: () =>
    set((state: OrdersState) => {
      state.orders = [];
      state.trades = [];
    }),
});

// Positions slice
interface PositionsState {
  positions: Position[];
  addPosition: (position: Position) => void;
  updatePosition: (id: string, updates: Partial<Position>) => void;
  closePosition: (id: string) => void;
  getPositionBySymbol: (symbol: string) => Position | undefined;
  clearPositions: () => void;
}

const createPositionsSlice = (set: any, get: any) => ({
  positions: [],
  addPosition: (position: Position) =>
    set((state: PositionsState) => {
      state.positions.push(position);
    }),
  updatePosition: (id: string, updates: Partial<Position>) =>
    set((state: PositionsState) => {
      const index = state.positions.findIndex((p: Position) => p.id === id);
      if (index !== -1) {
        state.positions[index] = { ...state.positions[index], ...updates };
      }
    }),
  closePosition: (id: string) =>
    set((state: PositionsState) => {
      state.positions = state.positions.filter((p: Position) => p.id !== id);
    }),
  getPositionBySymbol: (symbol: string) => {
    return get().positions.find((p: Position) => p.symbol === symbol);
  },
  clearPositions: () =>
    set((state: PositionsState) => {
      state.positions = [];
    }),
});

// Risk slice
interface RiskState {
  metrics: RiskMetrics;
  dailyLossLimit: number;
  maxDrawdownLimit: number;
  riskPerTrade: number;
  maxPositions: number;
  updateMetrics: (metrics: Partial<RiskMetrics>) => void;
  setDailyLossLimit: (limit: number) => void;
  setMaxDrawdownLimit: (limit: number) => void;
  setRiskPerTrade: (risk: number) => void;
  setMaxPositions: (max: number) => void;
}

const createRiskSlice = (set: any) => ({
  metrics: {
    totalEquity: 100000,
    availableBalance: 100000,
    usedMargin: 0,
    marginLevel: 0,
    unrealizedPnL: 0,
    dailyPnL: 0,
    openDrawdown: 0,
    maxDrawdown: 0,
    riskOfRuin: 0,
  },
  dailyLossLimit: 5000,
  maxDrawdownLimit: 0.2,
  riskPerTrade: 0.02,
  maxPositions: 5,
  updateMetrics: (metrics: Partial<RiskMetrics>) =>
    set((state: RiskState) => {
      state.metrics = { ...state.metrics, ...metrics };
    }),
  setDailyLossLimit: (limit: number) =>
    set((state: RiskState) => {
      state.dailyLossLimit = limit;
    }),
  setMaxDrawdownLimit: (limit: number) =>
    set((state: RiskState) => {
      state.maxDrawdownLimit = limit;
    }),
  setRiskPerTrade: (risk: number) =>
    set((state: RiskState) => {
      state.riskPerTrade = risk;
    }),
  setMaxPositions: (max: number) =>
    set((state: RiskState) => {
      state.maxPositions = max;
    }),
});

// Alerts slice
interface AlertsState {
  alerts: Alert[];
  unreadCount: number;
  addAlert: (alert: Omit<Alert, 'id' | 'read' | 'createdAt'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeAlert: (id: string) => void;
  clearAlerts: () => void;
}

const createAlertsSlice = (set: any, get: any) => ({
  alerts: [],
  get unreadCount() {
    return get().alerts.filter((a: Alert) => !a.read).length;
  },
  addAlert: (alert: Omit<Alert, 'id' | 'read' | 'createdAt'>) =>
    set((state: AlertsState) => {
      state.alerts.unshift({
        ...alert,
        id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        read: false,
        createdAt: Date.now(),
      });
    }),
  markAsRead: (id: string) =>
    set((state: AlertsState) => {
      const alert = state.alerts.find((a: Alert) => a.id === id);
      if (alert) {
        alert.read = true;
      }
    }),
  markAllAsRead: () =>
    set((state: AlertsState) => {
      state.alerts.forEach((a: Alert) => {
        a.read = true;
      });
    }),
  removeAlert: (id: string) =>
    set((state: AlertsState) => {
      state.alerts = state.alerts.filter((a: Alert) => a.id !== id);
    }),
  clearAlerts: () =>
    set((state: AlertsState) => {
      state.alerts = [];
    }),
});

// Chart slice
interface ChartState {
  settings: ChartSettings;
  updateChartSettings: (updates: Partial<ChartSettings>) => void;
  addIndicator: (indicator: Indicator) => void;
  removeIndicator: (id: string) => void;
  updateIndicator: (id: string, updates: Partial<Indicator>) => void;
  addDrawing: (drawing: Drawing) => void;
  removeDrawing: (id: string) => void;
  updateDrawing: (id: string, updates: Partial<Drawing>) => void;
  clearDrawings: () => void;
}

const createChartSlice = (set: any) => ({
  settings: {
    symbol: 'BTC',
    timeframe: '1d',
    indicators: [],
    drawings: [],
    showVolume: true,
    showGrid: true,
    candleStyle: 'candle' as const,
  },
  updateChartSettings: (updates: Partial<ChartSettings>) =>
    set((state: ChartState) => {
      state.settings = { ...state.settings, ...updates };
    }),
  addIndicator: (indicator: Indicator) =>
    set((state: ChartState) => {
      state.settings.indicators.push(indicator);
    }),
  removeIndicator: (id: string) =>
    set((state: ChartState) => {
      state.settings.indicators = state.settings.indicators.filter((i: Indicator) => i.id !== id);
    }),
  updateIndicator: (id: string, updates: Partial<Indicator>) =>
    set((state: ChartState) => {
      const index = state.settings.indicators.findIndex((i: Indicator) => i.id === id);
      if (index !== -1) {
        state.settings.indicators[index] = { ...state.settings.indicators[index], ...updates };
      }
    }),
  addDrawing: (drawing: Drawing) =>
    set((state: ChartState) => {
      state.settings.drawings.push(drawing);
    }),
  removeDrawing: (id: string) =>
    set((state: ChartState) => {
      state.settings.drawings = state.settings.drawings.filter((d: Drawing) => d.id !== id);
    }),
  updateDrawing: (id: string, updates: Partial<Drawing>) =>
    set((state: ChartState) => {
      const index = state.settings.drawings.findIndex((d: Drawing) => d.id === id);
      if (index !== -1) {
        state.settings.drawings[index] = { ...state.settings.drawings[index], ...updates };
      }
    }),
  clearDrawings: () =>
    set((state: ChartState) => {
      state.settings.drawings = [];
    }),
});

// UI slice
interface UIState {
  sidebarOpen: boolean;
  activeTab: string;
  theme: 'dark' | 'light';
  loading: boolean;
  error: string | null;
  setSidebarOpen: (open: boolean) => void;
  setActiveTab: (tab: string) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const createUISlice = (set: any) => ({
  sidebarOpen: true,
  activeTab: 'dashboard',
  theme: 'dark' as const,
  loading: false,
  error: null,
  setSidebarOpen: (open: boolean) =>
    set((state: UIState) => {
      state.sidebarOpen = open;
    }),
  setActiveTab: (tab: string) =>
    set((state: UIState) => {
      state.activeTab = tab;
    }),
  setTheme: (theme: 'dark' | 'light') =>
    set((state: UIState) => {
      state.theme = theme;
    }),
  setLoading: (loading: boolean) =>
    set((state: UIState) => {
      state.loading = loading;
    }),
  setError: (error: string | null) =>
    set((state: UIState) => {
      state.error = error;
    }),
});

// Combined store type
type StoreState = MarketState & OrdersState & PositionsState & RiskState & AlertsState & ChartState & UIState;

// Create the store
export const useStore = create<StoreState>()(
  immer((set, get) => ({
    ...createMarketSlice(set),
    ...createOrdersSlice(set),
    ...createPositionsSlice(set, get),
    ...createRiskSlice(set),
    ...createAlertsSlice(set, get),
    ...createChartSlice(set),
    ...createUISlice(set),
  }))
);

// Selectors for common use cases
export const selectPrice = (symbol: string) => (state: StoreState) => state.prices[symbol];
export const selectSelectedSymbol = (state: StoreState) => state.selectedSymbol;
export const selectConnectionStatus = (state: StoreState) => state.connectionStatus;
export const selectActiveOrders = (state: StoreState) => state.orders.filter((o: Order) => o.status === 'pending');
export const selectPositions = (state: StoreState) => state.positions;
export const selectRiskMetrics = (state: StoreState) => state.metrics;
export const selectUnreadAlerts = (state: StoreState) => state.alerts.filter((a: Alert) => !a.read);
export const selectChartSettings = (state: StoreState) => state.settings;
export const selectActiveTab = (state: StoreState) => state.activeTab;
export const selectLoading = (state: StoreState) => state.loading;
export const selectError = (state: StoreState) => state.error;

// API utilities for real crypto data integrations

// ============================================================================
// CoinGecko API
// ============================================================================

const COINGECKO_BASE_URL = "https://api.coingecko.com/api/v3";

export interface CoinGeckoPriceData {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
  circulating_supply: number;
  ath: number;
  ath_change_percentage: number;
  atl: number;
  atl_change_percentage: number;
}

export interface CoinGeckoMarketData {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_24h: number;
  circulating_supply: number;
  ath: number;
  atl: number;
}

/**
 * Fetch current price data for a specific cryptocurrency
 */
export async function fetchCoinGeckoPrice(coinId: string): Promise<CoinGeckoPriceData | null> {
  try {
    const response = await fetch(
      `${COINGECKO_BASE_URL}/coins/${coinId}?localization=false&tickers=false&community_data=false&developer_data=false`
    );
    
    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }

    const data = await response.json();
    return {
      id: data.id,
      symbol: data.symbol,
      name: data.name,
      current_price: data.market_data.current_price.usd,
      price_change_percentage_24h: data.market_data.price_change_percentage_24h,
      market_cap: data.market_data.market_cap.usd,
      total_volume: data.market_data.total_volume.usd,
      circulating_supply: data.market_data.circulating_supply,
      ath: data.market_data.ath.usd,
      ath_change_percentage: data.market_data.ath_change_percentage.usd,
      atl: data.market_data.atl.usd,
      atl_change_percentage: data.market_data.atl_change_percentage.usd,
    };
  } catch (error) {
    console.error("Error fetching CoinGecko price:", error);
    return null;
  }
}

/**
 * Fetch market data for multiple cryptocurrencies
 */
export async function fetchCoinGeckoMarketData(
  coins: string[] = ["bitcoin", "ethereum", "solana", "binancecoin", "ripple", "cardano", "dogecoin", "avalanche-2", "polkadot", "matic-network"]
): Promise<CoinGeckoMarketData[]> {
  try {
    const response = await fetch(
      `${COINGECKO_BASE_URL}/coins/markets?vs_currency=usd&ids=${coins.join(",")}&order=market_cap_desc&per_page=10&page=1&sparkline=false&price_change_percentage=24h`
    );
    
    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching CoinGecko market data:", error);
    return [];
  }
}

/**
 * Fetch top gainers and losers
 */
export async function fetchCoinGeckoTopMovers(limit: number = 10): Promise<{
  gainers: CoinGeckoMarketData[];
  losers: CoinGeckoMarketData[];
}> {
  try {
    const response = await fetch(
      `${COINGECKO_BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h`
    );
    
    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }

    const data = await response.json();
    
    const sorted = [...data].sort((a, b) => 
      (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0)
    );
    
    return {
      gainers: sorted.slice(0, limit),
      losers: sorted.slice(-limit).reverse(),
    };
  } catch (error) {
    console.error("Error fetching CoinGecko top movers:", error);
    return { gainers: [], losers: [] };
  }
}

// ============================================================================
// WebSocket Price Streaming
// ============================================================================

export interface PriceUpdate {
  symbol: string;
  price: number;
  priceChange: number;
  priceChangePercent: number;
  volume: number;
  timestamp: number;
}

export class PriceWebSocket {
  private ws: WebSocket | null = null;
  private subscribers: Map<string, Set<(update: PriceUpdate) => void>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor(private url: string = "wss://stream.binance.com:9443/ws") {}

  connect(): void {
    try {
      this.ws = new WebSocket(this.url);
      
      this.ws.onopen = () => {
        console.log("WebSocket connected");
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (error) {
          console.error("Error parsing WebSocket message:", error);
        }
      };

      this.ws.onerror = (error) => {
        console.error("WebSocket error:", error);
      };

      this.ws.onclose = () => {
        console.log("WebSocket disconnected");
        this.attemptReconnect();
      };
    } catch (error) {
      console.error("Error creating WebSocket connection:", error);
    }
  }

  private handleMessage(data: any): void {
    if (data.e === "24hrTicker") {
      const update: PriceUpdate = {
        symbol: data.s.replace("USDT", ""),
        price: parseFloat(data.c),
        priceChange: parseFloat(data.p),
        priceChangePercent: parseFloat(data.P),
        volume: parseFloat(data.v),
        timestamp: data.E,
      };

      const subscribers = this.subscribers.get(update.symbol);
      if (subscribers) {
        subscribers.forEach((callback) => callback(update));
      }
    }
  }

  subscribe(symbol: string, callback: (update: PriceUpdate) => void): () => void {
    if (!this.subscribers.has(symbol)) {
      this.subscribers.set(symbol, new Set());
      
      // Subscribe to the symbol on Binance
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({
          method: "SUBSCRIBE",
          params: [`${symbol.toLowerCase()}usdt@ticker`],
          id: Date.now(),
        }));
      }
    }

    this.subscribers.get(symbol)!.add(callback);

    // Return unsubscribe function
    return () => {
      const subscribers = this.subscribers.get(symbol);
      if (subscribers) {
        subscribers.delete(callback);
        
        if (subscribers.size === 0) {
          this.subscribers.delete(symbol);
          
          // Unsubscribe from the symbol
          if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({
              method: "UNSUBSCRIBE",
              params: [`${symbol.toLowerCase()}usdt@ticker`],
              id: Date.now(),
            }));
          }
        }
      }
    };
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
      
      setTimeout(() => {
        this.connect();
      }, delay);
    } else {
      console.error("Max reconnection attempts reached");
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.subscribers.clear();
  }
}

// ============================================================================
// Order Execution API
// ============================================================================

export interface OrderRequest {
  symbol: string;
  side: "buy" | "sell";
  type: "market" | "limit" | "stop" | "stop_limit";
  quantity: number;
  price?: number;
  stopPrice?: number;
  timeInForce?: "GTC" | "IOC" | "FOK";
}

export interface OrderResponse {
  orderId: string;
  symbol: string;
  side: "buy" | "sell";
  type: string;
  quantity: number;
  price: number;
  status: "pending" | "filled" | "partial" | "cancelled" | "rejected";
  filledQuantity: number;
  averagePrice: number;
  fees: number;
  timestamp: number;
}

export class OrderExecutionAPI {
  private apiKey: string;
  private apiSecret: string;
  private baseUrl: string;

  constructor(apiKey: string, apiSecret: string, baseUrl: string = "https://api.binance.com") {
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;
    this.baseUrl = baseUrl;
  }

  /**
   * Place a new order
   */
  async placeOrder(order: OrderRequest): Promise<OrderResponse> {
    // In a real implementation, this would make an authenticated API call
    // For now, we'll simulate the response
    
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          orderId: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          symbol: order.symbol,
          side: order.side,
          type: order.type,
          quantity: order.quantity,
          price: order.price || 0,
          status: "filled",
          filledQuantity: order.quantity,
          averagePrice: order.price || 50000,
          fees: order.quantity * 0.001,
          timestamp: Date.now(),
        });
      }, 100);
    });
  }

  /**
   * Cancel an existing order
   */
  async cancelOrder(orderId: string): Promise<boolean> {
    // In a real implementation, this would make an authenticated API call
    return new Promise((resolve) => {
      setTimeout(() => resolve(true), 100);
    });
  }

  /**
   * Get order status
   */
  async getOrderStatus(orderId: string): Promise<OrderResponse | null> {
    // In a real implementation, this would make an authenticated API call
    return null;
  }

  /**
   * Get open orders
   */
  async getOpenOrders(symbol?: string): Promise<OrderResponse[]> {
    // In a real implementation, this would make an authenticated API call
    return [];
  }
}

// ============================================================================
// Fear & Greed Index API
// ============================================================================

export interface FearGreedData {
  value: number;
  valueClassification: string;
  timestamp: string;
}

export async function fetchFearGreedIndex(): Promise<FearGreedData | null> {
  try {
    const response = await fetch("https://api.alternative.me/fng/");
    
    if (!response.ok) {
      throw new Error(`Fear & Greed API error: ${response.status}`);
    }

    const data = await response.json();
    return data.data[0];
  } catch (error) {
    console.error("Error fetching Fear & Greed Index:", error);
    return null;
  }
}

// ============================================================================
// Whale Alert API
// ============================================================================

export interface WhaleAlert {
  id: string;
  transactionType: string;
  hash: string;
  from: { address: string; address_type: string };
  to: { address: string; address_type: string };
  blockchain: string;
  symbol: string;
  transactionAmount: number;
  transactionAmountUsd: number;
  timestamp: string;
}

export async function fetchWhaleAlerts(
  minValue: number = 500000,
  limit: number = 10
): Promise<WhaleAlert[]> {
  try {
    const response = await fetch(
      `https://api.whale-alert.io/v1/transactions?api_key=demo&min_value=${minValue}&limit=${limit}`
    );
    
    if (!response.ok) {
      throw new Error(`Whale Alert API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching Whale Alerts:", error);
    return [];
  }
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Format currency value
 */
export function formatCurrency(value: number): string {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
  return `$${value.toFixed(2)}`;
}

/**
 * Format price
 */
export function formatPrice(price: number): string {
  if (price >= 1) return `$${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `$${price.toFixed(6)}`;
}

/**
 * Format percentage
 */
export function formatPercentage(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

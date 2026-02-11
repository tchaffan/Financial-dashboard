import { portfolioConnections, portfolioPositions } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import {
  PortfolioConnection,
  PortfolioPosition,
  BrokerPosition,
  WalletBalance,
  CRYPTO_WALLET_PROVIDERS,
  BROKER_API_PROVIDERS,
  Network,
} from "./portfolio-types";
import { fetchCoinGeckoPrice } from "../api/crypto-api";

// Lazy import database to avoid build-time initialization
const getDb = async () => {
  const { db } = await import("@/db");
  return db;
};

// ============================================================================
// Portfolio Service
// ============================================================================

export class PortfolioService {
  /**
   * Add a new portfolio connection
   */
  static async addConnection(
    userId: string,
    connectionType: "crypto_wallet" | "broker_api",
    provider: string,
    name: string,
    credentials: Record<string, string>,
    network?: Network
  ): Promise<PortfolioConnection> {
    const db = await getDb();
    const [connection] = await db
      .insert(portfolioConnections)
      .values({
        userId,
        connectionType,
        provider,
        name,
        credentials: JSON.stringify(credentials),
        network,
        isEnabled: true,
      })
      .returning();

    return {
      ...connection,
      credentials: JSON.parse(connection.credentials) as Record<string, string>,
    } as PortfolioConnection;
  }

  /**
   * Get all connections for a user
   */
  static async getConnections(userId: string): Promise<PortfolioConnection[]> {
    const db = await getDb();
    const connections = await db
      .select()
      .from(portfolioConnections)
      .where(eq(portfolioConnections.userId, userId));

    return connections.map((conn) => ({
      ...conn,
      credentials: JSON.parse(conn.credentials) as Record<string, string>,
    })) as PortfolioConnection[];
  }

  /**
   * Sync portfolio data from a connection
   */
  static async syncConnection(connectionId: number): Promise<PortfolioPosition[]> {
    const db = await getDb();
    const [connection] = await db
      .select()
      .from(portfolioConnections)
      .where(eq(portfolioConnections.id, connectionId));

    if (!connection) {
      throw new Error("Connection not found");
    }

    const credentials = JSON.parse(connection.credentials);
    let positions: PortfolioPosition[] = [];

    if (connection.connectionType === "crypto_wallet") {
      positions = await this.syncCryptoWallet(connection, credentials);
    } else if (connection.connectionType === "broker_api") {
      positions = await this.syncBrokerApi(connection, credentials);
    }

    // Update last synced time
    await db
      .update(portfolioConnections)
      .set({ lastSyncedAt: new Date() })
      .where(eq(portfolioConnections.id, connectionId));

    return positions;
  }

  /**
   * Sync crypto wallet data
   */
  private static async syncCryptoWallet(
    connection: any,
    credentials: Record<string, string>
  ): Promise<PortfolioPosition[]> {
    const { address, network } = credentials;
    const provider = CRYPTO_WALLET_PROVIDERS[connection.provider];

    if (!provider) {
      throw new Error(`Unknown provider: ${connection.provider}`);
    }

    try {
      const balance = await provider.fetchBalance(address, network as Network);
      const positions: PortfolioPosition[] = [];

      // Add native token position
      if (balance.balance > 0) {
        const priceData = await this.getTokenPrice(network as Network);
        positions.push({
          id: 0,
          userId: connection.userId,
          connectionId: connection.id,
          symbol: this.getNativeTokenSymbol(network as Network),
          assetType: "crypto",
          quantity: balance.balance,
          averagePrice: 0, // Wallets don't track average price
          currentPrice: priceData,
          currentValue: balance.balance * priceData,
          profitLoss: 0,
          profitLossPercent: 0,
          currency: "USD",
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      // Add token positions
      for (const token of balance.tokens) {
        if (token.balance > 0) {
          positions.push({
            id: 0,
            userId: connection.userId,
            connectionId: connection.id,
            symbol: token.symbol,
            assetType: "crypto",
            quantity: token.balance,
            averagePrice: 0,
            currentPrice: token.price,
            currentValue: token.balanceUsd,
            profitLoss: 0,
            profitLossPercent: 0,
            currency: "USD",
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        }
      }

      // Save positions to database
      const db = await getDb();
      for (const position of positions) {
        await db.insert(portfolioPositions).values({
          userId: position.userId,
          connectionId: position.connectionId,
          symbol: position.symbol,
          assetType: position.assetType,
          quantity: position.quantity,
          averagePrice: position.averagePrice,
          currentPrice: position.currentPrice,
          currentValue: position.currentValue,
          profitLoss: position.profitLoss,
          profitLossPercent: position.profitLossPercent,
          currency: position.currency,
          lastSyncedAt: new Date(),
        });
      }

      return positions;
    } catch (error) {
      console.error("Error syncing crypto wallet:", error);
      throw error;
    }
  }

  /**
   * Sync broker API data
   */
  private static async syncBrokerApi(
    connection: any,
    credentials: Record<string, string>
  ): Promise<PortfolioPosition[]> {
    const provider = BROKER_API_PROVIDERS[connection.provider];

    if (!provider) {
      throw new Error(`Unknown provider: ${connection.provider}`);
    }

    try {
      const brokerPositions = await provider.fetchPositions();
      const positions: PortfolioPosition[] = [];

      for (const brokerPos of brokerPositions) {
        positions.push({
          id: 0,
          userId: connection.userId,
          connectionId: connection.id,
          symbol: brokerPos.symbol,
          assetType: this.determineAssetType(brokerPos.symbol),
          quantity: brokerPos.quantity,
          averagePrice: brokerPos.averagePrice,
          currentPrice: brokerPos.currentPrice,
          currentValue: brokerPos.currentValue,
          profitLoss: brokerPos.profitLoss,
          profitLossPercent: brokerPos.profitLossPercent,
          currency: brokerPos.currency,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      // Save positions to database
      const db = await getDb();
      for (const position of positions) {
        await db.insert(portfolioPositions).values({
          userId: position.userId,
          connectionId: position.connectionId,
          symbol: position.symbol,
          assetType: position.assetType,
          quantity: position.quantity,
          averagePrice: position.averagePrice,
          currentPrice: position.currentPrice,
          currentValue: position.currentValue,
          profitLoss: position.profitLoss,
          profitLossPercent: position.profitLossPercent,
          currency: position.currency,
          lastSyncedAt: new Date(),
        });
      }

      return positions;
    } catch (error) {
      console.error("Error syncing broker API:", error);
      throw error;
    }
  }

  /**
   * Get all positions for a user
   */
  static async getPositions(userId: string): Promise<PortfolioPosition[]> {
    const db = await getDb();
    const positions = await db
      .select()
      .from(portfolioPositions)
      .where(eq(portfolioPositions.userId, userId));

    return positions as PortfolioPosition[];
  }

  /**
   * Get aggregated portfolio summary
   */
  static async getPortfolioSummary(userId: string) {
    const positions = await this.getPositions(userId);

    const totalValue = positions.reduce((sum, pos) => sum + (pos.currentValue || 0), 0);
    const totalProfitLoss = positions.reduce((sum, pos) => sum + (pos.profitLoss || 0), 0);

    const byAssetType = positions.reduce((acc, pos) => {
      if (!acc[pos.assetType]) {
        acc[pos.assetType] = { count: 0, value: 0, profitLoss: 0 };
      }
      acc[pos.assetType].count++;
      acc[pos.assetType].value += pos.currentValue || 0;
      acc[pos.assetType].profitLoss += pos.profitLoss || 0;
      return acc;
    }, {} as Record<string, { count: number; value: number; profitLoss: number }>);

    const topPerformers = [...positions]
      .sort((a, b) => (b.profitLossPercent || 0) - (a.profitLossPercent || 0))
      .slice(0, 5);

    const worstPerformers = [...positions]
      .sort((a, b) => (a.profitLossPercent || 0) - (b.profitLossPercent || 0))
      .slice(0, 5);

    return {
      totalValue,
      totalProfitLoss,
      totalProfitLossPercent: totalValue > 0 ? (totalProfitLoss / totalValue) * 100 : 0,
      positionCount: positions.length,
      byAssetType,
      topPerformers,
      worstPerformers,
    };
  }

  /**
   * Delete a connection
   */
  static async deleteConnection(connectionId: number): Promise<void> {
    const db = await getDb();
    await db
      .delete(portfolioConnections)
      .where(eq(portfolioConnections.id, connectionId));
  }

  /**
   * Update connection
   */
  static async updateConnection(
    connectionId: number,
    updates: Partial<{
      name: string;
      credentials: Record<string, string>;
      isEnabled: boolean;
    }>
  ): Promise<void> {
    const db = await getDb();
    const updateData: any = { ...updates };
    if (updates.credentials) {
      updateData.credentials = JSON.stringify(updates.credentials);
    }

    await db
      .update(portfolioConnections)
      .set(updateData)
      .where(eq(portfolioConnections.id, connectionId));
  }

  // ============================================================================
  // Helper Methods
  // ============================================================================

  private static async getTokenPrice(network: Network): Promise<number> {
    const symbolMap: Record<Network, string> = {
      ethereum: "ethereum",
      bitcoin: "bitcoin",
      solana: "solana",
      polygon: "matic-network",
      arbitrum: "ethereum",
      optimism: "ethereum",
      bsc: "binancecoin",
      avalanche: "avalanche-2",
    };

    const coinId = symbolMap[network] || "ethereum";
    const priceData = await fetchCoinGeckoPrice(coinId);
    return priceData?.current_price || 0;
  }

  private static getNativeTokenSymbol(network: Network): string {
    const symbolMap: Record<Network, string> = {
      ethereum: "ETH",
      bitcoin: "BTC",
      solana: "SOL",
      polygon: "MATIC",
      arbitrum: "ETH",
      optimism: "ETH",
      bsc: "BNB",
      avalanche: "AVAX",
    };

    return symbolMap[network] || "ETH";
  }

  private static determineAssetType(symbol: string): "crypto" | "stock" | "etf" {
    // Simple heuristic - in production, this would use a more sophisticated approach
    const cryptoSymbols = ["BTC", "ETH", "SOL", "ADA", "DOT", "MATIC", "AVAX", "LINK", "UNI", "AAVE"];
    if (cryptoSymbols.includes(symbol.toUpperCase())) {
      return "crypto";
    }
    return "stock";
  }
}

// ============================================================================
// Trading212 API Implementation
// ============================================================================

export class Trading212API {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.baseUrl = "https://www.trading212.com/api/v0";
  }

  async authenticate(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/equity/account/info`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });
      return response.ok;
    } catch (error) {
      console.error("Trading212 authentication error:", error);
      return false;
    }
  }

  async fetchPositions(): Promise<BrokerPosition[]> {
    try {
      const response = await fetch(`${this.baseUrl}/equity/portfolio`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Trading212 API error: ${response.status}`);
      }

      const data = await response.json();
      return data.positions?.map((pos: any) => ({
        symbol: pos.ticker,
        quantity: pos.quantity,
        averagePrice: pos.averageOpenPrice,
        currentPrice: pos.currentPrice,
        currentValue: pos.currentValue,
        profitLoss: pos.result,
        profitLossPercent: pos.resultPct,
        currency: pos.currencyCode,
      })) || [];
    } catch (error) {
      console.error("Error fetching Trading212 positions:", error);
      return [];
    }
  }

  async fetchAccountSummary(): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/equity/account/info`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Trading212 API error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching Trading212 account summary:", error);
      return null;
    }
  }
}

// ============================================================================
// Binance API Implementation
// ============================================================================

export class BinanceAPI {
  private apiKey: string;
  private apiSecret: string;
  private baseUrl: string;

  constructor(apiKey: string, apiSecret: string) {
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;
    this.baseUrl = "https://api.binance.com";
  }

  async authenticate(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v3/account`, {
        headers: {
          "X-MBX-APIKEY": this.apiKey,
        },
      });
      return response.ok;
    } catch (error) {
      console.error("Binance authentication error:", error);
      return false;
    }
  }

  async fetchPositions(): Promise<BrokerPosition[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v3/account`, {
        headers: {
          "X-MBX-APIKEY": this.apiKey,
        },
      });

      if (!response.ok) {
        throw new Error(`Binance API error: ${response.status}`);
      }

      const data = await response.json();
      return data.balances
        .filter((bal: any) => parseFloat(bal.free) > 0 || parseFloat(bal.locked) > 0)
        .map((bal: any) => ({
          symbol: bal.asset,
          quantity: parseFloat(bal.free) + parseFloat(bal.locked),
          averagePrice: 0,
          currentPrice: 0,
          currentValue: 0,
          profitLoss: 0,
          profitLossPercent: 0,
          currency: "USD",
        }));
    } catch (error) {
      console.error("Error fetching Binance positions:", error);
      return [];
    }
  }
}

// ============================================================================
// Coinbase API Implementation
// ============================================================================

export class CoinbaseAPI {
  private apiKey: string;
  private apiSecret: string;
  private baseUrl: string;

  constructor(apiKey: string, apiSecret: string) {
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;
    this.baseUrl = "https://api.coinbase.com";
  }

  async authenticate(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/v2/user`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });
      return response.ok;
    } catch (error) {
      console.error("Coinbase authentication error:", error);
      return false;
    }
  }

  async fetchPositions(): Promise<BrokerPosition[]> {
    try {
      const response = await fetch(`${this.baseUrl}/v2/accounts`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Coinbase API error: ${response.status}`);
      }

      const data = await response.json();
      return data.data
        .filter((acc: any) => parseFloat(acc.balance.amount) > 0)
        .map((acc: any) => ({
          symbol: acc.currency,
          quantity: parseFloat(acc.balance.amount),
          averagePrice: 0,
          currentPrice: parseFloat(acc.native_balance.amount) / parseFloat(acc.balance.amount),
          currentValue: parseFloat(acc.native_balance.amount),
          profitLoss: 0,
          profitLossPercent: 0,
          currency: acc.native_balance.currency,
        }));
    } catch (error) {
      console.error("Error fetching Coinbase positions:", error);
      return [];
    }
  }
}

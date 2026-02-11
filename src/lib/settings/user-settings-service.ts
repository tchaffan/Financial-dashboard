import { userSettings, chartIndicators, chartDrawings } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// Lazy import database to avoid build-time initialization
const getDb = async () => {
  const { db } = await import("@/db");
  return db;
};

// ============================================================================
// User Settings Service
// ============================================================================

export class UserSettingsService {
  /**
   * Get a user setting by key
   */
  static async getSetting(userId: string, key: string): Promise<any | null> {
    const db = await getDb();
    const [setting] = await db
      .select()
      .from(userSettings)
      .where(and(eq(userSettings.userId, userId), eq(userSettings.key, key)))
      .limit(1);

    if (!setting) return null;
    return JSON.parse(setting.value);
  }

  /**
   * Set a user setting
   */
  static async setSetting(userId: string, key: string, value: any): Promise<void> {
    const db = await getDb();
    const existing = await this.getSetting(userId, key);

    if (existing) {
      await db
        .update(userSettings)
        .set({ value: JSON.stringify(value), updatedAt: new Date() })
        .where(and(eq(userSettings.userId, userId), eq(userSettings.key, key)));
    } else {
      await db.insert(userSettings).values({
        userId,
        key,
        value: JSON.stringify(value),
      });
    }
  }

  /**
   * Get all user settings
   */
  static async getAllSettings(userId: string): Promise<Record<string, any>> {
    const db = await getDb();
    const settings = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId));

    return settings.reduce((acc, setting) => {
      acc[setting.key] = JSON.parse(setting.value);
      return acc;
    }, {} as Record<string, any>);
  }

  /**
   * Delete a user setting
   */
  static async deleteSetting(userId: string, key: string): Promise<void> {
    const db = await getDb();
    await db
      .delete(userSettings)
      .where(and(eq(userSettings.userId, userId), eq(userSettings.key, key)));
  }
}

// ============================================================================
// Chart Indicators Service
// ============================================================================

export interface ChartIndicator {
  id?: number;
  userId: string;
  symbol: string;
  indicatorType: string;
  parameters: Record<string, any>;
  timeframe: string;
  isEnabled: boolean;
  color?: string;
}

export class ChartIndicatorsService {
  /**
   * Get all indicators for a user and symbol
   */
  static async getIndicators(userId: string, symbol: string): Promise<ChartIndicator[]> {
    const db = await getDb();
    const indicators = await db
      .select()
      .from(chartIndicators)
      .where(and(eq(chartIndicators.userId, userId), eq(chartIndicators.symbol, symbol)));

    return indicators.map((ind) => ({
      id: ind.id,
      userId: ind.userId,
      symbol: ind.symbol,
      indicatorType: ind.indicatorType,
      parameters: JSON.parse(ind.parameters),
      timeframe: ind.timeframe,
      isEnabled: ind.isEnabled,
      color: ind.color || undefined,
    }));
  }

  /**
   * Get all indicators for a user across all symbols
   */
  static async getAllIndicators(userId: string): Promise<ChartIndicator[]> {
    const db = await getDb();
    const indicators = await db
      .select()
      .from(chartIndicators)
      .where(eq(chartIndicators.userId, userId));

    return indicators.map((ind) => ({
      id: ind.id,
      userId: ind.userId,
      symbol: ind.symbol,
      indicatorType: ind.indicatorType,
      parameters: JSON.parse(ind.parameters),
      timeframe: ind.timeframe,
      isEnabled: ind.isEnabled,
      color: ind.color || undefined,
    }));
  }

  /**
   * Add or update an indicator
   */
  static async saveIndicator(indicator: ChartIndicator): Promise<number> {
    const db = await getDb();
    if (indicator.id) {
      // Update existing indicator
      await db
        .update(chartIndicators)
        .set({
          indicatorType: indicator.indicatorType,
          parameters: JSON.stringify(indicator.parameters),
          timeframe: indicator.timeframe,
          isEnabled: indicator.isEnabled,
          color: indicator.color || null,
          updatedAt: new Date(),
        })
        .where(eq(chartIndicators.id, indicator.id));
      return indicator.id;
    } else {
      // Create new indicator
      const [newIndicator] = await db
        .insert(chartIndicators)
        .values({
          userId: indicator.userId,
          symbol: indicator.symbol,
          indicatorType: indicator.indicatorType,
          parameters: JSON.stringify(indicator.parameters),
          timeframe: indicator.timeframe,
          isEnabled: indicator.isEnabled,
          color: indicator.color || null,
        })
        .returning();
      return newIndicator.id;
    }
  }

  /**
   * Delete an indicator
   */
  static async deleteIndicator(indicatorId: number): Promise<void> {
    const db = await getDb();
    await db.delete(chartIndicators).where(eq(chartIndicators.id, indicatorId));
  }

  /**
   * Toggle indicator enabled state
   */
  static async toggleIndicator(indicatorId: number, isEnabled: boolean): Promise<void> {
    const db = await getDb();
    await db
      .update(chartIndicators)
      .set({ isEnabled, updatedAt: new Date() })
      .where(eq(chartIndicators.id, indicatorId));
  }

  /**
   * Delete all indicators for a symbol
   */
  static async deleteSymbolIndicators(userId: string, symbol: string): Promise<void> {
    const db = await getDb();
    await db
      .delete(chartIndicators)
      .where(and(eq(chartIndicators.userId, userId), eq(chartIndicators.symbol, symbol)));
  }
}

// ============================================================================
// Chart Drawings Service
// ============================================================================

export interface ChartDrawing {
  id?: number;
  userId: string;
  symbol: string;
  drawingType: string;
  coordinates: Record<string, any>;
  properties: Record<string, any>;
  timeframe: string;
}

export class ChartDrawingsService {
  /**
   * Get all drawings for a user and symbol
   */
  static async getDrawings(userId: string, symbol: string): Promise<ChartDrawing[]> {
    const db = await getDb();
    const drawings = await db
      .select()
      .from(chartDrawings)
      .where(and(eq(chartDrawings.userId, userId), eq(chartDrawings.symbol, symbol)));

    return drawings.map((drawing) => ({
      id: drawing.id,
      userId: drawing.userId,
      symbol: drawing.symbol,
      drawingType: drawing.drawingType,
      coordinates: JSON.parse(drawing.coordinates),
      properties: JSON.parse(drawing.properties),
      timeframe: drawing.timeframe,
    }));
  }

  /**
   * Get all drawings for a user across all symbols
   */
  static async getAllDrawings(userId: string): Promise<ChartDrawing[]> {
    const db = await getDb();
    const drawings = await db
      .select()
      .from(chartDrawings)
      .where(eq(chartDrawings.userId, userId));

    return drawings.map((drawing) => ({
      id: drawing.id,
      userId: drawing.userId,
      symbol: drawing.symbol,
      drawingType: drawing.drawingType,
      coordinates: JSON.parse(drawing.coordinates),
      properties: JSON.parse(drawing.properties),
      timeframe: drawing.timeframe,
    }));
  }

  /**
   * Add or update a drawing
   */
  static async saveDrawing(drawing: ChartDrawing): Promise<number> {
    const db = await getDb();
    if (drawing.id) {
      // Update existing drawing
      await db
        .update(chartDrawings)
        .set({
          drawingType: drawing.drawingType,
          coordinates: JSON.stringify(drawing.coordinates),
          properties: JSON.stringify(drawing.properties),
          timeframe: drawing.timeframe,
          updatedAt: new Date(),
        })
        .where(eq(chartDrawings.id, drawing.id));
      return drawing.id;
    } else {
      // Create new drawing
      const [newDrawing] = await db
        .insert(chartDrawings)
        .values({
          userId: drawing.userId,
          symbol: drawing.symbol,
          drawingType: drawing.drawingType,
          coordinates: JSON.stringify(drawing.coordinates),
          properties: JSON.stringify(drawing.properties),
          timeframe: drawing.timeframe,
        })
        .returning();
      return newDrawing.id;
    }
  }

  /**
   * Delete a drawing
   */
  static async deleteDrawing(drawingId: number): Promise<void> {
    const db = await getDb();
    await db.delete(chartDrawings).where(eq(chartDrawings.id, drawingId));
  }

  /**
   * Delete all drawings for a symbol
   */
  static async deleteSymbolDrawings(userId: string, symbol: string): Promise<void> {
    const db = await getDb();
    await db
      .delete(chartDrawings)
      .where(and(eq(chartDrawings.userId, userId), eq(chartDrawings.symbol, symbol)));
  }

  /**
   * Batch save drawings (replace all drawings for a symbol)
   */
  static async batchSaveDrawings(userId: string, symbol: string, drawings: ChartDrawing[]): Promise<void> {
    // Delete existing drawings for this symbol
    await this.deleteSymbolDrawings(userId, symbol);

    // Insert new drawings
    const db = await getDb();
    for (const drawing of drawings) {
      await db.insert(chartDrawings).values({
        userId: drawing.userId,
        symbol: drawing.symbol,
        drawingType: drawing.drawingType,
        coordinates: JSON.stringify(drawing.coordinates),
        properties: JSON.stringify(drawing.properties),
        timeframe: drawing.timeframe,
      });
    }
  }
}

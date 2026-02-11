// Portfolio utility functions for sector allocation, exports, and fiscal reports

// Stock sector mapping (common stocks)
export const STOCK_SECTORS: Record<string, string> = {
  // Technology
  "AAPL": "Technology",
  "MSFT": "Technology",
  "GOOGL": "Technology",
  "GOOG": "Technology",
  "META": "Technology",
  "NVDA": "Technology",
  "AMD": "Technology",
  "INTC": "Technology",
  "TSM": "Technology",
  "AVGO": "Technology",
  "QCOM": "Technology",
  "MU": "Technology",
  "AMAT": "Technology",
  "LRCX": "Technology",
  "KLAC": "Technology",
  "NXPI": "Technology",
  "MRVL": "Technology",
  "ANET": "Technology",
  "PANW": "Technology",
  "CRWD": "Technology",
  "NET": "Technology",
  "SNOW": "Technology",
  "DDOG": "Technology",
  "ZS": "Technology",
  "PLTR": "Technology",
  "APP": "Technology",
  "COIN": "Technology",
  "HOOD": "Technology",
  "SOFI": "Technology",
  "UPST": "Technology",
  "LMND": "Technology",
  "ALAB": "Technology",
  "ACMR": "Technology",
  "SYM": "Technology",
  "TEM": "Technology",
  "SOUN": "Technology",
  "ZM": "Technology",
  
  // Semiconductors
  "NVTS": "Semiconductors",
  "AEHR": "Semiconductors",
  
  // Healthcare
  "LLY": "Healthcare",
  "NVO": "Healthcare",
  "UNH": "Healthcare",
  "JNJ": "Healthcare",
  "PFE": "Healthcare",
  "MRK": "Healthcare",
  "ABT": "Healthcare",
  "TMO": "Healthcare",
  "DHR": "Healthcare",
  "BMY": "Healthcare",
  "AMGN": "Healthcare",
  "VRTX": "Healthcare",
  "GILD": "Healthcare",
  "REGN": "Healthcare",
  "ISRG": "Healthcare",
  "IDXX": "Healthcare",
  "NTLA": "Healthcare",
  "CRSP": "Healthcare",
  "RXRX": "Healthcare",
  "TDOC": "Healthcare",
  "LFMD": "Healthcare",
  "RDNT": "Healthcare",
  "BULL": "Healthcare",
  
  // Consumer Discretionary
  "AMZN": "Consumer Discretionary",
  "TSLA": "Consumer Discretionary",
  "HD": "Consumer Discretionary",
  "MCD": "Consumer Discretionary",
  "NKE": "Consumer Discretionary",
  "SBUX": "Consumer Discretionary",
  "LOW": "Consumer Discretionary",
  "TGT": "Consumer Discretionary",
  "CMG": "Consumer Discretionary",
  "TXRH": "Consumer Discretionary",
  "HIMS": "Consumer Discretionary",
  "RIVN": "Consumer Discretionary",
  
  // Financial Services
  "BRK.B": "Financial Services",
  "JPM": "Financial Services",
  "V": "Financial Services",
  "MA": "Financial Services",
  "BAC": "Financial Services",
  "WFC": "Financial Services",
  "GS": "Financial Services",
  "MS": "Financial Services",
  "BLK": "Financial Services",
  "SCHW": "Financial Services",
  
  // Energy
  "XOM": "Energy",
  "CVX": "Energy",
  "COP": "Energy",
  "SLB": "Energy",
  "EOG": "Energy",
  "PSX": "Energy",
  "VLO": "Energy",
  "MPC": "Energy",
  "REPX": "Energy",
  "UEC": "Energy",
  
  // Industrials
  "CAT": "Industrials",
  "DE": "Industrials",
  "GE": "Industrials",
  "HON": "Industrials",
  "UPS": "Industrials",
  "BA": "Industrials",
  "RTX": "Industrials",
  "LMT": "Industrials",
  "GD": "Industrials",
  "NOC": "Industrials",
  "VRT": "Industrials",
  
  // Materials
  "MP": "Materials",
  "LIN": "Materials",
  "APD": "Materials",
  "SHW": "Materials",
  "FCX": "Materials",
  "NEM": "Materials",
  "NUE": "Materials",
  "DOW": "Materials",
  
  // Real Estate
  "AMT": "Real Estate",
  "PLD": "Real Estate",
  "CCI": "Real Estate",
  "EQIX": "Real Estate",
  "PSA": "Real Estate",
  "O": "Real Estate",
  "SPG": "Real Estate",
  "WELL": "Real Estate",
  
  // Communication Services
  "NFLX": "Communication Services",
  "DIS": "Communication Services",
  "CMCSA": "Communication Services",
  "VZ": "Communication Services",
  "T": "Communication Services",
  "TMUS": "Communication Services",
  
  // Consumer Staples
  "PG": "Consumer Staples",
  "KO": "Consumer Staples",
  "PEP": "Consumer Staples",
  "COST": "Consumer Staples",
  "WMT": "Consumer Staples",
  "PM": "Consumer Staples",
  "MO": "Consumer Staples",
  "MDLZ": "Consumer Staples",
  
  // Utilities
  "NEE": "Utilities",
  "DUK": "Utilities",
  "SO": "Utilities",
  "D": "Utilities",
  "AEP": "Utilities",
  "EXC": "Utilities",
  "SRE": "Utilities",
  "XEL": "Utilities",
  
  // E-commerce & Retail
  "MELI": "E-commerce",
  "GCT": "E-commerce",
  "BABA": "E-commerce",
  
  // Crypto-related stocks
  "MSTR": "Crypto",
  "HUT": "Crypto",
  "HIVE": "Crypto",
  "BITF": "Crypto",
  "CIFR": "Crypto",
  "IREN": "Crypto",
  "WULF": "Crypto",
  "BTCS": "Crypto",
  "BTCT": "Crypto",
  "DFDV": "Crypto",
  "BMNR": "Crypto",
  "NAKA": "Crypto",
  "UPXI": "Crypto",
  "SBET": "Crypto",
  
  // AI & Robotics
  "RCAT": "AI & Robotics",
  "BBAI": "AI & Robotics",
  
  // Other/Unknown
  "DJT": "Other",
  "DOCN": "Technology",
  "CRWV": "Technology",
  "NBIS": "Basic Materials",
};

// Get sector for a stock symbol
export function getStockSector(symbol: string): string {
  return STOCK_SECTORS[symbol.toUpperCase()] || "Other";
}

// Sector colors for charts
export const SECTOR_COLORS: Record<string, string> = {
  "Technology": "#3b82f6",
  "Semiconductors": "#06b6d4",
  "Healthcare": "#10b981",
  "Consumer Discretionary": "#f59e0b",
  "Financial Services": "#8b5cf6",
  "Energy": "#ef4444",
  "Industrials": "#6b7280",
  "Materials": "#84cc16",
  "Real Estate": "#ec4899",
  "Communication Services": "#14b8a6",
  "Consumer Staples": "#f97316",
  "Utilities": "#64748b",
  "E-commerce": "#a855f7",
  "Crypto": "#fbbf24",
  "AI & Robotics": "#22d3ee",
  "Basic Materials": "#65a30d",
  "Other": "#9ca3af",
};

// Format currency for exports
export function formatCurrencyExport(value: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

// Format number for exports
export function formatNumberExport(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

// Format date for exports
export function formatDateExport(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// Get available years for fiscal reports
export function getAvailableYears(transactions: { date: string }[]): number[] {
  const years = new Set<number>();
  const currentYear = new Date().getFullYear();
  
  // Always include current year and past 5 years
  for (let i = 0; i <= 5; i++) {
    years.add(currentYear - i);
  }
  
  // Add years from transactions
  transactions.forEach(tx => {
    const year = new Date(tx.date).getFullYear();
    years.add(year);
  });
  
  return Array.from(years).sort((a, b) => b - a);
}

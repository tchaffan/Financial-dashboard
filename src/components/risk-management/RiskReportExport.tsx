"use client";

import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { useStore } from '../../lib/store';

export interface RiskReportExportProps {
  className?: string;
}

export default function RiskReportExport({ className = '' }: RiskReportExportProps) {
  const metrics = useStore((state) => state.metrics);
  const positions = useStore((state) => state.positions);
  const orders = useStore((state) => state.orders);
  const trades = useStore((state) => state.trades);
  const dailyLossLimit = useStore((state) => state.dailyLossLimit);
  const maxDrawdownLimit = useStore((state) => state.maxDrawdownLimit);
  const riskPerTrade = useStore((state) => state.riskPerTrade);

  const [selectedFormat, setSelectedFormat] = useState<'json' | 'csv' | 'pdf'>('json');
  const [includePositions, setIncludePositions] = useState(true);
  const [includeOrders, setIncludeOrders] = useState(true);
  const [includeTrades, setIncludeTrades] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatPercent = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const generateReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      summary: {
        totalEquity: metrics.totalEquity,
        availableBalance: metrics.availableBalance,
        usedMargin: metrics.usedMargin,
        marginLevel: metrics.marginLevel,
        unrealizedPnL: metrics.unrealizedPnL,
        dailyPnL: metrics.dailyPnL,
        openDrawdown: metrics.openDrawdown,
        maxDrawdown: metrics.maxDrawdown,
        riskOfRuin: metrics.riskOfRuin,
      },
      riskSettings: {
        dailyLossLimit,
        maxDrawdownLimit,
        riskPerTrade,
      },
      positions: includePositions ? positions.map(pos => ({
        symbol: pos.symbol,
        side: pos.side,
        quantity: pos.quantity,
        entryPrice: pos.entryPrice,
        currentPrice: pos.currentPrice,
        unrealizedPnL: pos.unrealizedPnL,
        margin: pos.margin,
        leverage: pos.leverage,
        openedAt: new Date(pos.openedAt).toISOString(),
      })) : [],
      orders: includeOrders ? orders.map(order => ({
        id: order.id,
        symbol: order.symbol,
        type: order.type,
        side: order.side,
        quantity: order.quantity,
        price: order.price,
        status: order.status,
        filledQuantity: order.filledQuantity,
        createdAt: new Date(order.createdAt).toISOString(),
      })) : [],
      trades: includeTrades ? trades.map(trade => ({
        id: trade.id,
        symbol: trade.symbol,
        side: trade.side,
        quantity: trade.quantity,
        price: trade.price,
        fee: trade.fee,
        timestamp: new Date(trade.timestamp).toISOString(),
      })) : [],
    };

    return report;
  };

  const exportAsJSON = () => {
    const report = generateReport();
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `risk-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportAsCSV = () => {
    const report = generateReport();
    let csv = 'Type,Category,Field,Value\n';
    
    // Summary
    Object.entries(report.summary).forEach(([key, value]) => {
      csv += `Summary,${key},${value}\n`;
    });
    
    // Risk Settings
    Object.entries(report.riskSettings).forEach(([key, value]) => {
      csv += `Risk Settings,${key},${value}\n`;
    });
    
    // Positions
    if (includePositions) {
      report.positions.forEach((pos, i) => {
        Object.entries(pos).forEach(([key, value]) => {
          csv += `Position ${i + 1},${key},${value}\n`;
        });
      });
    }
    
    // Orders
    if (includeOrders) {
      report.orders.forEach((order, i) => {
        Object.entries(order).forEach(([key, value]) => {
          csv += `Order ${i + 1},${key},${value}\n`;
        });
      });
    }
    
    // Trades
    if (includeTrades) {
      report.trades.forEach((trade, i) => {
        Object.entries(trade).forEach(([key, value]) => {
          csv += `Trade ${i + 1},${key},${value}\n`;
        });
      });
    }
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `risk-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportAsPDF = () => {
    // For PDF export, we'll create a simple HTML-based print view
    const report = generateReport();
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Risk Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; }
            h2 { color: #666; margin-top: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .positive { color: green; }
            .negative { color: red; }
          </style>
        </head>
        <body>
          <h1>Risk Report</h1>
          <p>Generated: ${new Date(report.generatedAt).toLocaleString()}</p>
          
          <h2>Portfolio Summary</h2>
          <table>
            <tr><th>Metric</th><th>Value</th></tr>
            <tr><td>Total Equity</td><td>${formatCurrency(report.summary.totalEquity)}</td></tr>
            <tr><td>Available Balance</td><td>${formatCurrency(report.summary.availableBalance)}</td></tr>
            <tr><td>Used Margin</td><td>${formatCurrency(report.summary.usedMargin)}</td></tr>
            <tr><td>Margin Level</td><td>${report.summary.marginLevel.toFixed(2)}%</td></tr>
            <tr><td>Unrealized P&L</td><td class="${report.summary.unrealizedPnL >= 0 ? 'positive' : 'negative'}">${formatCurrency(report.summary.unrealizedPnL)}</td></tr>
            <tr><td>Daily P&L</td><td class="${report.summary.dailyPnL >= 0 ? 'positive' : 'negative'}">${formatCurrency(report.summary.dailyPnL)}</td></tr>
            <tr><td>Open Drawdown</td><td class="negative">${formatCurrency(report.summary.openDrawdown)}</td></tr>
            <tr><td>Max Drawdown</td><td class="negative">${formatCurrency(report.summary.maxDrawdown)}</td></tr>
          </table>
          
          <h2>Risk Settings</h2>
          <table>
            <tr><th>Setting</th><th>Value</th></tr>
            <tr><td>Daily Loss Limit</td><td>${formatCurrency(report.riskSettings.dailyLossLimit)}</td></tr>
            <tr><td>Max Drawdown Limit</td><td>${formatPercent(report.riskSettings.maxDrawdownLimit)}</td></tr>
            <tr><td>Risk Per Trade</td><td>${formatPercent(report.riskSettings.riskPerTrade)}</td></tr>
          </table>
          
          ${includePositions && report.positions.length > 0 ? `
          <h2>Positions (${report.positions.length})</h2>
          <table>
            <tr><th>Symbol</th><th>Side</th><th>Quantity</th><th>Entry Price</th><th>Current Price</th><th>Unrealized P&L</th><th>Leverage</th></tr>
            ${report.positions.map(pos => `
              <tr>
                <td>${pos.symbol}</td>
                <td>${pos.side}</td>
                <td>${pos.quantity}</td>
                <td>${pos.entryPrice.toFixed(2)}</td>
                <td>${pos.currentPrice.toFixed(2)}</td>
                <td class="${pos.unrealizedPnL >= 0 ? 'positive' : 'negative'}">${formatCurrency(pos.unrealizedPnL)}</td>
                <td>${pos.leverage}x</td>
              </tr>
            `).join('')}
          </table>
          ` : ''}
          
          ${includeOrders && report.orders.length > 0 ? `
          <h2>Orders (${report.orders.length})</h2>
          <table>
            <tr><th>ID</th><th>Symbol</th><th>Type</th><th>Side</th><th>Quantity</th><th>Price</th><th>Status</th></tr>
            ${report.orders.map(order => `
              <tr>
                <td>${order.id}</td>
                <td>${order.symbol}</td>
                <td>${order.type}</td>
                <td>${order.side}</td>
                <td>${order.quantity}</td>
                <td>${order.price || 'Market'}</td>
                <td>${order.status}</td>
              </tr>
            `).join('')}
          </table>
          ` : ''}
          
          ${includeTrades && report.trades.length > 0 ? `
          <h2>Trades (${report.trades.length})</h2>
          <table>
            <tr><th>ID</th><th>Symbol</th><th>Side</th><th>Quantity</th><th>Price</th><th>Fee</th><th>Timestamp</th></tr>
            ${report.trades.map(trade => `
              <tr>
                <td>${trade.id}</td>
                <td>${trade.symbol}</td>
                <td>${trade.side}</td>
                <td>${trade.quantity}</td>
                <td>${trade.price.toFixed(2)}</td>
                <td>${trade.fee.toFixed(2)}</td>
                <td>${new Date(trade.timestamp).toLocaleString()}</td>
              </tr>
            `).join('')}
          </table>
          ` : ''}
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      switch (selectedFormat) {
        case 'json':
          exportAsJSON();
          break;
        case 'csv':
          exportAsCSV();
          break;
        case 'pdf':
          exportAsPDF();
          break;
      }
    } finally {
      setTimeout(() => setIsExporting(false), 1000);
    }
  };

  return (
    <Card className={className}>
      <Card.Header>
        <h3 className="text-lg font-semibold text-white">Export Risk Report</h3>
      </Card.Header>

      <Card.Body>
        {/* Format Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Export Format
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['json', 'csv', 'pdf'] as const).map((format) => (
              <button
                key={format}
                onClick={() => setSelectedFormat(format)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedFormat === format
                    ? 'bg-blue-500/10 border-blue-500'
                    : 'bg-gray-700/30 border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-1">
                    {format === 'json' && '{ }'}
                    {format === 'csv' && '📊'}
                    {format === 'pdf' && '📄'}
                  </div>
                  <div className="text-sm font-medium text-white uppercase">
                    {format}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Include Options */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Include in Report
          </label>
          <div className="space-y-2">
            <label className="flex items-center gap-3 p-3 bg-gray-700/30 rounded-lg cursor-pointer hover:bg-gray-700/50 transition-colors">
              <input
                type="checkbox"
                checked={includePositions}
                onChange={(e) => setIncludePositions(e.target.checked)}
                className="rounded bg-gray-600 border-gray-500 text-blue-500 focus:ring-blue-500"
              />
              <div>
                <div className="text-sm text-white font-medium">Positions</div>
                <div className="text-xs text-gray-400">{positions.length} open positions</div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-gray-700/30 rounded-lg cursor-pointer hover:bg-gray-700/50 transition-colors">
              <input
                type="checkbox"
                checked={includeOrders}
                onChange={(e) => setIncludeOrders(e.target.checked)}
                className="rounded bg-gray-600 border-gray-500 text-blue-500 focus:ring-blue-500"
              />
              <div>
                <div className="text-sm text-white font-medium">Orders</div>
                <div className="text-xs text-gray-400">{orders.length} orders</div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-gray-700/30 rounded-lg cursor-pointer hover:bg-gray-700/50 transition-colors">
              <input
                type="checkbox"
                checked={includeTrades}
                onChange={(e) => setIncludeTrades(e.target.checked)}
                className="rounded bg-gray-600 border-gray-500 text-blue-500 focus:ring-blue-500"
              />
              <div>
                <div className="text-sm text-white font-medium">Trade History</div>
                <div className="text-xs text-gray-400">{trades.length} trades</div>
              </div>
            </label>
          </div>
        </div>

        {/* Preview */}
        <div className="mb-6 p-4 bg-gray-700/30 rounded-lg">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Report Preview</h4>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Total Equity:</span>
              <span className="text-white font-medium">{formatCurrency(metrics.totalEquity)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Daily P&L:</span>
              <span className={`font-medium ${metrics.dailyPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {formatCurrency(metrics.dailyPnL)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Open Positions:</span>
              <span className="text-white font-medium">{positions.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Margin Level:</span>
              <span className={`font-medium ${metrics.marginLevel < 100 ? 'text-red-400' : metrics.marginLevel < 150 ? 'text-yellow-400' : 'text-green-400'}`}>
                {metrics.marginLevel.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>

        {/* Export Button */}
        <Button
          variant="primary"
          onClick={handleExport}
          disabled={isExporting}
          loading={isExporting}
          fullWidth
        >
          {isExporting ? 'Exporting...' : `Export as ${selectedFormat.toUpperCase()}`}
        </Button>

        {/* Info */}
        <div className="mt-4 p-3 bg-gray-700/30 rounded-lg">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-gray-400">
              Reports include current portfolio metrics, risk settings, and selected trading data.
              Export regularly for compliance and performance tracking.
            </p>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}

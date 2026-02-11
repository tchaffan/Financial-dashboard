import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  formatPercentageChange,
  formatPrice,
  formatLargeNumber,
  formatMarketCap,
  formatVolume,
  formatSupply,
  formatDate,
  formatRelativeTime,
  formatDuration,
  formatTimeframe,
  formatTradeSide,
  formatOrderType,
  formatOrderStatus,
  formatRiskLevel,
  formatSentiment,
  formatColor,
  formatBgColor,
  formatBorderColor,
  truncateString,
  formatAddress,
  formatTxHash,
  formatOrdinal,
} from './formatters'

describe('formatters', () => {
  describe('formatCurrency', () => {
    it('formats USD currency by default', () => {
      expect(formatCurrency(1234.56)).toBe('$1,234.56')
    })

    it('formats with custom currency', () => {
      expect(formatCurrency(1234.56, 'EUR')).toBe('€1,234.56')
    })

    it('formats with custom decimals', () => {
      expect(formatCurrency(1234.5678, 'USD', 4)).toBe('$1,234.5678')
    })

    it('handles zero', () => {
      expect(formatCurrency(0)).toBe('$0.00')
    })

    it('handles negative numbers', () => {
      expect(formatCurrency(-500)).toBe('-$500.00')
    })
  })

  describe('formatNumber', () => {
    it('formats number with commas', () => {
      expect(formatNumber(1234567.89)).toBe('1,234,567.89')
    })

    it('formats with custom decimals', () => {
      expect(formatNumber(1234.5678, 4)).toBe('1,234.5678')
    })

    it('handles zero', () => {
      expect(formatNumber(0)).toBe('0.00')
    })
  })

  describe('formatPercentage', () => {
    it('formats percentage with sign by default', () => {
      expect(formatPercentage(50)).toBe('+50.00%')
    })

    it('formats percentage without sign', () => {
      expect(formatPercentage(50, 2, false)).toBe('50.00%')
    })

    it('formats with custom decimals', () => {
      expect(formatPercentage(33.333, 1)).toBe('+33.3%')
    })
  })

  describe('formatPercentageChange', () => {
    it('formats positive change with plus sign', () => {
      expect(formatPercentageChange(5.5)).toBe('+5.50%')
    })

    it('formats negative change without extra minus', () => {
      expect(formatPercentageChange(-3.25)).toBe('-3.25%')
    })

    it('formats zero', () => {
      expect(formatPercentageChange(0)).toBe('0.00%')
    })
  })

  describe('formatPrice', () => {
    it('formats prices under 0.01 with 6 decimals', () => {
      expect(formatPrice(0.000123)).toBe('0.000123')
    })

    it('formats prices under 1 with 4 decimals', () => {
      expect(formatPrice(0.5678)).toBe('0.5678')
    })

    it('formats prices under 10 with 3 decimals', () => {
      expect(formatPrice(5.123)).toBe('5.123')
    })

    it('formats prices 10 and above with 2 decimals', () => {
      expect(formatPrice(1234.56)).toBe('1,234.56')
    })

    it('includes symbol when provided', () => {
      expect(formatPrice(100, 'BTC')).toBe('100.00 BTC')
    })
  })

  describe('formatLargeNumber', () => {
    it('formats thousands with K suffix', () => {
      expect(formatLargeNumber(1500)).toBe('1.50K')
    })

    it('formats millions with M suffix', () => {
      expect(formatLargeNumber(1500000)).toBe('1.50M')
    })

    it('formats billions with B suffix', () => {
      expect(formatLargeNumber(1500000000)).toBe('1.50B')
    })

    it('formats trillions with T suffix', () => {
      expect(formatLargeNumber(1500000000000)).toBe('1.50T')
    })

    it('returns 0 for zero', () => {
      expect(formatLargeNumber(0)).toBe('0')
    })

    it('handles negative numbers', () => {
      expect(formatLargeNumber(-1500)).toBe('-1.50K')
    })
  })

  describe('formatMarketCap', () => {
    it('formats market cap with suffix', () => {
      expect(formatMarketCap(1000000000)).toBe('1.00B')
    })
  })

  describe('formatVolume', () => {
    it('formats volume with suffix', () => {
      expect(formatVolume(50000000)).toBe('50.00M')
    })
  })

  describe('formatSupply', () => {
    it('formats supply with suffix', () => {
      expect(formatSupply(21000000)).toBe('21M')
    })

    it('includes symbol when provided', () => {
      expect(formatSupply(21000000, 'BTC')).toBe('21M BTC')
    })
  })

  describe('formatDate', () => {
    it('formats short date by default', () => {
      const date = new Date('2024-03-15')
      expect(formatDate(date)).toBe('Mar 15, 2024')
    })

    it('formats long date', () => {
      const date = new Date('2024-03-15')
      expect(formatDate(date, 'long')).toBe('Friday, March 15, 2024')
    })

    it('formats time', () => {
      const date = new Date('2024-03-15T14:30:00')
      const result = formatDate(date, 'time')
      expect(result).toMatch(/\d{2}:\d{2}/)
    })

    it('formats datetime', () => {
      const date = new Date('2024-03-15T14:30:00')
      const result = formatDate(date, 'datetime')
      expect(result).toContain('Mar 15, 2024')
    })

    it('handles string dates', () => {
      expect(formatDate('2024-03-15')).toBe('Mar 15, 2024')
    })
  })

  describe('formatRelativeTime', () => {
    beforeEach(() => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date('2024-03-15T12:00:00'))
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('returns "just now" for less than a minute', () => {
      const date = new Date('2024-03-15T11:59:30')
      expect(formatRelativeTime(date)).toBe('just now')
    })

    it('returns minutes ago', () => {
      const date = new Date('2024-03-15T11:55:00')
      expect(formatRelativeTime(date)).toBe('5m ago')
    })

    it('returns hours ago', () => {
      const date = new Date('2024-03-15T09:00:00')
      expect(formatRelativeTime(date)).toBe('3h ago')
    })

    it('returns days ago', () => {
      const date = new Date('2024-03-12T12:00:00')
      expect(formatRelativeTime(date)).toBe('3d ago')
    })

    it('returns weeks ago', () => {
      const date = new Date('2024-03-01T12:00:00')
      expect(formatRelativeTime(date)).toBe('2w ago')
    })
  })

  describe('formatDuration', () => {
    it('formats seconds only', () => {
      expect(formatDuration(45)).toBe('45s')
    })

    it('formats minutes and seconds', () => {
      expect(formatDuration(125)).toBe('2m 5s')
    })

    it('formats hours, minutes, and seconds', () => {
      expect(formatDuration(3725)).toBe('1h 2m 5s')
    })
  })

  describe('formatTimeframe', () => {
    it('formats common timeframes', () => {
      expect(formatTimeframe('1m')).toBe('1 Minute')
      expect(formatTimeframe('5m')).toBe('5 Minutes')
      expect(formatTimeframe('1h')).toBe('1 Hour')
      expect(formatTimeframe('1d')).toBe('1 Day')
      expect(formatTimeframe('1w')).toBe('1 Week')
      expect(formatTimeframe('1M')).toBe('1 Month')
    })

    it('returns original if not in map', () => {
      expect(formatTimeframe('custom')).toBe('custom')
    })
  })

  describe('formatTradeSide', () => {
    it('formats buy side', () => {
      expect(formatTradeSide('buy')).toBe('Buy')
    })

    it('formats sell side', () => {
      expect(formatTradeSide('sell')).toBe('Sell')
    })
  })

  describe('formatOrderType', () => {
    it('formats order types', () => {
      expect(formatOrderType('market')).toBe('Market')
      expect(formatOrderType('limit')).toBe('Limit')
      expect(formatOrderType('stop-limit')).toBe('Stop Limit')
      expect(formatOrderType('oco')).toBe('OCO')
    })

    it('returns original if not in map', () => {
      expect(formatOrderType('custom')).toBe('custom')
    })
  })

  describe('formatOrderStatus', () => {
    it('formats order statuses', () => {
      expect(formatOrderStatus('open')).toBe('Open')
      expect(formatOrderStatus('filled')).toBe('Filled')
      expect(formatOrderStatus('partially_filled')).toBe('Partially Filled')
      expect(formatOrderStatus('cancelled')).toBe('Cancelled')
    })
  })

  describe('formatRiskLevel', () => {
    it('capitalizes risk levels', () => {
      expect(formatRiskLevel('low')).toBe('Low')
      expect(formatRiskLevel('medium')).toBe('Medium')
      expect(formatRiskLevel('high')).toBe('High')
    })
  })

  describe('formatSentiment', () => {
    it('returns Extreme Greed for 75+', () => {
      expect(formatSentiment(80)).toBe('Extreme Greed')
      expect(formatSentiment(75)).toBe('Extreme Greed')
    })

    it('returns Greed for 55-74', () => {
      expect(formatSentiment(60)).toBe('Greed')
      expect(formatSentiment(55)).toBe('Greed')
    })

    it('returns Neutral for 45-54', () => {
      expect(formatSentiment(50)).toBe('Neutral')
      expect(formatSentiment(45)).toBe('Neutral')
    })

    it('returns Fear for 25-44', () => {
      expect(formatSentiment(30)).toBe('Fear')
      expect(formatSentiment(25)).toBe('Fear')
    })

    it('returns Extreme Fear for under 25', () => {
      expect(formatSentiment(20)).toBe('Extreme Fear')
    })
  })

  describe('formatColor', () => {
    it('returns green for positive values', () => {
      expect(formatColor(10)).toBe('text-green-500')
      expect(formatColor(0)).toBe('text-green-500')
    })

    it('returns red for negative values', () => {
      expect(formatColor(-10)).toBe('text-red-500')
    })
  })

  describe('formatBgColor', () => {
    it('returns green background for positive values', () => {
      expect(formatBgColor(10)).toBe('bg-green-500/20')
    })

    it('returns red background for negative values', () => {
      expect(formatBgColor(-10)).toBe('bg-red-500/20')
    })
  })

  describe('formatBorderColor', () => {
    it('returns green border for positive values', () => {
      expect(formatBorderColor(10)).toBe('border-green-500')
    })

    it('returns red border for negative values', () => {
      expect(formatBorderColor(-10)).toBe('border-red-500')
    })
  })

  describe('truncateString', () => {
    it('returns original string if shorter than max', () => {
      expect(truncateString('hello', 10)).toBe('hello')
    })

    it('truncates with ellipsis', () => {
      expect(truncateString('hello world', 8)).toBe('hello...')
    })
  })

  describe('formatAddress', () => {
    it('formats address with default lengths', () => {
      expect(formatAddress('0x1234567890abcdef1234567890abcdef')).toBe('0x1234...cdef')
    })

    it('formats address with custom lengths', () => {
      expect(formatAddress('0x1234567890abcdef', 4, 2)).toBe('0x12...ef')
    })

    it('returns original if too short', () => {
      expect(formatAddress('0x123', 6, 4)).toBe('0x123')
    })
  })

  describe('formatTxHash', () => {
    it('formats transaction hash', () => {
      expect(formatTxHash('0x1234567890abcdef1234567890abcdef12345678')).toBe('0x123456...12345678')
    })
  })

  describe('formatOrdinal', () => {
    it('formats 1st', () => {
      expect(formatOrdinal(1)).toBe('1st')
    })

    it('formats 2nd', () => {
      expect(formatOrdinal(2)).toBe('2nd')
    })

    it('formats 3rd', () => {
      expect(formatOrdinal(3)).toBe('3rd')
    })

    it('formats 4th', () => {
      expect(formatOrdinal(4)).toBe('4th')
    })

    it('formats 11th, 12th, 13th', () => {
      expect(formatOrdinal(11)).toBe('11th')
      expect(formatOrdinal(12)).toBe('12th')
      expect(formatOrdinal(13)).toBe('13th')
    })

    it('formats 21st, 22nd, 23rd', () => {
      expect(formatOrdinal(21)).toBe('21st')
      expect(formatOrdinal(22)).toBe('22nd')
      expect(formatOrdinal(23)).toBe('23rd')
    })
  })
})

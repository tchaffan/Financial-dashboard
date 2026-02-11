"use client";

import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import { useStore } from '../../lib/store';

export interface TradeReview {
  id: string;
  tradeId: string;
  symbol: string;
  side: 'buy' | 'sell';
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  pnl: number;
  entryDate: string;
  exitDate: string;
  setupType: string;
  reason: string;
  emotions: {
    entry: string;
    exit: string;
  };
  lessons: string;
  rating: number;
  wouldRepeat: boolean;
  notes: string;
}

export interface PostTradeReviewWorkflowProps {
  className?: string;
}

export default function PostTradeReviewWorkflow({ className = '' }: PostTradeReviewWorkflowProps) {
  const trades = useStore((state) => state.trades);
  const [reviews, setReviews] = useState<TradeReview[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<any>(null);
  const [formData, setFormData] = useState({
    setupType: '',
    reason: '',
    entryEmotion: '',
    exitEmotion: '',
    lessons: '',
    rating: 3,
    wouldRepeat: true,
    notes: '',
  });

  const handleOpenReview = (trade: any) => {
    setSelectedTrade(trade);
    const existingReview = reviews.find(r => r.tradeId === trade.id);
    if (existingReview) {
      setFormData({
        setupType: existingReview.setupType,
        reason: existingReview.reason,
        entryEmotion: existingReview.emotions.entry,
        exitEmotion: existingReview.emotions.exit,
        lessons: existingReview.lessons,
        rating: existingReview.rating,
        wouldRepeat: existingReview.wouldRepeat,
        notes: existingReview.notes,
      });
    } else {
      setFormData({
        setupType: '',
        reason: '',
        entryEmotion: '',
        exitEmotion: '',
        lessons: '',
        rating: 3,
        wouldRepeat: true,
        notes: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveReview = () => {
    if (!selectedTrade) return;

    const review: TradeReview = {
      id: `review-${Date.now()}`,
      tradeId: selectedTrade.id,
      symbol: selectedTrade.symbol,
      side: selectedTrade.side,
      entryPrice: selectedTrade.price,
      exitPrice: selectedTrade.price, // Simplified - in production this would be the actual exit price
      quantity: selectedTrade.quantity,
      pnl: selectedTrade.side === 'sell' ? selectedTrade.price * selectedTrade.quantity : -selectedTrade.price * selectedTrade.quantity,
      entryDate: new Date(selectedTrade.timestamp).toISOString(),
      exitDate: new Date().toISOString(),
      setupType: formData.setupType,
      reason: formData.reason,
      emotions: {
        entry: formData.entryEmotion,
        exit: formData.exitEmotion,
      },
      lessons: formData.lessons,
      rating: formData.rating,
      wouldRepeat: formData.wouldRepeat,
      notes: formData.notes,
    };

    setReviews(prev => {
      const existingIndex = prev.findIndex(r => r.tradeId === selectedTrade.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = review;
        return updated;
      }
      return [...prev, review];
    });

    setIsModalOpen(false);
    setSelectedTrade(null);
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < rating ? 'text-yellow-400' : 'text-gray-600'}>★</span>
    ));
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatDateTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const setupTypes = [
    'Trend Following',
    'Mean Reversion',
    'Breakout',
    'Support/Resistance',
    'Pattern Recognition',
    'News-Based',
    'Other',
  ];

  const emotions = [
    'Confident',
    'Hesitant',
    'Fearful',
    'Greedy',
    'Calm',
    'Anxious',
    'Excited',
    'Frustrated',
  ];

  return (
    <>
      <Card className={className}>
        <Card.Header>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Post-Trade Reviews</h3>
            <Badge variant="info">
              {reviews.length} / {trades.length} reviewed
            </Badge>
          </div>
        </Card.Header>

        <Card.Body>
          {/* Pending Reviews */}
          {trades.filter(t => !reviews.find(r => r.tradeId === t.id)).length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-300 mb-3">Pending Reviews</h4>
              <div className="space-y-2">
                {trades.filter(t => !reviews.find(r => r.tradeId === t.id)).slice(0, 3).map((trade) => (
                  <div
                    key={trade.id}
                    className="flex items-center justify-between p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-white">{trade.symbol}</span>
                        <Badge variant={trade.side === 'buy' ? 'success' : 'danger'} size="sm">
                          {trade.side.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {formatDateTime(String(trade.timestamp))}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleOpenReview(trade)}
                    >
                      Review
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Completed Reviews */}
          {reviews.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-300 mb-3">Completed Reviews</h4>
              <div className="space-y-3">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="p-4 bg-gray-700/30 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-white">{review.symbol}</span>
                          <Badge variant={review.side === 'buy' ? 'success' : 'danger'} size="sm">
                            {review.side.toUpperCase()}
                          </Badge>
                          <div className="flex">{getRatingStars(review.rating)}</div>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {formatDateTime(review.exitDate)}
                        </div>
                      </div>
                      <div className={`text-lg font-semibold ${review.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {formatCurrency(review.pnl)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                      <div>
                        <span className="text-gray-400">Setup:</span>
                        <span className="ml-2 text-white">{review.setupType}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Would Repeat:</span>
                        <span className={`ml-2 ${review.wouldRepeat ? 'text-green-400' : 'text-red-400'}`}>
                          {review.wouldRepeat ? 'Yes' : 'No'}
                        </span>
                      </div>
                    </div>

                    {review.reason && (
                      <div className="text-sm mb-2">
                        <span className="text-gray-400">Reason:</span>
                        <span className="ml-2 text-white">{review.reason}</span>
                      </div>
                    )}

                    {review.lessons && (
                      <div className="text-sm mb-2">
                        <span className="text-gray-400">Lessons:</span>
                        <span className="ml-2 text-white">{review.lessons}</span>
                      </div>
                    )}

                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          const trade = trades.find(t => t.id === review.tradeId);
                          if (trade) handleOpenReview(trade);
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {reviews.length === 0 && trades.filter(t => !reviews.find(r => r.tradeId === t.id)).length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <p>No trades to review</p>
              <p className="text-sm mt-1">Complete trades will appear here for review</p>
            </div>
          )}

          {/* Stats */}
          {reviews.length > 0 && (
            <div className="mt-6 p-4 bg-gray-700/30 rounded-lg">
              <h4 className="text-sm font-medium text-gray-300 mb-3">Review Statistics</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Average Rating:</span>
                  <span className="text-white font-medium">
                    {(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)} / 5
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Would Repeat:</span>
                  <span className="text-white font-medium">
                    {reviews.filter(r => r.wouldRepeat).length} / {reviews.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Winning Trades:</span>
                  <span className="text-green-400 font-medium">
                    {reviews.filter(r => r.pnl > 0).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Losing Trades:</span>
                  <span className="text-red-400 font-medium">
                    {reviews.filter(r => r.pnl < 0).length}
                  </span>
                </div>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Review Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Trade Review"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveReview}>
              Save Review
            </Button>
          </>
        }
      >
        {selectedTrade && (
          <div className="space-y-4">
            {/* Trade Info */}
            <div className="p-3 bg-gray-700/50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{selectedTrade.symbol}</span>
                    <Badge variant={selectedTrade.side === 'buy' ? 'success' : 'danger'} size="sm">
                      {selectedTrade.side.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    {formatCurrency(selectedTrade.price * selectedTrade.quantity)}
                  </div>
                </div>
              </div>
            </div>

            {/* Setup Type */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Setup Type
              </label>
              <select
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.setupType}
                onChange={(e) => setFormData({ ...formData, setupType: e.target.value })}
              >
                <option value="">Select setup type...</option>
                {setupTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Reason */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Trade Reason
              </label>
              <textarea
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Why did you enter this trade?"
              />
            </div>

            {/* Emotions */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Entry Emotion
                </label>
                <select
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.entryEmotion}
                  onChange={(e) => setFormData({ ...formData, entryEmotion: e.target.value })}
                >
                  <option value="">Select emotion...</option>
                  {emotions.map((emotion) => (
                    <option key={emotion} value={emotion}>{emotion}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Exit Emotion
                </label>
                <select
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.exitEmotion}
                  onChange={(e) => setFormData({ ...formData, exitEmotion: e.target.value })}
                >
                  <option value="">Select emotion...</option>
                  {emotions.map((emotion) => (
                    <option key={emotion} value={emotion}>{emotion}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Trade Rating
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className={`text-2xl transition-colors ${
                      star <= formData.rating ? 'text-yellow-400' : 'text-gray-600'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            {/* Would Repeat */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="wouldRepeat"
                checked={formData.wouldRepeat}
                onChange={(e) => setFormData({ ...formData, wouldRepeat: e.target.checked })}
                className="rounded bg-gray-600 border-gray-500 text-blue-500 focus:ring-blue-500"
              />
              <label htmlFor="wouldRepeat" className="text-sm text-gray-300">
                I would take this trade again
              </label>
            </div>

            {/* Lessons */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Lessons Learned
              </label>
              <textarea
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
                value={formData.lessons}
                onChange={(e) => setFormData({ ...formData, lessons: e.target.value })}
                placeholder="What did you learn from this trade?"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Additional Notes
              </label>
              <textarea
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Any additional thoughts or observations..."
              />
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

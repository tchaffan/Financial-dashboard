"use client";

import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Input from '../ui/Input';
import { useStore, type Order } from '../../lib/store';

export interface OrderHistoryViewProps {
  className?: string;
}

export default function OrderHistoryView({ className = '' }: OrderHistoryViewProps) {
  const orders = useStore((state) => state.orders);
  const cancelOrder = useStore((state) => state.cancelOrder);

  const [filter, setFilter] = useState<'all' | 'pending' | 'filled' | 'cancelled' | 'rejected'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter = filter === 'all' || order.status === filter;
      const matchesSearch = searchTerm === '' || 
        order.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, searchTerm]);

  const formatPrice = (price?: number) => {
    if (price === undefined) return '-';
    return price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'filled': return 'success';
      case 'cancelled': return 'gray';
      case 'rejected': return 'danger';
      default: return 'gray';
    }
  };

  const getSideColor = (side: string) => {
    return side === 'buy' ? 'text-green-400' : 'text-red-400';
  };

  const handleCancelOrder = (orderId: string) => {
    if (confirm('Are you sure you want to cancel this order?')) {
      cancelOrder(orderId);
    }
  };

  return (
    <>
      <Card className={className}>
        <Card.Header>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Order History</h3>
            <div className="flex items-center gap-2">
              <Badge variant="info">{filteredOrders.length} orders</Badge>
            </div>
          </div>
        </Card.Header>

        <Card.Body>
          {/* Filters */}
          <div className="mb-4 space-y-3">
            <Input
              placeholder="Search by symbol or order ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              }
            />
            <div className="flex gap-2 flex-wrap">
              {(['all', 'pending', 'filled', 'cancelled', 'rejected'] as const).map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={filter === status ? 'primary' : 'secondary'}
                  onClick={() => setFilter(status)}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Orders Table */}
          {filteredOrders.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p>No orders found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-gray-400 border-b border-gray-700">
                    <th className="text-left py-2 px-2">Time</th>
                    <th className="text-left py-2 px-2">Symbol</th>
                    <th className="text-left py-2 px-2">Side</th>
                    <th className="text-left py-2 px-2">Type</th>
                    <th className="text-right py-2 px-2">Price</th>
                    <th className="text-right py-2 px-2">Quantity</th>
                    <th className="text-right py-2 px-2">Filled</th>
                    <th className="text-center py-2 px-2">Status</th>
                    <th className="text-center py-2 px-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="text-sm border-b border-gray-700/50 hover:bg-gray-700/30 transition-colors cursor-pointer"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <td className="py-2 px-2 text-gray-400 whitespace-nowrap">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="py-2 px-2 font-medium text-white">
                        {order.symbol}
                      </td>
                      <td className={`py-2 px-2 font-medium ${getSideColor(order.side)}`}>
                        {order.side.toUpperCase()}
                      </td>
                      <td className="py-2 px-2 text-gray-300">
                        {order.type.toUpperCase()}
                      </td>
                      <td className="py-2 px-2 text-right text-gray-300">
                        {formatPrice(order.price)}
                      </td>
                      <td className="py-2 px-2 text-right text-gray-300">
                        {order.quantity}
                      </td>
                      <td className="py-2 px-2 text-right text-gray-300">
                        {order.filledQuantity}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <Badge variant={getStatusColor(order.status) as any} size="sm">
                          {order.status}
                        </Badge>
                      </td>
                      <td className="py-2 px-2 text-center">
                        {order.status === 'pending' && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCancelOrder(order.id);
                            }}
                          >
                            Cancel
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl p-6 max-w-lg w-full border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">Order Details</h3>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSelectedOrder(null)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">Order ID</span>
                <span className="text-white font-mono text-sm">{selectedOrder.id}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">Symbol</span>
                <span className="text-white font-medium">{selectedOrder.symbol}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">Side</span>
                <span className={`font-medium ${getSideColor(selectedOrder.side)}`}>
                  {selectedOrder.side.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">Type</span>
                <span className="text-white">{selectedOrder.type.toUpperCase()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">Quantity</span>
                <span className="text-white">{selectedOrder.quantity}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">Price</span>
                <span className="text-white">{formatPrice(selectedOrder.price)}</span>
              </div>
              {selectedOrder.stopPrice && (
                <div className="flex justify-between py-2 border-b border-gray-700">
                  <span className="text-gray-400">Stop Price</span>
                  <span className="text-white">{formatPrice(selectedOrder.stopPrice)}</span>
                </div>
              )}
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">Filled Quantity</span>
                <span className="text-white">{selectedOrder.filledQuantity}</span>
              </div>
              {selectedOrder.averagePrice && (
                <div className="flex justify-between py-2 border-b border-gray-700">
                  <span className="text-gray-400">Average Price</span>
                  <span className="text-white">{formatPrice(selectedOrder.averagePrice)}</span>
                </div>
              )}
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">Status</span>
                <Badge variant={getStatusColor(selectedOrder.status) as any}>
                  {selectedOrder.status}
                </Badge>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-700">
                <span className="text-gray-400">Created</span>
                <span className="text-white">{formatDateTime(selectedOrder.createdAt)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-400">Updated</span>
                <span className="text-white">{formatDateTime(selectedOrder.updatedAt)}</span>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Button variant="secondary" onClick={() => setSelectedOrder(null)} className="flex-1">
                Close
              </Button>
              {selectedOrder.status === 'pending' && (
                <Button
                  variant="danger"
                  onClick={() => {
                    handleCancelOrder(selectedOrder.id);
                    setSelectedOrder(null);
                  }}
                  className="flex-1"
                >
                  Cancel Order
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

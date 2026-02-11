"use client";

import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Badge from '../ui/Badge';

export interface OrderTemplate {
  id: string;
  name: string;
  description: string;
  type: 'market' | 'limit' | 'stop' | 'stop-limit';
  side: 'buy' | 'sell';
  quantity: number;
  price?: number;
  stopPrice?: number;
  leverage?: number;
  reduceOnly?: boolean;
  postOnly?: boolean;
  tags: string[];
  createdAt: number;
}

export interface OrderTemplatesProps {
  templates: OrderTemplate[];
  onSelectTemplate: (template: OrderTemplate) => void;
  onSaveTemplate: (template: Omit<OrderTemplate, 'id' | 'createdAt'>) => void;
  onDeleteTemplate: (id: string) => void;
  className?: string;
}

export default function OrderTemplates({
  templates,
  onSelectTemplate,
  onSaveTemplate,
  onDeleteTemplate,
  className = '',
}: OrderTemplatesProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<OrderTemplate | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'limit' as 'market' | 'limit' | 'stop' | 'stop-limit',
    side: 'buy' as 'buy' | 'sell',
    quantity: 0,
    price: 0,
    stopPrice: 0,
    leverage: 1,
    reduceOnly: false,
    postOnly: false,
    tags: [] as string[],
  });

  const handleOpenModal = (template?: OrderTemplate) => {
    if (template) {
      setEditingTemplate(template);
      setFormData({
        name: template.name,
        description: template.description,
        type: template.type,
        side: template.side,
        quantity: template.quantity,
        price: template.price || 0,
        stopPrice: template.stopPrice || 0,
        leverage: template.leverage || 1,
        reduceOnly: template.reduceOnly || false,
        postOnly: template.postOnly || false,
        tags: template.tags,
      });
    } else {
      setEditingTemplate(null);
      setFormData({
        name: '',
        description: '',
        type: 'limit',
        side: 'buy',
        quantity: 0,
        price: 0,
        stopPrice: 0,
        leverage: 1,
        reduceOnly: false,
        postOnly: false,
        tags: [],
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) return;

    const templateData = {
      ...formData,
      price: formData.type !== 'market' ? formData.price : undefined,
      stopPrice: formData.type === 'stop' || formData.type === 'stop-limit' ? formData.stopPrice : undefined,
    };

    onSaveTemplate(templateData);
    setIsModalOpen(false);
    setEditingTemplate(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this template?')) {
      onDeleteTemplate(id);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'market': return 'bg-blue-600';
      case 'limit': return 'bg-green-600';
      case 'stop': return 'bg-yellow-600';
      case 'stop-limit': return 'bg-purple-600';
      default: return 'bg-gray-600';
    }
  };

  const getSideColor = (side: string) => {
    return side === 'buy' ? 'text-green-400' : 'text-red-400';
  };

  return (
    <>
      <Card className={className}>
        <Card.Header>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Order Templates</h3>
            <Button size="sm" onClick={() => handleOpenModal()}>
              + New Template
            </Button>
          </div>
        </Card.Header>

        <Card.Body>
          {templates.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p>No order templates yet</p>
              <p className="text-sm mt-1">Create templates to quickly place common orders</p>
            </div>
          ) : (
            <div className="space-y-3">
              {templates.map((template) => (
                <div
                  key={template.id}
                  className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-white">{template.name}</h4>
                      <Badge variant="info" size="sm">{template.type}</Badge>
                      <span className={`text-sm font-medium ${getSideColor(template.side)}`}>
                        {template.side.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400">{template.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      <span>Qty: {template.quantity}</span>
                      {template.price && <span>Price: {template.price}</span>}
                      {template.stopPrice && <span>Stop: {template.stopPrice}</span>}
                      {template.leverage && template.leverage > 1 && <span>Lev: {template.leverage}x</span>}
                    </div>
                    {template.tags.length > 0 && (
                      <div className="flex gap-1 mt-2">
                        {template.tags.map((tag, i) => (
                          <Badge key={i} variant="gray" size="sm">{tag}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => onSelectTemplate(template)}
                    >
                      Use
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleOpenModal(template)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(template.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTemplate ? 'Edit Template' : 'New Order Template'}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              {editingTemplate ? 'Update' : 'Create'} Template
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Template Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Scalp Entry"
            required
          />

          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of this template"
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Order Type</label>
              <select
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
              >
                <option value="market">Market</option>
                <option value="limit">Limit</option>
                <option value="stop">Stop</option>
                <option value="stop-limit">Stop-Limit</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Side</label>
              <select
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.side}
                onChange={(e) => setFormData({ ...formData, side: e.target.value as any })}
              >
                <option value="buy">Buy</option>
                <option value="sell">Sell</option>
              </select>
            </div>
          </div>

          <Input
            label="Quantity"
            type="number"
            value={formData.quantity}
            onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
            step="0.01"
            min="0"
          />

          {formData.type !== 'market' && (
            <Input
              label="Price"
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              step="0.01"
              min="0"
            />
          )}

          {(formData.type === 'stop' || formData.type === 'stop-limit') && (
            <Input
              label="Stop Price"
              type="number"
              value={formData.stopPrice}
              onChange={(e) => setFormData({ ...formData, stopPrice: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              step="0.01"
              min="0"
            />
          )}

          <Input
            label="Leverage"
            type="number"
            value={formData.leverage}
            onChange={(e) => setFormData({ ...formData, leverage: parseFloat(e.target.value) || 1 })}
            placeholder="1"
            step="1"
            min="1"
            helperText="1 = no leverage"
          />

          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.reduceOnly}
                onChange={(e) => setFormData({ ...formData, reduceOnly: e.target.checked })}
                className="rounded bg-gray-700 border-gray-600 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-300">Reduce Only</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.postOnly}
                onChange={(e) => setFormData({ ...formData, postOnly: e.target.checked })}
                className="rounded bg-gray-700 border-gray-600 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-300">Post Only</span>
            </label>
          </div>
        </div>
      </Modal>
    </>
  );
}

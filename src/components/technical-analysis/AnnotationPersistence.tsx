"use client";

import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import { useStore } from '../../lib/store';

export interface AnnotationPersistenceProps {
  className?: string;
}

export default function AnnotationPersistence({ className = '' }: AnnotationPersistenceProps) {
  const drawings = useStore((state) => state.settings.drawings);
  const addDrawing = useStore((state) => state.addDrawing);
  const removeDrawing = useStore((state) => state.removeDrawing);
  const updateDrawing = useStore((state) => state.updateDrawing);
  const clearDrawings = useStore((state) => state.clearDrawings);

  const [selectedDrawing, setSelectedDrawing] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDrawing, setEditingDrawing] = useState<any>(null);
  const [formData, setFormData] = useState({
    label: '',
    color: '#3b82f6',
    lineWidth: 2,
    style: 'solid' as 'solid' | 'dashed' | 'dotted',
    opacity: 100,
  });

  const groupedDrawings = useMemo(() => {
    const groups: Record<string, typeof drawings> = {};
    drawings.forEach((drawing) => {
      if (!groups[drawing.type]) {
        groups[drawing.type] = [];
      }
      groups[drawing.type].push(drawing);
    });
    return groups;
  }, [drawings]);

  const handleEditDrawing = (drawing: any) => {
    setEditingDrawing(drawing);
    setFormData({
      label: drawing.label || '',
      color: drawing.color,
      lineWidth: drawing.lineWidth,
      style: drawing.style,
      opacity: drawing.opacity * 100,
    });
    setIsModalOpen(true);
  };

  const handleSaveDrawing = () => {
    if (editingDrawing) {
      updateDrawing(editingDrawing.id, {
        ...formData,
        opacity: formData.opacity / 100,
      });
    }
    setIsModalOpen(false);
    setEditingDrawing(null);
  };

  const handleDeleteDrawing = (id: string) => {
    if (confirm('Are you sure you want to delete this annotation?')) {
      removeDrawing(id);
    }
  };

  const handleExportDrawings = () => {
    const data = JSON.stringify(drawings, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `annotations-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportDrawings = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const imported = JSON.parse(event.target?.result as string);
            imported.forEach((drawing: any) => {
              addDrawing(drawing);
            });
            alert(`Imported ${imported.length} annotations`);
          } catch (error) {
            alert('Failed to import annotations');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const getDrawingIcon = (type: string) => {
    switch (type) {
      case 'trendline': return '📈';
      case 'horizontal': return '➖';
      case 'vertical': return '↕️';
      case 'fibonacci': return '🔢';
      case 'rectangle': return '⬜';
      case 'text': return '📝';
      default: return '✏️';
    }
  };

  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <>
      <Card className={className}>
        <Card.Header>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Saved Annotations</h3>
            <div className="flex items-center gap-2">
              <Badge variant="info">{drawings.length} saved</Badge>
            </div>
          </div>
        </Card.Header>

        <Card.Body>
          {/* Actions */}
          <div className="mb-4 flex gap-2">
            <Button size="sm" variant="secondary" onClick={handleExportDrawings}>
              Export
            </Button>
            <Button size="sm" variant="secondary" onClick={handleImportDrawings}>
              Import
            </Button>
            {drawings.length > 0 && (
              <Button size="sm" variant="danger" onClick={() => {
                if (confirm('Are you sure you want to clear all annotations?')) {
                  clearDrawings();
                }
              }}>
                Clear All
              </Button>
            )}
          </div>

          {/* Drawings List */}
          {drawings.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p>No saved annotations</p>
              <p className="text-sm mt-1">Use the drawing tools to create annotations</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(groupedDrawings).map(([type, typeDrawings]) => (
                <div key={type}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{getDrawingIcon(type)}</span>
                    <h4 className="font-medium text-white capitalize">{type}s</h4>
                    <Badge variant="gray" size="sm">{typeDrawings.length}</Badge>
                  </div>
                  <div className="space-y-2 ml-6">
                    {typeDrawings.map((drawing) => (
                      <div
                        key={drawing.id}
                        className={`p-3 rounded-lg border-2 transition-all cursor-pointer ${
                          selectedDrawing === drawing.id
                            ? 'bg-blue-500/10 border-blue-500'
                            : 'bg-gray-700/30 border-gray-700 hover:border-gray-600'
                        }`}
                        onClick={() => setSelectedDrawing(drawing.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            {drawing.label && (
                              <div className="font-medium text-white mb-1">{drawing.label}</div>
                            )}
                            <div className="text-xs text-gray-400">
                              {drawing.symbol} • {drawing.timeframe}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Created: {formatDateTime(drawing.createdAt)}
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <div
                              className="w-4 h-4 rounded"
                              style={{ backgroundColor: drawing.color }}
                            />
                          </div>
                        </div>

                        {selectedDrawing === drawing.id && (
                          <div className="mt-3 pt-3 border-t border-gray-600 flex gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditDrawing(drawing);
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteDrawing(drawing.id);
                              }}
                            >
                              Delete
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Info */}
          <div className="mt-4 p-3 bg-gray-700/30 rounded-lg">
            <div className="flex items-start gap-2">
              <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-xs text-gray-400">
                Annotations are saved locally and persist across sessions. Export them to backup or share with others.
              </p>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Edit Annotation"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveDrawing}>
              Save Changes
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Label"
            value={formData.label}
            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
            placeholder="Annotation label"
          />

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Color</label>
            <div className="flex gap-2">
              {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'].map((color) => (
                <button
                  key={color}
                  onClick={() => setFormData({ ...formData, color })}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    formData.color === color ? 'border-white scale-110' : 'border-gray-600'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Line Width</label>
            <input
              type="range"
              min="1"
              max="5"
              value={formData.lineWidth}
              onChange={(e) => setFormData({ ...formData, lineWidth: Number(e.target.value) })}
              className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
            />
            <div className="text-right text-sm text-gray-400 mt-1">{formData.lineWidth}px</div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Style</label>
            <select
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.style}
              onChange={(e) => setFormData({ ...formData, style: e.target.value as any })}
            >
              <option value="solid">Solid</option>
              <option value="dashed">Dashed</option>
              <option value="dotted">Dotted</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Opacity</label>
            <input
              type="range"
              min="10"
              max="100"
              value={formData.opacity}
              onChange={(e) => setFormData({ ...formData, opacity: Number(e.target.value) })}
              className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
            />
            <div className="text-right text-sm text-gray-400 mt-1">{formData.opacity}%</div>
          </div>
        </div>
      </Modal>
    </>
  );
}

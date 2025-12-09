/**
 * Prize Management Page
 * Direct access to prize CRUD without login
 * Simplified interface for managing prizes and their probabilities
 */

import { useEffect, useState, useCallback } from 'react';
import type { Prize } from '../services/api';
import { fetchAdminPrizes, createPrize, updatePrize, deletePrize } from '../services/api';

const Prizes = () => {
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    probability: 0.1,
    color: '#6366f1',
    isActive: true,
  });

  const loadPrizes = useCallback(async () => {
    try {
      const data = await fetchAdminPrizes();
      setPrizes(data);
    } catch (err) {
      console.error('Failed to load prizes:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPrizes();
  }, [loadPrizes]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPrize(formData);
      setShowAddForm(false);
      setFormData({ name: '', probability: 0.1, color: '#6366f1', isActive: true });
      loadPrizes();
    } catch (err) {
      console.error('Failed to create prize:', err);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    try {
      await updatePrize(editingId, formData);
      setEditingId(null);
      setFormData({ name: '', probability: 0.1, color: '#6366f1', isActive: true });
      loadPrizes();
    } catch (err) {
      console.error('Failed to update prize:', err);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deletePrize(id);
      loadPrizes();
    } catch (err) {
      console.error('Failed to delete prize:', err);
      alert('Failed to delete prize');
    }
  };

  const startEdit = (prize: Prize) => {
    setEditingId(prize.id);
    setFormData({
      name: prize.name,
      probability: prize.probability,
      color: prize.color,
      isActive: prize.isActive,
    });
    setShowAddForm(false);
  };

  const cancelForm = () => {
    setShowAddForm(false);
    setEditingId(null);
    setFormData({ name: '', probability: 0.1, color: '#6366f1', isActive: true });
  };

  const totalProbability = prizes.reduce((sum, p) => sum + p.probability, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-white/20 border-t-red-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Manage Prizes</h2>
          <p className="text-slate-400 text-sm">Add, edit, or remove prizes</p>
        </div>
        <button
          onClick={() => { setShowAddForm(true); setEditingId(null); setFormData({ name: '', probability: 0.1, color: '#6366f1', isActive: true }); }}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-red-500 hover:bg-red-400 text-white transition-colors"
        >
          + Add Prize
        </button>
      </div>

      {/* Probability warning */}
      {Math.abs(totalProbability - 1) > 0.01 && (
        <div className="mb-4 p-3 rounded-lg bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 text-sm">
          ⚠️ Total probability: {(totalProbability * 100).toFixed(0)}% (should be 100%)
        </div>
      )}

      {/* Add/Edit Form */}
      {(showAddForm || editingId !== null) && (
        <div className="mb-6 bg-slate-800/60 rounded-xl p-5 border border-white/5">
          <h3 className="text-lg font-semibold text-white mb-4">
            {editingId ? 'Edit Prize' : 'Add New Prize'}
          </h3>
          <form onSubmit={editingId ? handleEdit : handleAdd} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900/60 border border-white/10 text-white text-sm focus:outline-none focus:border-red-500/50"
                  placeholder="Prize name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Probability ({(formData.probability * 100).toFixed(0)}%)
                </label>
                <input
                  type="range"
                  min="0.05"
                  max="0.5"
                  step="0.05"
                  value={formData.probability}
                  onChange={(e) => setFormData({ ...formData, probability: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-10 h-10 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-lg bg-slate-900/60 border border-white/10 text-white text-sm"
                  />
                </div>
              </div>
              <div className="flex items-center">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 rounded"
                  />
                  <span className="text-sm text-slate-300">Active</span>
                </label>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-medium bg-red-500 hover:bg-red-400 text-white transition-colors"
              >
                {editingId ? 'Save' : 'Add Prize'}
              </button>
              <button
                type="button"
                onClick={cancelForm}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Prize List */}
      <div className="space-y-2">
        {prizes.map((prize) => (
          <div
            key={prize.id}
            className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-white/5 hover:bg-slate-800/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: prize.color }}
              />
              <span className="text-white font-medium">{prize.name}</span>
              <span className="text-slate-400 text-sm">
                {(prize.probability * 100).toFixed(0)}%
              </span>
              {!prize.isActive && (
                <span className="px-2 py-0.5 rounded text-xs bg-slate-600/50 text-slate-400">
                  Inactive
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => startEdit(prize)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(prize.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Prizes;

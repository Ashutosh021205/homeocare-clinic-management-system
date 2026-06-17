import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { InventoryItem } from '../types.js';
import { 
  Pill, 
  Plus, 
  Minus, 
  PlusCircle, 
  Search, 
  AlertTriangle, 
  RefreshCw, 
  Truck,
  Trash2,
  X,
  Edit
} from 'lucide-react';

interface InventoryProps {
  darkMode: boolean;
  onRefreshBadge: () => void;
}

export default function Inventory({ darkMode, onRefreshBadge }: InventoryProps) {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState('');

  // Form Fields
  const [medicineName, setMedicineName] = useState('');
  const [quantity, setQuantity] = useState('100');
  const [reorderLevel, setReorderLevel] = useState('15');
  const [supplier, setSupplier] = useState('');

  const fetchStockList = async () => {
    try {
      setLoading(true);
      const res = await api.getInventory();
      setInventory(res);
      onRefreshBadge(); // Synchronise badge count
    } catch (err) {
      console.error("Stock fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStockList();
  }, []);

  const handleQuickAdjust = async (id: string, currentQty: number, delta: number) => {
    const updatedQty = Math.max(0, currentQty + delta);
    try {
      await api.updateInventoryItem(id, { quantity: updatedQty });
      // Inline state update for smooth lag-free adjustment
      setInventory(prev => prev.map(item => 
        item.medicine_id === id ? { ...item, quantity: updatedQty } : item
      ));
      onRefreshBadge();
    } catch (err) {
      console.error("Adjust error:", err);
    }
  };

  const openAddModal = () => {
    setIsEditing(false);
    setSelectedId('');
    setMedicineName('');
    setQuantity('100');
    setReorderLevel('15');
    setSupplier('');
    setShowModal(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setIsEditing(true);
    setSelectedId(item.medicine_id);
    setMedicineName(item.medicine_name);
    setQuantity(item.quantity.toString());
    setReorderLevel(item.reorder_level.toString());
    setSupplier(item.supplier);
    setShowModal(true);
  };

  const handleSaveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      medicine_name: medicineName,
      quantity: parseInt(quantity, 10) || 0,
      reorder_level: parseInt(reorderLevel, 10) || 0,
      supplier
    };

    try {
      if (isEditing && selectedId) {
        await api.updateInventoryItem(selectedId, payload);
      } else {
        await api.createInventoryItem(payload);
      }
      setShowModal(false);
      fetchStockList();
    } catch (err) {
      alert("Failed to save stock remedy.");
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (confirm("Are you sure you want to delete this remedy from the inventory ledger?")) {
      try {
        await api.deleteInventoryItem(id);
        fetchStockList();
      } catch (err) {
        alert("Failed to remove item.");
      }
    }
  };

  const filteredInventory = inventory.filter(item => 
    item.medicine_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">
      {/* Clinic Header Block */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-slate-100">Medicine & Remedy Inventory</h1>
          <p className="text-slate-400 text-xs mt-1">Audit stock quantities of mother tinctures and potencies, track supplier allocations, and config reorder triggers.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-bold text-xs transition-colors shadow-md shadow-teal-500/10 cursor-pointer"
          >
            <PlusCircle size={14} />
            <span>Add Remedy Stock</span>
          </button>

          <button
            onClick={fetchStockList}
            className={`h-10 w-10 border rounded-xl flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
              darkMode ? 'border-slate-800 text-slate-205' : 'border-slate-150 text-slate-650'
            }`}
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </section>

      {/* Quick Search */}
      <section className={`p-4 rounded-2xl border ${
        darkMode ? 'bg-slate-850 border-slate-800' : 'bg-white border-slate-150'
      }`}>
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-2.5 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search stock by remedy name or supplier details..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-11 pr-4 py-2 text-xs font-semibold rounded-xl focus:outline-none transition-all border ${
              darkMode 
                ? 'bg-slate-800 border-slate-700 text-slate-100 focus:border-teal-500' 
                : 'bg-slate-50 border-slate-150 text-slate-800 focus:bg-white focus:border-teal-500'
            }`}
          />
        </div>
      </section>

      {/* Grid inventory list */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-slate-400 font-medium">
            <div className="h-6 w-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Stock ledger syncing...
          </div>
        ) : filteredInventory.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-450">
            No remedies logged matching the querying string.
          </div>
        ) : (
          filteredInventory.map(item => {
            const isLowStock = item.quantity <= item.reorder_level;
            return (
              <div 
                key={item.medicine_id}
                className={`p-5 rounded-3xl border flex flex-col justify-between transition-all hover:shadow-md ${
                  isLowStock 
                    ? 'border-rose-200 dark:border-rose-900 bg-rose-50/10 dark:bg-rose-950/10' 
                    : darkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="font-mono text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-550 dark:text-slate-400 px-2 py-0.5 rounded-md">
                      {item.medicine_id}
                    </span>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => openEditModal(item)}
                        className="p-1 text-slate-400 hover:text-teal-600 rounded"
                      >
                        <Edit size={12} />
                      </button>
                      <button 
                        onClick={() => handleDeleteItem(item.medicine_id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-black text-sm block truncate text-slate-800 dark:text-slate-100">{item.medicine_name}</h3>
                  
                  {/* Supplier details info */}
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 mt-2 font-semibold">
                    <Truck size={12} className="shrink-0 text-slate-400" />
                    <span className="truncate">{item.supplier}</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between items-center mb-3 text-xs font-bold text-slate-450 dark:text-slate-400">
                    <span>Reorder Level: {item.reorder_level}</span>
                    <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100">Qty: {item.quantity}</span>
                  </div>

                  {/* Quick Deduct / Add stock levels buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleQuickAdjust(item.medicine_id, item.quantity, -1)}
                      className={`flex-1 py-1 px-2.5 rounded-lg border-2 border-slate-150 dark:border-slate-800 text-[10px] font-black uppercase text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 active:scale-95 transition-all cursor-pointer flex justify-center items-center gap-1.5`}
                    >
                      <Minus size={10} />
                      <span>Dispense</span>
                    </button>

                    <button
                      onClick={() => handleQuickAdjust(item.medicine_id, item.quantity, 5)}
                      className={`flex-1 py-1 px-2.5 rounded-lg bg-teal-500 text-white hover:bg-teal-600 font-extrabold text-[10px] text-center uppercase shadow-sm cursor-pointer flex justify-center items-center gap-1.5`}
                    >
                      <Plus size={10} />
                      <span>Restock</span>
                    </button>
                  </div>
                </div>

                {isLowStock && (
                  <div className="mt-3 py-1 px-2 rounded-lg bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-950 flex items-center gap-1 text-[9px] text-rose-500 font-black tracking-wider uppercase">
                    <AlertTriangle size={10} />
                    <span>Low Stock Hazard</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* FORM DIALOG POPUP FORM */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border flex flex-col ${
            darkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'
          }`}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">{isEditing ? "Edit stock item" : "Add Stock Remedy item"}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Define reorder parameters and details.</p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveStock} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Remedy / Medicine Name *</label>
                <input
                  type="text"
                  required
                  value={medicineName}
                  onChange={(e) => setMedicineName(e.target.value)}
                  placeholder="e.g. Arsenicum Album 30"
                  className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                    darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Reorder Threshold *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={reorderLevel}
                    onChange={(e) => setReorderLevel(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Preferred Supplier Name *</label>
                <input
                  type="text"
                  required
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  placeholder="Dr. Reckeweg Imports"
                  className={`w-full px-3 py-2 rounded-xl focus:outline-none border ${
                    darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className={`px-4 py-2 rounded-xl font-bold border ${
                    darkMode 
                      ? 'bg-slate-800 border-slate-700 hover:bg-slate-750 text-slate-300' 
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-650'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Confirm Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

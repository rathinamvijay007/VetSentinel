import React from 'react';
import { Package, AlertTriangle, CheckCircle2, Plus } from 'lucide-react';
import { mockInventory } from '../data/mockData';
import { useToast } from '../context/ToastContext';

export const InventoryPage = () => {
  const { addToast } = useToast();

  const handleRequestStock = (item) => {
    addToast(`Requisition request submitted for ${item.name} to District Medical Stores.`, 'info');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Veterinary Medicine & Vaccine Inventory</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track available vaccines, antibiotics, emergency serums, and automated stock requisitions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockInventory.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-xs text-slate-900">{item.name}</h3>
              <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${item.status === 'OUT_OF_STOCK' ? 'bg-red-600 text-white' : item.status === 'LOW_STOCK' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-100 text-emerald-800'}`}>
                {item.status}
              </span>
            </div>

            <div className="text-2xl font-black text-slate-900">
              {item.quantity} <span className="text-xs font-normal text-slate-500">{item.unit}</span>
            </div>

            <button
              onClick={() => handleRequestStock(item)}
              className="w-full py-2 bg-slate-100 hover:bg-[#012d1d] text-slate-800 hover:text-white font-bold text-xs rounded-xl border border-slate-200 transition-all"
            >
              REQUISITION STOCK
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

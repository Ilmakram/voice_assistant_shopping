import React from 'react';
import { Trash2, CheckCircle2, Circle } from 'lucide-react';

export default function ShoppingList({ items, isLoading, onToggle, onDelete }) {
  if (isLoading) {
    return <div className="p-6 text-center text-gray-500">Loading your items…</div>
  }
  if (!items.length) {
    return <div className="p-6 text-center text-gray-500">Your shopping list is empty. Start by speaking or typing!</div>
  }
  return (
    <ul className="space-y-2">
      {items.map(item => (
        <li key={item.id} className="bg-white/80 backdrop-blur rounded-xl shadow border border-gray-100 p-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => onToggle(item.id)} className="text-blue-600">
              {item.completed ? <CheckCircle2 /> : <Circle />}
            </button>
            <img src={item.image_url} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
            <div>
              <div className={`font-semibold ${item.completed ? 'line-through text-gray-400' : ''}`}>{item.quantity} × {item.name}</div>
              <div className="text-xs text-gray-500 capitalize">{item.category}</div>
            </div>
          </div>
          <button onClick={() => onDelete(item.id)} className="text-red-500 hover:text-red-600">
            <Trash2 />
          </button>
        </li>
      ))}
    </ul>
  );
}

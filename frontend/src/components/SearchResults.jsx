import React from 'react';

export default function SearchResults({ results, onAdd, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-xl w-full">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xl font-bold">Search Results</h3>
          <button className="text-gray-500 hover:text-gray-700" onClick={onClose}>Close</button>
        </div>
        {(!results || !results.length) ? (
          <div className="text-gray-500">No items found.</div>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {results.map((it, idx) => (
              <li key={idx} className="border rounded-xl p-3">
                <div className="flex gap-3">
                  <img src={it.image_url} className="w-16 h-16 rounded-lg object-cover" />
                  <div className="flex-1">
                    <div className="font-semibold">{it.name}</div>
                    <div className="text-xs text-gray-500 capitalize">{it.brand} • {it.size} • {it.category}</div>
                    <div className="text-sm font-medium mt-1">₹{it.price}</div>
                  </div>
                </div>
                <button className="mt-3 w-full bg-blue-600 text-white rounded-lg py-2" onClick={() => onAdd(it)}>Add</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

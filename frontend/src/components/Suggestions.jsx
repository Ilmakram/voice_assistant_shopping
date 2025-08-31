import React, { useEffect, useState } from 'react';

export default function Suggestions({ items, onSuggest }) {
  const [data, setData] = useState({ seasonal: [], substitutes: [] });

  useEffect(() => {
    fetch("http://localhost:5000/suggestions").then(r => r.json()).then(setData).catch(()=>{});
  }, []);

  const last = items.slice(0, 6).map(i => i.name.toLowerCase());
  const subs = (data.substitutes || []).filter(s => last.includes((s.from || '').toLowerCase()));

  return (
    <div className="mb-4">
      {!!(data.seasonal && data.seasonal.length) && (
        <div className="mb-2">
          <div className="text-sm text-gray-600 mb-2">🌤️ Seasonal picks</div>
          <div className="flex gap-2 flex-wrap">
            {data.seasonal.map((s, idx) => (
              <button key={idx} onClick={() => onSuggest(s.name)} className="px-3 py-1 rounded-full bg-white border text-sm shadow hover:bg-blue-50">
                {s.name}
              </button>
            ))}
          </div>
        </div>
      )}
      {!!subs.length && (
        <div>
          <div className="text-sm text-gray-600 mb-2">🔁 Substitutes</div>
          <div className="flex gap-2 flex-wrap">
            {subs.map((s, idx) => (
              <button key={idx} onClick={() => onSuggest(s.to)} className="px-3 py-1 rounded-full bg-white border text-sm shadow hover:bg-purple-50">
                {s.to}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

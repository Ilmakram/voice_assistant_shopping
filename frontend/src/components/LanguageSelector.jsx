import React from 'react';

export default function LanguageSelector({ setLang, currentLang, onClose }) {
  const langs = [
    { code: 'en-US', name: 'English (US)' },
    { code: 'en-IN', name: 'English (India)' },
    { code: 'hi-IN', name: 'Hindi (India)' }
  ];
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl p-4 w-80">
        <h3 className="font-bold text-lg mb-2">Choose Language</h3>
        <ul className="space-y-2">
          {langs.map(l => (
            <li key={l.code}>
              <label className="flex items-center gap-2">
                <input type="radio" name="lang" value={l.code}
                  checked={currentLang === l.code}
                  onChange={() => setLang(l.code)} />
                <span>{l.name}</span>
              </label>
            </li>
          ))}
        </ul>
        <button className="mt-4 px-3 py-2 rounded-lg bg-blue-600 text-white" onClick={onClose}>Close</button>
      </div>
    </div>
  )
}

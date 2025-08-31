import React from 'react';

export default function Onboarding({ onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full">
        <h2 className="text-2xl font-extrabold mb-2">Welcome to Voice Shopper</h2>
        <p className="text-gray-600 mb-4">
          Use your voice to add, remove, or search items. Try: <em>“Add two apples”</em>, 
          <em> “Remove milk”</em>, <em>“Find rice under 200”</em>, or <em>“Read my list.”</em>
        </p>
        <button className="px-4 py-2 rounded-lg bg-blue-600 text-white" onClick={onClose}>Let’s go</button>
      </div>
    </div>
  )
}

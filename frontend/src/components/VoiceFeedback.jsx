import React from 'react';

export default function VoiceFeedback({ isListening, transcript, isProcessing }) {
  return (
    <div className="mb-4">
      {isListening && (
        <div className="text-blue-600 text-sm">🎙️ Listening…</div>
      )}
      {transcript && (
        <div className="text-gray-700 text-sm">Heard: <span className="font-medium">{transcript}</span></div>
      )}
      {isProcessing && (
        <div className="text-purple-600 text-sm">🤖 Understanding your command…</div>
      )}
    </div>
  )
}

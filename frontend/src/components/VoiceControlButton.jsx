import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Loader2, AlertTriangle } from 'lucide-react';

export default function VoiceControlButton({ isListening, onStart, onStop, onResult, lang, isProcessing, onError }) {
  const recognitionRef = useRef(null);
  const isSupported = typeof window !== 'undefined' && 'webkitSpeechRecognition' in window;

  useEffect(() => {
    if (!isSupported) {
      onError && onError('unsupported');
      return;
    }
    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = lang;

    recognition.onstart = onStart;
    recognition.onend = onStop;
    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      onError && onError(event.error);
      onStop && onStop();
    };
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult && onResult(transcript);
    };

    recognitionRef.current = recognition;
    return () => recognitionRef.current?.stop();
  }, [lang]);

  const handleToggleListen = () => {
    if (!isSupported) return;
    if (isListening) recognitionRef.current?.stop();
    else {
      try { recognitionRef.current?.start(); }
      catch (e) { console.error("Error starting recognition:", e); onError && onError('start-error'); }
    }
  };

  if (!isSupported) {
    return (
      <div className="relative">
        <motion.div className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg bg-gray-400 text-white cursor-not-allowed">
          <AlertTriangle className="w-8 h-8" />
        </motion.div>
        <motion.p className="absolute -top-12 left-1/2 -translate-x-1/2 text-sm text-gray-600 whitespace-nowrap bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm">
          Voice not supported
        </motion.p>
      </div>
    );
  }

  return (
    <div className="relative">
      <motion.button
        onClick={handleToggleListen}
        disabled={isProcessing}
        className={`w-20 h-20 rounded-full flex items-center justify-center shadow-2xl focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all duration-300 ${
          isListening 
            ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white' 
            : isProcessing
            ? 'bg-gray-400 text-white cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700'
        }`}
        whileHover={!isProcessing ? { scale: 1.1 } : {}}
        whileTap={!isProcessing ? { scale: 0.95 } : {}}
        animate={isListening ? { 
          boxShadow: ["0 0 0 0 rgba(59, 130, 246, 0.7)","0 0 0 20px rgba(59, 130, 246, 0)"]
        } : {}}
        transition={isListening ? { duration: 1.5, repeat: Infinity, ease: "easeOut" } : { duration: 0.2 }}
      >
        {isProcessing ? <Loader2 className="w-8 h-8 animate-spin" /> : isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
      </motion.button>
      <motion.p className="absolute -top-12 left-1/2 -translate-x-1/2 text-sm text-gray-600 whitespace-nowrap bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm"
        animate={{ opacity: isListening || isProcessing ? 0 : 1 }} transition={{ duration: 0.3 }}>
        {isProcessing ? "Processing..." : isListening ? "Listening..." : "Tap to speak"}
      </motion.p>
    </div>
  );
}

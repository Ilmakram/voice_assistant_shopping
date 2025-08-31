import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import VoiceControlButton from '../components/VoiceControlButton.jsx';
import ShoppingList from '../components/ShoppingList.jsx';
import LanguageSelector from '../components/LanguageSelector.jsx';
import Onboarding from '../components/Onboarding.jsx';
import Suggestions from '../components/Suggestions.jsx';
import VoiceFeedback from '../components/VoiceFeedback.jsx';
import SearchResults from '../components/SearchResults.jsx';
import { getItemImageUrl } from '../components/imageHelper';

function useToast() {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2500);
    return () => clearTimeout(t);
  }, [msg]);
  const Toast = () => msg ? <div className="toast">{msg}</div> : null;
  return { toast: (m) => setMsg(m), Toast };
}

export default function ShoppingPage() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('items');
    return saved ? JSON.parse(saved) : [];
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lang, setLang] = useState('en-IN');
  const [showLangSelector, setShowLangSelector] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem('hasSeenOnboarding'));
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);

  const { toast, Toast } = useToast();

  useEffect(() => {
    localStorage.setItem('items', JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((itemData) => {
    const newItem = { ...itemData, id: crypto.randomUUID() };
    setItems(prev => [newItem, ...prev]);
  }, []);

  const removeItem = useCallback((id) => {
    setItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const removeItemByName = useCallback((name) => {
    const found = items.find(i => i.name.toLowerCase() === name.toLowerCase());
    if (found) removeItem(found.id);
    else toast(`Couldn't find “${name}” on your list.`);
  }, [items]);

  const clearList = useCallback(() => setItems([]), []);

  const readList = useCallback(() => {
    const itemNames = items.filter(i => !i.completed).map(i => `${i.quantity} ${i.name}`).join(', ');
    const textToSpeak = itemNames ? `You have ${itemNames} on your list.` : "Your shopping list is empty.";
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
    toast(textToSpeak);
  }, [items, lang]);

  const performSearch = useCallback(async (criteria) => {
    try {
      const resp = await fetch('http://localhost:5000/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ criteria })
      });
      const data = await resp.json();
      const results = (data.items || []).map(item => ({ ...item, image_url: getItemImageUrl(item.name, item.category) }));
      setSearchResults(results);
      setShowSearch(true);
      toast(`Found ${results.length} items.`);
    } catch (e) {
      toast("Search failed. Is the backend running?");
    }
  }, []);

  const handleCommand = useCallback(async (command) => {
    switch (command.action) {
      case 'add':
        (command.items || []).forEach(item => {
          addItem({
            name: item.name,
            quantity: item.quantity || 1,
            category: item.category || 'other',
            brand: item.brand || null,
            size: item.size || null,
            price: item.price || null,
            image_url: getItemImageUrl(item.name, item.category || 'other'),
            completed: false
          });
        });
        toast(`Added: ${(command.items || []).map(i => i.name).join(', ')}`);
        break;
      case 'remove':
        (command.items || []).forEach(item => removeItemByName(item.name));
        toast(`Removed: ${(command.items || []).map(i => i.name).join(', ')}`);
        break;
      case 'clear':
        clearList();
        toast("List cleared.");
        break;
      case 'search':
        await performSearch(command.search_criteria || {});
        break;
      case 'read':
        readList();
        break;
      default:
        toast("I didn't get that.");
    }
  }, [addItem, removeItemByName, clearList, performSearch, readList]);

  const processVoiceCommand = useCallback(async (text) => {
    if (!text) return;
    setTranscript(text);
    setIsProcessing(true);
    try {
      const resp = await fetch('http://localhost:5000/nlp/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      const result = await resp.json();
      if (result && result.action) await handleCommand(result);
      else toast("Try again?");
    } catch (e) {
      toast("Could not understand. Is the backend running?");
    } finally {
      setTranscript('');
      setIsProcessing(false);
    }
  }, [handleCommand]);

  const addSearchResult = useCallback((searchItem) => {
    addItem({ ...searchItem, quantity: 1, completed: false });
    setShowSearch(false);
    toast(`${searchItem.name} added to your list.`);
  }, [addItem]);

  const toggleItem = useCallback((id) => {
    setItems(prev => prev.map(i => (i.id === id ? { ...i, completed: !i.completed } : i)));
  }, []);

  const handleOnboardingClose = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    setShowOnboarding(false);
  };

  const handleSpeechError = useCallback((error) => {
    const map = {
      'not-allowed': "Microphone access denied. Allow it in your browser settings.",
      'service-not-allowed': "Microphone access denied. Allow it in your browser settings.",
      'unsupported': "Your browser doesn't support voice recognition. Try Chrome.",
      'network': "Network error during voice recognition.",
      'no-speech': "No speech detected. Try again.",
      'start-error': "Could not start recognition. Try again."
    };
    toast(map[error] || "Voice error. Try again.");
  }, []);

  return (
    <div className="min-h-screen w-full">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply blur-xl opacity-30 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-100 rounded-full mix-blend-multiply blur-xl opacity-30 animate-pulse"></div>
      </div>

      <div className="container mx-auto max-w-2xl p-4 sm:p-6 relative z-10">
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">🛒</span>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Voice Shopper</h1>
              <p className="text-sm text-gray-500">Smart shopping with voice commands</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowOnboarding(true)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-white/80 rounded-full transition-all shadow-sm">ℹ️</button>
            <button onClick={() => setShowLangSelector(true)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-white/80 rounded-full transition-all shadow-sm">🌐</button>
          </div>
        </header>

        <main className="pb-32">
          <AnimatePresence>{showOnboarding && <Onboarding onClose={handleOnboardingClose} />}</AnimatePresence>
          <VoiceFeedback isListening={isListening} transcript={transcript} isProcessing={isProcessing} />
          <Suggestions items={items} onSuggest={(name) => addItem({ name, quantity: 1, category: 'other', image_url: getItemImageUrl(name, 'other'), completed: false })} />
          <AnimatePresence>
            {showSearch && <SearchResults results={searchResults} onAdd={addSearchResult} onClose={() => setShowSearch(false)} />}
          </AnimatePresence>
          <ShoppingList items={items} isLoading={isLoading} onToggle={toggleItem} onDelete={removeItem} />
        </main>
      </div>

      <footer className="fixed bottom-0 left-0 right-0 p-4 flex flex-col items-center justify-center pointer-events-none">
        <div className="w-full max-w-2xl flex justify-center pointer-events-auto">
          <VoiceControlButton
            isListening={isListening}
            onStart={() => setIsListening(true)}
            onStop={() => setIsListening(false)}
            onResult={processVoiceCommand}
            lang={lang}
            isProcessing={isProcessing}
            onError={handleSpeechError}
          />
        </div>
      </footer>

      <AnimatePresence>{showLangSelector && <LanguageSelector setLang={setLang} currentLang={lang} onClose={() => setShowLangSelector(false)} />}</AnimatePresence>
      <Toast />
    </div>
  );
}

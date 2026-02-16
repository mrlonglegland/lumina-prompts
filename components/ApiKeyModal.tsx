import React, { useState } from 'react';
import { KeyIcon } from './Icons';

interface ApiKeyModalProps {
  apiKey: string;
  setApiKey: (key: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ apiKey, setApiKey, isOpen, onClose }) => {
  const [inputVal, setInputVal] = useState(apiKey);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl transform transition-all scale-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-indigo-500/10 rounded-full">
            <KeyIcon className="w-6 h-6 text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Gemini API Key</h2>
        </div>
        
        <p className="text-slate-400 text-sm mb-4">
          To generate prompts, this app requires a Google Gemini API key. Your key is stored locally in your browser session.
        </p>

        <input
          type="password"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Paste your AI Studio key here"
          className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-3 mb-6 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
        />

        <div className="flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => {
              setApiKey(inputVal);
              onClose();
            }}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors"
          >
            Save Key
          </button>
        </div>
        
        <div className="mt-4 pt-4 border-t border-slate-700/50">
           <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
             Get a free key from Google AI Studio &rarr;
           </a>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { generatePrompt } from './services/geminiService';
import { STYLES_LIST, DetailLevel } from './types';
import { SparklesIcon, CopyIcon, SettingsIcon, RefreshIcon, CheckIcon } from './components/Icons';
import { ApiKeyModal } from './components/ApiKeyModal';

const App = () => {
  // State
  const [apiKey, setApiKey] = useState('');
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  
  const [keywords, setKeywords] = useState('');
  const [useTriggers, setUseTriggers] = useState(false);
  const [triggerWords, setTriggerWords] = useState('');
  const [selectedStyles, setSelectedStyles] = useState<string[]>(['Cinematic']);
  const [detailLevel, setDetailLevel] = useState<DetailLevel>('medium');
  
  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState('Ready');
  const [hasCopied, setHasCopied] = useState(false);

  // Load API key from local storage if exists
  useEffect(() => {
    const storedKey = localStorage.getItem('gemini_api_key');
    if (storedKey) setApiKey(storedKey);
    else setIsKeyModalOpen(true);
  }, []);

  // Save API key when updated
  const handleSaveKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
  };

  const toggleStyle = (styleValue: string) => {
    setSelectedStyles(prev => 
      prev.includes(styleValue) 
        ? prev.filter(s => s !== styleValue)
        : [...prev, styleValue]
    );
  };

  const handleGenerate = async () => {
    if (!keywords.trim()) {
      setStatus('Error: Keywords required');
      return;
    }
    if (!apiKey) {
      setIsKeyModalOpen(true);
      return;
    }

    setIsGenerating(true);
    setStatus('Thinking...');
    
    try {
      const result = await generatePrompt({
        keywords,
        triggerWords,
        useTriggers,
        styles: selectedStyles,
        detailLevel,
        apiKey
      });
      setGeneratedPrompt(result);
      setStatus('Prompt Generated');
    } catch (error: any) {
      setStatus(`Error: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedPrompt) return;
    navigator.clipboard.writeText(generatedPrompt);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  };

  // Helper to render prompt sections cleanly if markdown format is strictly followed
  const renderPromptOutput = () => {
    if (!generatedPrompt) return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4 opacity-60">
        <SparklesIcon className="w-16 h-16" />
        <p>Your creative prompt will appear here</p>
      </div>
    );

    // Split by headers (## Title:)
    const sections = generatedPrompt.split(/##\s+/).filter(Boolean);

    return (
      <div className="space-y-6">
        {sections.map((sec, idx) => {
          const [title, ...content] = sec.split(':');
          if (!content.length) return <p key={idx} className="whitespace-pre-wrap">{sec}</p>;
          
          return (
            <div key={idx} className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
              <h3 className="text-indigo-400 font-bold uppercase text-xs tracking-wider mb-2">{title.trim()}</h3>
              <div className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">
                {content.join(':').trim()}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-indigo-500/30">
      <ApiKeyModal 
        apiKey={apiKey} 
        setApiKey={handleSaveKey} 
        isOpen={isKeyModalOpen} 
        onClose={() => setIsKeyModalOpen(false)} 
      />

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-2 rounded-lg">
              <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Lumina Prompts
            </h1>
          </div>
          <button 
            onClick={() => setIsKeyModalOpen(true)}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
            title="API Settings"
          >
            <SettingsIcon className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Controls */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Step 1: Keywords */}
            <div className="glass-panel rounded-2xl p-6">
              <label className="block text-sm font-semibold text-slate-300 mb-3">
                1. Main Keywords
              </label>
              <textarea
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="e.g., sunset, ocean, mysterious woman, silk dress..."
                className="w-full h-32 bg-slate-900/80 border border-slate-700 rounded-xl p-4 text-slate-200 placeholder-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:outline-none transition-all resize-none"
              />
            </div>

            {/* Step 2: Trigger Words */}
            <div className="glass-panel rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-semibold text-slate-300">
                  2. Optional Triggers
                </label>
                <div className="flex items-center h-5">
                  <input
                    id="triggers-toggle"
                    type="checkbox"
                    checked={useTriggers}
                    onChange={(e) => setUseTriggers(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 bg-slate-800 border-slate-600 rounded focus:ring-indigo-500 focus:ring-2"
                  />
                  <label htmlFor="triggers-toggle" className="ml-2 text-xs text-slate-400 select-none">
                    Enable
                  </label>
                </div>
              </div>
              <input
                type="text"
                disabled={!useTriggers}
                value={triggerWords}
                onChange={(e) => setTriggerWords(e.target.value)}
                placeholder="e.g., masterpiece, 8k, ultra detailed"
                className={`w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-600 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${!useTriggers ? 'opacity-50 cursor-not-allowed' : ''}`}
              />
            </div>

            {/* Step 3: Styles */}
            <div className="glass-panel rounded-2xl p-6">
              <label className="block text-sm font-semibold text-slate-300 mb-3">
                3. Style & Tone
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto custom-scrollbar pr-1">
                {STYLES_LIST.map((style) => {
                  const isSelected = selectedStyles.includes(style.value);
                  return (
                    <button
                      key={style.id}
                      onClick={() => toggleStyle(style.value)}
                      className={`text-xs font-medium px-3 py-2 rounded-lg border transition-all duration-200 text-left truncate
                        ${isSelected 
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                          : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                        }`}
                    >
                      {style.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Detail Level */}
            <div className="glass-panel rounded-2xl p-6">
              <label className="block text-sm font-semibold text-slate-300 mb-3">
                4. Complexity
              </label>
              <div className="grid grid-cols-3 gap-2 bg-slate-900/50 p-1 rounded-xl border border-slate-700">
                {(['short', 'medium', 'detailed'] as DetailLevel[]).map((level) => (
                  <button
                    key={level}
                    onClick={() => setDetailLevel(level)}
                    className={`text-xs font-medium py-2 rounded-lg capitalize transition-all
                      ${detailLevel === level 
                        ? 'bg-indigo-600 text-white shadow-md' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className={`w-full py-4 rounded-xl font-bold text-lg text-white shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]
                ${isGenerating 
                  ? 'bg-slate-700 cursor-wait' 
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-indigo-500/25'
                }`}
            >
              {isGenerating ? (
                <div className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <SparklesIcon className="w-5 h-5" />
                  Generate Prompt
                </div>
              )}
            </button>
            <div className="text-xs text-slate-500 text-center font-mono">
              Status: <span className={status.startsWith('Error') ? 'text-red-400' : 'text-emerald-400'}>{status}</span>
            </div>
          </div>

          {/* RIGHT COLUMN: Output */}
          <div className="lg:col-span-7 flex flex-col h-full min-h-[500px]">
             <div className="glass-panel rounded-2xl p-1 flex-1 flex flex-col h-full relative overflow-hidden border-indigo-500/10 shadow-2xl">
                {/* Decoration */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full blur-3xl -z-10" />
                
                <div className="p-4 border-b border-slate-700/50 flex justify-between items-center bg-slate-900/30">
                  <h2 className="font-bold text-slate-200 flex items-center gap-2">
                    Output Result
                  </h2>
                  <div className="flex gap-2">
                    <button 
                       onClick={copyToClipboard}
                       disabled={!generatedPrompt}
                       className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors disabled:opacity-30"
                       title="Copy to clipboard"
                    >
                      {hasCopied ? <CheckIcon className="w-5 h-5 text-emerald-400" /> : <CopyIcon className="w-5 h-5" />}
                    </button>
                    <button 
                       onClick={handleGenerate}
                       disabled={isGenerating || !keywords}
                       className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors disabled:opacity-30"
                       title="Regenerate"
                    >
                      <RefreshIcon className={`w-5 h-5 ${isGenerating ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
                  {renderPromptOutput()}
                </div>
                
                {/* Plain text copy area (hidden visually but useful for copying full text logic if needed, though button handles it) */}
             </div>
             
             <div className="mt-4 text-center">
                <p className="text-xs text-slate-600">
                  Powered by Google Gemini 2.5 Flash • Refined for Midjourney / Stable Diffusion
                </p>
             </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;

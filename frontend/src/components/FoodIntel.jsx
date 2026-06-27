import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import ConfidenceGauge from './UI/ConfidenceGauge';
import EvidenceCard from './UI/EvidenceCard';
import { Search, Link, Image, AlertTriangle, Check, X, ArrowRight, MessageSquare, Loader, Apple } from 'lucide-react';

export default function FoodIntel({ preloadResult, clearPreload }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    if (preloadResult) {
      setResult(preloadResult);
      clearPreload();
    }
  }, [preloadResult]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearInputs = () => {
    setName('');
    setUrl('');
    setImage(null);
    setImagePreview('');
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!name && !url && !image) return;
    
    setLoading(true);
    setResult(null);
    setChatHistory([]);
    
    try {
      const data = await api.evaluateFood({ name, url, image });
      setResult(data);
    } catch (err) {
      console.error(err);
      alert(err.message || 'Verification failed. Make sure server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleFollowup = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim() || !result) return;
    
    const userMsg = chatMessage;
    setChatMessage('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatLoading(true);
    
    try {
      const contextStr = `${result.name} Ingredients: ${result.ingredients?.join(', ')}. Health Score: ${result.health_score}`;
      const res = await api.conversationalFollowup({
        module: 'food',
        query: result.name,
        message: userMsg,
        contextStr: contextStr
      });
      setChatHistory(prev => [...prev, { role: 'assistant', text: res.reply }]);
    } catch (err) {
      console.error(err);
      setChatHistory(prev => [...prev, { role: 'assistant', text: 'Sorry, I encountered an error.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const getHealthScoreColor = (score) => {
    if (score >= 70) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 50) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Search Console */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-bold font-outfit text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <Apple className="w-5 h-5 text-emerald-500" />
          Food & Nutrition Intelligence Console
        </h2>
        <form onSubmit={handleSearch} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search food (e.g. Oat Milk, Nutella)..."
                value={name}
                onChange={(e) => { setName(e.target.value); setUrl(''); setImage(null); setImagePreview(''); }}
                className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
            </div>
            <div className="relative">
              <Link className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="url"
                placeholder="Paste food product URL..."
                value={url}
                onChange={(e) => { setUrl(e.target.value); setName(''); setImage(null); setImagePreview(''); }}
                className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/20 pt-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 cursor-pointer transition-all text-xs font-medium text-slate-600 dark:text-slate-300">
                <Image className="w-4 h-4 text-emerald-500" />
                Upload Nutrition Label / Package Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
              {imagePreview && (
                <div className="relative w-10 h-10 rounded border overflow-hidden">
                  <img src={imagePreview} alt="upload preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={clearInputs}
                    className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-[10px] font-bold"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            <div className="flex gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={clearInputs}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                Clear All
              </button>
              <button
                type="submit"
                disabled={loading || (!name && !url && !image)}
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/20 flex items-center gap-2"
              >
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Evaluate Food'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {loading && (
        <div className="glass-card p-12 flex flex-col items-center justify-center gap-3">
          <Loader className="w-10 h-10 text-emerald-600 dark:text-emerald-400 animate-spin" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Decoding stabilizers and analyzing nutritional balances...
          </p>
        </div>
      )}

      {/* Results View */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main details */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Header info */}
            <div className="glass-card p-6 flex flex-col gap-4">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="text-2xl font-bold font-outfit text-slate-800 dark:text-white">
                    {result.name}
                  </h3>
                  <span className="text-xs text-slate-400 mt-1 block">
                    Serving size: {result.serving_size || '100g'}
                  </span>
                </div>
                <div className={`px-4 py-2 rounded-xl border text-center ${getHealthScoreColor(result.health_score)}`}>
                  <div className="text-[10px] font-bold uppercase tracking-wider">Health Score</div>
                  <div className="text-2xl font-extrabold font-outfit mt-0.5">{result.health_score} / 100</div>
                </div>
              </div>

              {/* Ingredients Block */}
              <div className="border-t border-slate-200/10 pt-4">
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Listed Ingredients
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {result.ingredients?.map((ing, i) => (
                    <span key={i} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 text-slate-700 dark:text-slate-300 text-xs rounded-lg font-medium">
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Hidden Ingredients Detector */}
            {result.hidden_ingredients && result.hidden_ingredients.length > 0 && (
              <div className="glass-card p-6 border-l-4 border-rose-500 bg-rose-500/5">
                <h4 className="text-base font-bold font-outfit text-rose-500 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Hidden Ingredient / Marketing Discrepancies
                </h4>
                <div className="flex flex-col gap-4">
                  {result.hidden_ingredients.map((hi, idx) => (
                    <div key={idx} className="flex flex-col gap-1 text-xs">
                      <div className="font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                        <span>{hi.name}</span>
                        <span className="text-[9px] font-medium bg-rose-100 dark:bg-rose-950 text-rose-500 border border-rose-200/30 px-1 rounded">
                          Claim: {hi.claim}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5">
                        {hi.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ingredient Explainer Table */}
            <div className="glass-card p-6">
              <h4 className="text-lg font-bold font-outfit text-slate-800 dark:text-white mb-3">
                Decoded Ingredient Definitions
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                      <th className="py-2.5 font-bold">Complex Term</th>
                      <th className="py-2.5 font-bold pl-4">Simplified Translation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.ingredient_explanations?.map((exp, i) => (
                      <tr key={i} className="border-b border-slate-100 dark:border-slate-900 hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td className="py-3 font-semibold text-slate-800 dark:text-white">{exp.term}</td>
                        <td className="py-3 pl-4 text-slate-600 dark:text-slate-300 leading-relaxed">{exp.simplified}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Healthier Alternatives */}
            <div className="glass-card p-6">
              <h4 className="text-lg font-bold font-outfit text-slate-800 dark:text-white mb-3">
                Healthier Alternatives Recommended
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.healthier_alternatives?.map((alt, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-200/30 dark:border-slate-800/30 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col gap-1.5">
                    <span className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-500" />
                      {alt.name}
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {alt.benefits}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-6">
            {/* Nutrition Table */}
            <div className="glass-card p-6 flex flex-col gap-4">
              <h4 className="text-base font-bold font-outfit text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800/50 pb-2">
                Nutrition Facts
              </h4>
              <div className="flex flex-col text-xs">
                <div className="flex justify-between border-b border-slate-200/10 py-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Calories</span>
                  <span className="font-extrabold text-slate-800 dark:text-white">{result.calories} kcal</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/10 py-2 pl-2">
                  <span className="text-slate-600 dark:text-slate-400">Total Fat</span>
                  <span className="font-bold text-slate-800 dark:text-white">{result.fat}g</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/10 py-2 pl-4">
                  <span className="text-slate-500">Saturated Fat</span>
                  <span className="text-slate-700 dark:text-slate-300">{result.saturated_fat}g</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/10 py-2 pl-2">
                  <span className="text-slate-600 dark:text-slate-400">Sugar</span>
                  <span className={`font-bold ${result.sugar > 10 ? 'text-rose-500' : 'text-slate-800 dark:text-white'}`}>
                    {result.sugar}g
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200/10 py-2 pl-2">
                  <span className="text-slate-600 dark:text-slate-400">Protein</span>
                  <span className="font-bold text-slate-800 dark:text-white">{result.protein}g</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/10 py-2 pl-2">
                  <span className="text-slate-600 dark:text-slate-400">Fiber</span>
                  <span className="font-bold text-slate-800 dark:text-white">{result.fiber}g</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/10 py-2 pl-2">
                  <span className="text-slate-600 dark:text-slate-400">Sodium</span>
                  <span className="font-bold text-slate-800 dark:text-white">{result.sodium}mg</span>
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-1.5 border-t border-slate-200/10 pt-3 text-[11px] text-slate-500">
                <div><strong>Preservatives:</strong> {result.preservatives}</div>
                <div><strong>Artificial Colors:</strong> {result.artificial_colors}</div>
                <div><strong>Artificial Sweeteners:</strong> {result.artificial_sweeteners}</div>
                <div><strong>Additives:</strong> {result.additives?.join(', ') || 'None'}</div>
              </div>
            </div>

            {/* Dietary Suitability */}
            <div className="glass-card p-6 flex flex-col gap-4">
              <h4 className="text-base font-bold font-outfit text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800/50 pb-2">
                Dietary Suitability
              </h4>
              <div className="flex flex-col gap-4">
                <div>
                  <h5 className="text-xs font-bold text-emerald-500 mb-2 flex items-center gap-1">
                    <Check className="w-4 h-4" />
                    Suitable For
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {result.dietary_suitability?.suitable?.map((item, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-emerald-500/15 text-emerald-500 text-[10px] font-bold rounded">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="text-xs font-bold text-rose-500 mb-2 flex items-center gap-1">
                    <X className="w-4 h-4" />
                    Warnings / Not Suitable
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {result.dietary_suitability?.unsuitable?.map((item, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-rose-500/15 text-rose-500 text-[10px] font-bold rounded">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Explainable AI */}
            <EvidenceCard
              confidenceScore={result.confidence_score}
              evidenceUsed={result.evidence_used}
            />

            {/* Conversational Chat */}
            <div className="glass-card p-6 flex flex-col gap-4">
              <h4 className="text-base font-bold font-outfit text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800/50 pb-2 flex items-center gap-1.5">
                <MessageSquare className="w-5 h-5 text-emerald-500" />
                Ask Health / Diet Questions
              </h4>
              <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-1 border border-slate-200/10 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-900/30">
                <p className="text-[11px] text-slate-400 italic">
                  Ask about diabetic suitability, long-term health concerns, or high blood pressure reactions.
                </p>
                {chatHistory.map((chat, idx) => (
                  <div key={idx} className={`flex flex-col ${chat.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider px-1">
                      {chat.role === 'user' ? 'You' : 'TruthLens Bot'}
                    </span>
                    <div className={`p-2.5 rounded-xl text-xs max-w-[85%] mt-1 ${chat.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none'}`}>
                      {chat.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Loader className="w-3.5 h-3.5 animate-spin" />
                    <span>Cross-referencing databases...</span>
                  </div>
                )}
              </div>
              <form onSubmit={handleFollowup} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Is this safe for high blood pressure?..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatMessage.trim()}
                  className="p-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

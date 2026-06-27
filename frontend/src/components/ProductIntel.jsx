import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import ConfidenceGauge from './UI/ConfidenceGauge';
import EvidenceCard from './UI/EvidenceCard';
import { Search, Link, Image, AlertTriangle, Check, X, ArrowRight, MessageSquare, Loader, Sparkles } from 'lucide-react';

export default function ProductIntel({ preloadResult, clearPreload }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  
  // Follow up state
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
      const data = await api.evaluateProduct({ name, url, image });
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
      const contextStr = `${result.name} ${result.brand} ${result.verdict_reasoning}`;
      const res = await api.conversationalFollowup({
        module: 'product',
        query: result.name,
        message: userMsg,
        contextStr: contextStr
      });
      setChatHistory(prev => [...prev, { role: 'assistant', text: res.reply }]);
    } catch (err) {
      console.error(err);
      setChatHistory(prev => [...prev, { role: 'assistant', text: 'Sorry, I encountered an error answering that.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Verdict style helpers
  const getVerdictStyles = (verdict) => {
    const v = (verdict || '').toLowerCase();
    if (v.includes('caution')) return { bg: 'bg-amber-500/10 text-amber-500 border-amber-500/20', badge: 'bg-amber-500 text-white' };
    if (v.includes('avoid')) return { bg: 'bg-rose-500/10 text-rose-500 border-rose-500/20', badge: 'bg-rose-500 text-white' };
    return { bg: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', badge: 'bg-emerald-500 text-white' };
  };

  const getPriceVerdictClass = (verdict) => {
    const v = (verdict || '').toLowerCase();
    if (v.includes('over')) return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
    if (v.includes('sale') || v.includes('wait')) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
  };

  const getCurrencySymbol = (curr) => {
    const c = (curr || 'INR').toUpperCase();
    if (c === 'USD') return '$';
    if (c === 'EUR') return '€';
    if (c === 'GBP') return '£';
    return '₹';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Search Console */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-bold font-outfit text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-500" />
          Product Intelligence Console
        </h2>
        <form onSubmit={handleSearch} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by Product Name (e.g. Dyson Airwrap)..."
                value={name}
                onChange={(e) => { setName(e.target.value); setUrl(''); setImage(null); setImagePreview(''); }}
                className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
            {/* URL Input */}
            <div className="relative">
              <Link className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="url"
                placeholder="Paste Product URL (Amazon, Nykaa, Myntra)..."
                value={url}
                onChange={(e) => { setUrl(e.target.value); setName(''); setImage(null); setImagePreview(''); }}
                className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/20 pt-4">
            {/* Image Upload Option */}
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 cursor-pointer transition-all text-xs font-medium text-slate-600 dark:text-slate-300">
                <Image className="w-4 h-4 text-indigo-500" />
                Upload Image / Screenshot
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
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 flex items-center gap-2"
              >
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Evaluate Product'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {loading && (
        <div className="glass-card p-12 flex flex-col items-center justify-center gap-3">
          <Loader className="w-10 h-10 text-indigo-600 dark:text-indigo-400 animate-spin" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Scanning reviews database and verifying specs...
          </p>
        </div>
      )}

      {/* Results View */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details and Verdict */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Overview & Buying Verdict */}
            <div className={`glass-card p-6 border ${getVerdictStyles(result.verdict).bg}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {result.brand} • {result.category}
                  </span>
                  <h3 className="text-2xl font-bold font-outfit text-slate-800 dark:text-white mt-1">
                    {result.name}
                  </h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getVerdictStyles(result.verdict).badge}`}>
                  {result.verdict}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-4 leading-relaxed">
                {result.description}
              </p>
              <div className="mt-4 border-t border-slate-200/20 pt-4 flex flex-col gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                <div><strong>Specs:</strong> {result.specifications}</div>
                <div><strong>Materials:</strong> {result.materials}</div>
                <div><strong>Dimensions:</strong> {result.dimensions}</div>
              </div>
              <div className="mt-4 p-4 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-slate-200/10">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-indigo-500" />
                  AI Verdict Reasoning
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {result.verdict_reasoning}
                </p>
              </div>
            </div>

            {/* Price Fairness Card */}
            <div className="glass-card p-6">
              <h4 className="text-lg font-bold font-outfit text-slate-800 dark:text-white mb-4">
                Price Fairness Analysis
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4">
                <div className="p-3 bg-slate-100/50 dark:bg-slate-900/50 rounded-xl border border-slate-200/10">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Current Price</div>
                  <div className="text-base font-extrabold text-slate-800 dark:text-white mt-1">
                    {getCurrencySymbol(result.currency)}{result.price}
                  </div>
                </div>
                <div className="p-3 bg-slate-100/50 dark:bg-slate-900/50 rounded-xl border border-slate-200/10">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Market Avg</div>
                  <div className="text-base font-extrabold text-slate-800 dark:text-white mt-1">
                    {getCurrencySymbol(result.currency)}{result.avg_market_price}
                  </div>
                </div>
                <div className="p-3 bg-slate-100/50 dark:bg-slate-900/50 rounded-xl border border-slate-200/10">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Fair Value</div>
                  <div className="text-base font-extrabold text-slate-800 dark:text-white mt-1">
                    {getCurrencySymbol(result.currency)}{result.expected_fair_price}
                  </div>
                </div>
                <div className="p-3 bg-slate-100/50 dark:bg-slate-900/50 rounded-xl border border-slate-200/10">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Low Price</div>
                  <div className="text-base font-extrabold text-emerald-500 mt-1">
                    {getCurrencySymbol(result.currency)}{result.historical_lowest}
                  </div>
                </div>
                <div className="p-3 bg-slate-100/50 dark:bg-slate-900/50 rounded-xl border border-slate-200/10 col-span-2 sm:col-span-1">
                  <div className="text-[10px] uppercase font-bold text-slate-500">High Price</div>
                  <div className="text-base font-extrabold text-rose-500 mt-1">
                    {getCurrencySymbol(result.currency)}{result.historical_highest}
                  </div>
                </div>
              </div>
              <div className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${getPriceVerdictClass(result.price_verdict)}`}>
                <div className="text-sm font-semibold">
                  Price Recommendation: {result.price_verdict}
                </div>
                <div className="text-xs opacity-80">
                  {result.price > result.expected_fair_price ? 'Paying a premium for brand markups.' : 'Good time to purchase.'}
                </div>
              </div>
            </div>

            {/* Pros and Cons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card p-6 border-l-4 border-emerald-500">
                <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-500 mb-3 flex items-center gap-1.5">
                  <Check className="w-5 h-5" />
                  Pros & Durability
                </h4>
                <ul className="flex flex-col gap-2">
                  {result.pros?.map((pro, i) => (
                    <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
                      <span className="text-emerald-500 mt-0.5">•</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                  <li className="text-xs border-t border-slate-200/10 pt-2 text-slate-500">
                    <strong>Durability:</strong> {result.durability}
                  </li>
                </ul>
              </div>

              <div className="glass-card p-6 border-l-4 border-rose-500">
                <h4 className="text-sm font-bold uppercase tracking-wider text-rose-500 mb-3 flex items-center gap-1.5">
                  <X className="w-5 h-5" />
                  Cons & Repairability
                </h4>
                <ul className="flex flex-col gap-2">
                  {result.cons?.map((con, i) => (
                    <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
                      <span className="text-rose-500 mt-0.5">•</span>
                      <span>{con}</span>
                    </li>
                  ))}
                  <li className="text-xs border-t border-slate-200/10 pt-2 text-slate-500">
                    <strong>Repairability:</strong> {result.repairability}
                  </li>
                </ul>
              </div>
            </div>

            {/* Long term issues card */}
            <div className="glass-card p-6">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Long-Term Ownership Review
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {result.long_term_issues}
              </p>
            </div>
          </div>

          {/* Sidebar: Trust and Dupes */}
          <div className="flex flex-col gap-6">
            {/* Review Trust Score Card */}
            <div className="glass-card p-6 flex flex-col gap-4">
              <h4 className="text-base font-bold font-outfit text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800/50 pb-2">
                Review Integrity Analysis
              </h4>
              <div className="flex justify-around items-center gap-2">
                <ConfidenceGauge score={result.trust_score} label="Trust Score" size={100} />
                <ConfidenceGauge score={result.fake_reviews_percent} label="Fake Reviews" size={100} />
              </div>
              <div className="flex justify-between text-xs px-2 border-t border-slate-200/10 pt-3">
                <span className="text-slate-500">Bot Reviews: {result.bot_generated_percent}%</span>
                <span className="text-slate-500">Sponsored: {result.sponsored_percent}%</span>
              </div>
              <div className="flex flex-col gap-2 mt-2">
                <h5 className="text-xs font-bold text-slate-500 uppercase">Common Complaints</h5>
                <ul className="flex flex-col gap-1.5">
                  {result.most_common_complaints?.map((c, i) => (
                    <li key={i} className="text-xs text-rose-500 flex items-start gap-1">
                      <span className="mt-0.5">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* AI Dupes Recommendation */}
            <div className="glass-card p-6">
              <h4 className="text-base font-bold font-outfit text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800/50 pb-2 mb-4">
                Cheaper AI Dupes Recommended
              </h4>
              <div className="flex flex-col gap-4">
                {result.dupes?.map((dupe, i) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/20 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-800 dark:text-white">{dupe.name}</span>
                      <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-500 text-[10px] font-bold rounded">
                        {dupe.similarity}% Sim
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2 text-xs">
                      <span className="font-extrabold text-slate-700 dark:text-slate-300">Price: ₹{dupe.price}</span>
                      <span className="text-emerald-500 font-semibold">(Saves ₹{dupe.savings})</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200/10 pt-1">
                      <strong>Tradeoff:</strong> {dupe.tradeoffs}
                    </p>
                  </div>
                ))}
                {(!result.dupes || result.dupes.length === 0) && (
                  <p className="text-xs text-slate-500 italic text-center py-4">
                    No budget dupes registered in this tier category.
                  </p>
                )}
              </div>
            </div>

            {/* Explainable AI Footprint */}
            <EvidenceCard
              confidenceScore={result.confidence_score}
              evidenceUsed={result.evidence_used}
              reasons={result.most_loved_features?.map(f => `User Love Factor: ${f}`)}
            />

            {/* Conversational Follow Up */}
            <div className="glass-card p-6 flex flex-col gap-4">
              <h4 className="text-base font-bold font-outfit text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800/50 pb-2 flex items-center gap-1.5">
                <MessageSquare className="w-5 h-5 text-indigo-500" />
                Ask Follow-Up Questions
              </h4>
              <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-1 border border-slate-200/10 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-900/30">
                <p className="text-[11px] text-slate-400 italic">
                  Ask about health concerns, allergen profiles, or how it compares to standard market competitors.
                </p>
                {chatHistory.map((chat, idx) => (
                  <div key={idx} className={`flex flex-col ${chat.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider px-1">
                      {chat.role === 'user' ? 'You' : 'TruthLens Bot'}
                    </span>
                    <div className={`p-2.5 rounded-xl text-xs max-w-[85%] mt-1 ${chat.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none'}`}>
                      {chat.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Loader className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing RAG records...</span>
                  </div>
                )}
              </div>
              <form onSubmit={handleFollowup} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Is this good for thin hair?..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatMessage.trim()}
                  className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl"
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

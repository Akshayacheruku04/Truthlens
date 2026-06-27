import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import ConfidenceGauge from './UI/ConfidenceGauge';
import EvidenceCard from './UI/EvidenceCard';
import { Search, Link, Image, AlertTriangle, Check, X, ArrowRight, MessageSquare, Loader, Heart } from 'lucide-react';

export default function HealthClaims({ preloadResult, clearPreload }) {
  const [claim, setClaim] = useState('');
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
      setClaim(preloadResult.claim || '');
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
    setClaim('');
    setUrl('');
    setImage(null);
    setImagePreview('');
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!claim && !url && !image) return;
    
    setLoading(true);
    setResult(null);
    setChatHistory([]);
    
    try {
      const data = await api.evaluateRemedy({ claim, url, image });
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
      const contextStr = `${result.claim} Status: ${result.status}. Scientific Explanation: ${result.scientific_explanation}`;
      const res = await api.conversationalFollowup({
        module: 'remedies',
        query: result.claim,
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

  const getStatusStyles = (status) => {
    const s = (status || '').toLowerCase();
    if (s.includes('true')) return { badge: 'bg-emerald-500 text-white', border: 'border-emerald-500/20 bg-emerald-500/5', text: 'text-emerald-500' };
    if (s.includes('false')) return { badge: 'bg-rose-500 text-white', border: 'border-rose-500/20 bg-rose-500/5', text: 'text-rose-500' };
    if (s.includes('partial')) return { badge: 'bg-amber-500 text-white', border: 'border-amber-500/20 bg-amber-500/5', text: 'text-amber-500' };
    return { badge: 'bg-slate-500 text-white', border: 'border-slate-500/20 bg-slate-500/5', text: 'text-slate-500' };
  };

  const getStrengthBadge = (strength) => {
    const str = (strength || '').toLowerCase();
    if (str.includes('strong')) return 'bg-emerald-600 text-white';
    if (str.includes('mod')) return 'bg-amber-500 text-white';
    return 'bg-rose-500 text-white';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Search Console */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-bold font-outfit text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <Heart className="w-5 h-5 text-rose-500" />
          Health Claims & Remedies Verification Console
        </h2>
        <form onSubmit={handleSearch} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Ask claim (e.g. Does turmeric cure cancer? Is ashwagandha safe?)..."
                value={claim}
                onChange={(e) => { setClaim(e.target.value); setUrl(''); setImage(null); setImagePreview(''); }}
                className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
              />
            </div>
            <div className="relative">
              <Link className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="url"
                placeholder="Paste claim article or post URL..."
                value={url}
                onChange={(e) => { setUrl(e.target.value); setClaim(''); setImage(null); setImagePreview(''); }}
                className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/20 pt-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 cursor-pointer transition-all text-xs font-medium text-slate-600 dark:text-slate-300">
                <Image className="w-4 h-4 text-rose-500" />
                Upload Remedy Label / Screenshot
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
                disabled={loading || (!claim && !url && !image)}
                className="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-rose-500/20 flex items-center gap-2"
              >
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Evaluate Claim'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {loading && (
        <div className="glass-card p-12 flex flex-col items-center justify-center gap-3">
          <Loader className="w-10 h-10 text-rose-600 dark:text-rose-400 animate-spin" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Querying scientific publication vectors and cross-referencing clinical trials...
          </p>
        </div>
      )}

      {/* Results View */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Status and summary */}
            <div className={`glass-card p-6 border ${getStatusStyles(result.status).border}`}>
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Health Claim Verification Status
                </span>
                <h3 className="text-xl font-extrabold text-slate-800 dark:text-white leading-relaxed">
                  "{result.claim}"
                </h3>
              </div>

              <div className="flex flex-wrap gap-3 mt-4 border-t border-slate-200/10 pt-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Verification:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusStyles(result.status).badge}`}>
                    {result.status}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Evidence Strength:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStrengthBadge(result.evidence_strength)}`}>
                    {result.evidence_strength}
                  </span>
                </div>
              </div>

              <div className="mt-5 p-4 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-slate-200/10">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-rose-500" />
                  Scientific Explanation in Plain English
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {result.scientific_explanation}
                </p>
              </div>
            </div>

            {/* Benefits & Risks side-by-side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card p-6 border-l-4 border-emerald-500">
                <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-500 mb-3 flex items-center gap-1.5">
                  <Check className="w-5 h-5" />
                  Demonstrated Health Benefits
                </h4>
                <ul className="flex flex-col gap-2">
                  {result.benefits?.map((b, i) => (
                    <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
                      <span className="text-emerald-500 mt-0.5">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-card p-6 border-l-4 border-rose-500">
                <h4 className="text-sm font-bold uppercase tracking-wider text-rose-500 mb-3 flex items-center gap-1.5">
                  <X className="w-5 h-5" />
                  Verified Risks & Side Effects
                </h4>
                <ul className="flex flex-col gap-2">
                  {result.risks_and_side_effects?.map((r, i) => (
                    <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
                      <span className="text-rose-500 mt-0.5">•</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Drug Interactions */}
            <div className="glass-card p-6 border-l-4 border-amber-500 bg-amber-500/5">
              <h4 className="text-sm font-bold uppercase tracking-wider text-amber-500 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Potential Drug Interactions
              </h4>
              <ul className="flex flex-col gap-2">
                {result.drug_interactions?.map((item, i) => (
                  <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
                    <span className="text-amber-500 mt-0.5">⚠️</span>
                    <span>{item}</span>
                  </li>
                ))}
                {(!result.drug_interactions || result.drug_interactions.length === 0) && (
                  <li className="text-xs text-slate-500 italic">No significant drug interactions reported.</li>
                )}
              </ul>
            </div>
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-6">
            {/* Confidence Score Card */}
            <div className="glass-card p-6 flex flex-col items-center justify-center gap-2">
              <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2 border-b border-slate-200/10 w-full text-center pb-2">
                Verification Confidence
              </h4>
              <ConfidenceGauge score={result.confidence_score} label="Scientific Confidence" size={120} />
            </div>

            {/* Evidence summary */}
            <div className="glass-card p-6">
              <h4 className="text-base font-bold font-outfit text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800/50 pb-2 mb-3">
                Evidence Summary card
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {result.evidence_cards_summary}
              </p>
            </div>

            {/* Explainable AI Footprint */}
            <EvidenceCard
              confidenceScore={result.confidence_score}
              evidenceUsed={result.evidence_used}
            />

            {/* Conversational follow-up */}
            <div className="glass-card p-6 flex flex-col gap-4">
              <h4 className="text-base font-bold font-outfit text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800/50 pb-2 flex items-center gap-1.5">
                <MessageSquare className="w-5 h-5 text-rose-500" />
                Ask Scientific Follow-Ups
              </h4>
              <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-1 border border-slate-200/10 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-900/30">
                <p className="text-[11px] text-slate-400 italic">
                  Ask about clinical references, dosage safety guidelines, or chemical mechanisms.
                </p>
                {chatHistory.map((chat, idx) => (
                  <div key={idx} className={`flex flex-col ${chat.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider px-1">
                      {chat.role === 'user' ? 'You' : 'TruthLens Bot'}
                    </span>
                    <div className={`p-2.5 rounded-xl text-xs max-w-[85%] mt-1 ${chat.role === 'user' ? 'bg-rose-600 text-white rounded-tr-none' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none'}`}>
                      {chat.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Loader className="w-3.5 h-3.5 animate-spin" />
                    <span>Searching PubMed publications...</span>
                  </div>
                )}
              </div>
              <form onSubmit={handleFollowup} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Is it safe for pregnant women?..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatMessage.trim()}
                  className="p-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl"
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

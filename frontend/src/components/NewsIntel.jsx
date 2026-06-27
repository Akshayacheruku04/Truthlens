import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import ConfidenceGauge from './UI/ConfidenceGauge';
import EvidenceCard from './UI/EvidenceCard';
import { Search, Link, Image, AlertTriangle, Check, X, ArrowRight, MessageSquare, Loader, Shield } from 'lucide-react';

export default function NewsIntel({ preloadResult, clearPreload }) {
  const [headline, setHeadline] = useState('');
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
      setHeadline(preloadResult.headline || '');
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
    setHeadline('');
    setUrl('');
    setImage(null);
    setImagePreview('');
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!headline && !url && !image) return;
    
    setLoading(true);
    setResult(null);
    setChatHistory([]);
    
    try {
      const data = await api.evaluateNews({ headline, url, image });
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
      const contextStr = `${result.headline} Truth Score: ${result.truth_score}%. Fact Check Summary: ${result.explanation_summary}`;
      const res = await api.conversationalFollowup({
        module: 'news',
        query: result.headline,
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

  const getCredibilityClass = (credibility) => {
    const c = (credibility || '').toLowerCase();
    if (c.includes('high')) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (c.includes('med')) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
  };

  const getTruthScoreColor = (score) => {
    if (score >= 75) return 'border-emerald-500/20 bg-emerald-500/5';
    if (score >= 40) return 'border-amber-500/20 bg-amber-500/5';
    return 'border-rose-500/20 bg-rose-500/5';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Search Console */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-bold font-outfit text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-indigo-500" />
          News & Media Intelligence Console
        </h2>
        <form onSubmit={handleSearch} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Paste news headline (e.g. Scientists cure diabetes)..."
                value={headline}
                onChange={(e) => { setHeadline(e.target.value); setUrl(''); setImage(null); setImagePreview(''); }}
                className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
            <div className="relative">
              <Link className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="url"
                placeholder="Paste news article URL / Social post URL..."
                value={url}
                onChange={(e) => { setUrl(e.target.value); setHeadline(''); setImage(null); setImagePreview(''); }}
                className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/20 pt-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 cursor-pointer transition-all text-xs font-medium text-slate-600 text-slate-600 dark:text-slate-300">
                <Image className="w-4 h-4 text-indigo-500" />
                Upload News / Social Media Screenshot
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
                disabled={loading || (!headline && !url && !image)}
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 flex items-center gap-2"
              >
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Analyze News'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {loading && (
        <div className="glass-card p-12 flex flex-col items-center justify-center gap-3">
          <Loader className="w-10 h-10 text-indigo-600 dark:text-indigo-400 animate-spin" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Scanning fact-checking networks and measuring sensationalist indicators...
          </p>
        </div>
      )}

      {/* Results View */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Main Fact Card */}
            <div className={`glass-card p-6 border ${getTruthScoreColor(result.truth_score)}`}>
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Headline Under Review
                </span>
                <h3 className="text-xl font-extrabold text-slate-800 dark:text-white leading-relaxed">
                  "{result.headline}"
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-4 border-t border-slate-200/10 pt-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Source:</span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {result.source || 'Social Media / Viral Thread'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Source Credibility:</span>
                  <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${getCredibilityClass(result.credibility_rating)}`}>
                    {result.credibility_rating}
                  </span>
                </div>
              </div>

              <div className="mt-5 p-4 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-slate-200/10">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-indigo-500" />
                  Fact-Check Summary & Verdict
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {result.explanation_summary}
                </p>
              </div>
            </div>

            {/* Supporting & Contradicting Sources */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card p-6 border-l-4 border-emerald-500">
                <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-500 mb-3 flex items-center gap-1.5">
                  <Check className="w-5 h-5" />
                  Supporting Reports / Verified Context
                </h4>
                <div className="flex flex-col gap-3">
                  {result.supporting_sources?.map((s, i) => (
                    <div key={i} className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                      <div className="font-bold text-xs text-emerald-600 dark:text-emerald-400">{s.source}</div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{s.detail}</p>
                    </div>
                  ))}
                  {(!result.supporting_sources || result.supporting_sources.length === 0) && (
                    <p className="text-xs text-slate-500 italic">No supporting reports or confirmations found.</p>
                  )}
                </div>
              </div>

              <div className="glass-card p-6 border-l-4 border-rose-500">
                <h4 className="text-sm font-bold uppercase tracking-wider text-rose-500 mb-3 flex items-center gap-1.5">
                  <X className="w-5 h-5" />
                  Contradicting / Official Debunking
                </h4>
                <div className="flex flex-col gap-3">
                  {result.contradicting_sources?.map((s, i) => (
                    <div key={i} className="p-3 bg-rose-500/5 rounded-lg border border-rose-500/10">
                      <div className="font-bold text-xs text-rose-600 dark:text-rose-400">{s.source}</div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{s.detail}</p>
                    </div>
                  ))}
                  {(!result.contradicting_sources || result.contradicting_sources.length === 0) && (
                    <p className="text-xs text-slate-500 italic">No direct contradictions or official debunks loaded.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Fact check detail summaries */}
            <div className="glass-card p-6">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Cross-Verification Log
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {result.fact_check_summary}
              </p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-6">
            {/* Truth Score gauge */}
            <div className="glass-card p-6 flex flex-col items-center justify-center gap-2">
              <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2 border-b border-slate-200/10 w-full text-center pb-2">
                Truth Index Score
              </h4>
              <ConfidenceGauge score={result.truth_score} label="Truth Score" size={120} />
            </div>

            {/* Bias & clickbait metrics */}
            <div className="glass-card p-6 flex flex-col gap-4">
              <h4 className="text-base font-bold font-outfit text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800/50 pb-2">
                Bias & Sensationalism Metrics
              </h4>
              <div className="flex justify-around items-center gap-2">
                <ConfidenceGauge score={result.clickbait_score} label="Clickbait Rating" size={100} />
              </div>
              <div className="flex flex-col gap-2 mt-2 text-xs">
                <div className="flex justify-between border-b border-slate-200/10 py-1.5">
                  <span className="text-slate-500">Political Bias</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">{result.bias}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/10 py-1.5">
                  <span className="text-slate-500">Emotional Manipulation</span>
                  <span className="font-bold text-rose-500">{result.emotional_manipulation}</span>
                </div>
              </div>
            </div>

            {/* Evidence details */}
            <EvidenceCard
              confidenceScore={result.confidence_score}
              evidenceUsed={result.evidence_used}
            />

            {/* Conversation follow up */}
            <div className="glass-card p-6 flex flex-col gap-4">
              <h4 className="text-base font-bold font-outfit text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800/50 pb-2 flex items-center gap-1.5">
                <MessageSquare className="w-5 h-5 text-indigo-500" />
                Ask News Follow-Ups
              </h4>
              <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-1 border border-slate-200/10 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-900/30">
                <p className="text-[11px] text-slate-400 italic">
                  Ask about alternative headlines, bias motives, or details on who funded this news report.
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
                    <span>Querying fact check registers...</span>
                  </div>
                )}
              </div>
              <form onSubmit={handleFollowup} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Why is this considered clickbait?..."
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

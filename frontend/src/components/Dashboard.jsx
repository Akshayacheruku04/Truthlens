import React from 'react';
import { Heart, Shield, Apple, Sparkles, AlertTriangle, ShieldCheck, CheckCircle } from 'lucide-react';

export default function Dashboard({ setActiveTab }) {
  return (
    <div className="flex flex-col gap-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 p-8 md:p-12 text-white border border-indigo-500/20 shadow-2xl">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-purple-500/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex-1 flex flex-col gap-4 text-center md:text-left">
            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full text-xs font-bold w-fit mx-auto md:mx-0 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Next-Gen Consumer Intelligence
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold font-outfit tracking-tight leading-tight">
              Demystify Everyday <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                Products, Food & Claims
              </span>
            </h1>
            <p className="text-slate-300 text-sm md:text-base max-w-lg leading-relaxed">
              AI TruthLens cuts through marketing jargon, complex nutrition tables, and sensationalized headlines to give you clear, evidence-based verdicts in simple language.
            </p>
            <div className="flex flex-wrap gap-3 mt-2 justify-center md:justify-start">
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                No Marketing Fluff
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                ChromaDB Vector Matching
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                Explainable Evidence Cards
              </div>
            </div>
          </div>

          <div className="flex-shrink-0 grid grid-cols-2 gap-4 w-full md:w-auto">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
              <div className="text-3xl font-extrabold text-indigo-400">82%</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wide mt-1">Review trust scan</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
              <div className="text-3xl font-extrabold text-emerald-400">72</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wide mt-1">Oatmilk health index</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
              <div className="text-3xl font-extrabold text-rose-400">100%</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wide mt-1">Remedy claim audits</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
              <div className="text-3xl font-extrabold text-purple-400">0%</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wide mt-1">Fake news tolerance</div>
            </div>
          </div>
        </div>
      </div>

      {/* Module Shortcuts Grid */}
      <div className="flex flex-col gap-4">
        <h3 className="text-xl font-bold font-outfit text-slate-800 dark:text-white">
          Explore Intelligence Modules
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Product */}
          <div 
            onClick={() => setActiveTab('product')}
            className="glass-card p-6 flex flex-col justify-between gap-4 cursor-pointer hover:border-indigo-500/30"
          >
            <div className="flex flex-col gap-2">
              <div className="p-3 bg-indigo-500/10 rounded-2xl w-fit">
                <Sparkles className="w-6 h-6 text-indigo-500" />
              </div>
              <h4 className="text-lg font-bold font-outfit text-slate-800 dark:text-white mt-1">Product evaluation</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Scan Amazon/Nykaa listings, check review trust percentages, detect fake review farms, and compare prices with cheaper dupes.
              </p>
            </div>
            <span className="text-[10px] font-bold text-indigo-500 flex items-center gap-1 mt-2">
              Open Module →
            </span>
          </div>

          {/* Card 2: Food */}
          <div 
            onClick={() => setActiveTab('food')}
            className="glass-card p-6 flex flex-col justify-between gap-4 cursor-pointer hover:border-emerald-500/30"
          >
            <div className="flex flex-col gap-2">
              <div className="p-3 bg-emerald-500/10 rounded-2xl w-fit">
                <Apple className="w-6 h-6 text-emerald-500" />
              </div>
              <h4 className="text-lg font-bold font-outfit text-slate-800 dark:text-white mt-1">Food ingredients</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Analyze nutrition label images, uncover hidden sugars or palm oil, read simple additive decoders, and scan dietary compatibility.
              </p>
            </div>
            <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1 mt-2">
              Open Module →
            </span>
          </div>

          {/* Card 3: Remedies */}
          <div 
            onClick={() => setActiveTab('remedies')}
            className="glass-card p-6 flex flex-col justify-between gap-4 cursor-pointer hover:border-rose-500/30"
          >
            <div className="flex flex-col gap-2">
              <div className="p-3 bg-rose-500/10 rounded-2xl w-fit">
                <Heart className="w-6 h-6 text-rose-500" />
              </div>
              <h4 className="text-lg font-bold font-outfit text-slate-800 dark:text-white mt-1">Claims & Remedies</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Test alternative wellness assertions against active PubMed clinical trials, side effects databases, and drug interaction risks.
              </p>
            </div>
            <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1 mt-2">
              Open Module →
            </span>
          </div>

          {/* Card 4: News */}
          <div 
            onClick={() => setActiveTab('news')}
            className="glass-card p-6 flex flex-col justify-between gap-4 cursor-pointer hover:border-blue-500/30"
          >
            <div className="flex flex-col gap-2">
              <div className="p-3 bg-blue-500/10 rounded-2xl w-fit">
                <Shield className="w-6 h-6 text-blue-500" />
              </div>
              <h4 className="text-lg font-bold font-outfit text-slate-800 dark:text-white mt-1">News Credibility</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Fact-check online headlines or WhatsApp forwards. Run clickbait meters, political bias checks, and cross-reference official outlets.
              </p>
            </div>
            <span className="text-[10px] font-bold text-blue-500 flex items-center gap-1 mt-2">
              Open Module →
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

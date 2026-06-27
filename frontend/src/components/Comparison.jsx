import React, { useState } from 'react';
import { api } from '../utils/api';
import { Columns, Check, X, Shield, DollarSign, Loader, Heart, Apple } from 'lucide-react';

const SEED_OPTIONS = {
  product: [
    { id: 'dyson-airwrap', name: 'Dyson Airwrap' },
    { id: 'nike-air-force-1', name: 'Nike Air Force 1' },
    { id: 'nutella', name: 'Nutella' }
  ],
  food: [
    { id: 'nutella', name: 'Nutella hazelnut spread' },
    { id: 'oat-milk', name: 'Oatly Oat Milk' },
    { id: 'diet-coke', name: 'Diet Coke' }
  ],
  remedies: [
    { id: 'turmeric-cancer', name: 'Turmeric cancer claim' },
    { id: 'lemon-water-fat', name: 'Lemon water fat burn claim' },
    { id: 'ashwagandha-safe', name: 'Ashwagandha safety claim' },
    { id: 'honey-cough', name: 'Honey cough treatment' }
  ],
  news: [
    { id: 'diabetes-cure', name: 'Diabetes miracle cure headline' },
    { id: 'december-darkness', name: '15 Days darkness hoax' },
    { id: 'who-covid-guidelines', name: 'WHO COVID mask guideline' }
  ]
};

export default function Comparison() {
  const [module, setModule] = useState('product');
  const [item1, setItem1] = useState('');
  const [item2, setItem2] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [compData, setCompData] = useState(null);

  const handleCompare = async (e) => {
    e.preventDefault();
    if (!item1 || !item2) return;
    
    setLoading(true);
    setCompData(null);
    
    try {
      const data = await api.compareItems({ module, item1Id: item1, item2Id: item2 });
      setCompData(data);
    } catch (err) {
      console.error(err);
      alert(err.message || 'Comparison failed.');
    } finally {
      setLoading(false);
    }
  };

  const renderComparisonFields = () => {
    if (!compData) return null;
    const { item1: it1, item2: it2 } = compData;

    if (module === 'product') {
      return (
        <div className="flex flex-col gap-4 text-sm">
          {/* Header Row */}
          <div className="grid grid-cols-2 gap-6 font-outfit">
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/10">
              <span className="text-[10px] font-bold text-slate-400 uppercase">{it1.brand || 'Brand'}</span>
              <h4 className="text-lg font-bold text-slate-800 dark:text-white">{it1.name}</h4>
              <div className="mt-2 text-indigo-500 font-extrabold text-lg">₹{it1.price}</div>
              <div className="text-xs text-slate-500 mt-1">Verdict: <strong>{it1.verdict}</strong></div>
            </div>
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/10">
              <span className="text-[10px] font-bold text-slate-400 uppercase">{it2.brand || 'Brand'}</span>
              <h4 className="text-lg font-bold text-slate-800 dark:text-white">{it2.name}</h4>
              <div className="mt-2 text-indigo-500 font-extrabold text-lg">₹{it2.price}</div>
              <div className="text-xs text-slate-500 mt-1">Verdict: <strong>{it2.verdict}</strong></div>
            </div>
          </div>

          {/* Specs comparisons */}
          <div className="grid grid-cols-2 gap-6 py-3 border-t border-slate-200/10">
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Specifications</div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{it1.specifications}</p>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Specifications</div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{it2.specifications}</p>
            </div>
          </div>

          {/* Pros */}
          <div className="grid grid-cols-2 gap-6 py-3 border-t border-slate-200/10">
            <div>
              <div className="text-xs font-bold text-emerald-500 uppercase mb-2">Key Pros</div>
              <ul className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-300">
                {it1.pros?.map((p, idx) => <li key={idx}>• {p}</li>)}
              </ul>
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-500 uppercase mb-2">Key Pros</div>
              <ul className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-300">
                {it2.pros?.map((p, idx) => <li key={idx}>• {p}</li>)}
              </ul>
            </div>
          </div>

          {/* Cons */}
          <div className="grid grid-cols-2 gap-6 py-3 border-t border-slate-200/10">
            <div>
              <div className="text-xs font-bold text-rose-500 uppercase mb-2">Key Cons</div>
              <ul className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-300">
                {it1.cons?.map((p, idx) => <li key={idx}>• {p}</li>)}
              </ul>
            </div>
            <div>
              <div className="text-xs font-bold text-rose-500 uppercase mb-2">Key Cons</div>
              <ul className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-300">
                {it2.cons?.map((p, idx) => <li key={idx}>• {p}</li>)}
              </ul>
            </div>
          </div>

          {/* Price Verdict */}
          <div className="grid grid-cols-2 gap-6 py-3 border-t border-slate-200/10">
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Price Fairness</div>
              <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-xs font-semibold">{it1.price_verdict}</span>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Price Fairness</div>
              <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-xs font-semibold">{it2.price_verdict}</span>
            </div>
          </div>
        </div>
      );
    }

    if (module === 'food') {
      return (
        <div className="flex flex-col gap-4 text-sm">
          {/* Header Row */}
          <div className="grid grid-cols-2 gap-6 font-outfit">
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/10">
              <h4 className="text-lg font-bold text-slate-800 dark:text-white">{it1.name}</h4>
              <div className="mt-2 text-emerald-500 font-extrabold text-lg">Health Score: {it1.health_score}/100</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/10">
              <h4 className="text-lg font-bold text-slate-800 dark:text-white">{it2.name}</h4>
              <div className="mt-2 text-emerald-500 font-extrabold text-lg">Health Score: {it2.health_score}/100</div>
            </div>
          </div>

          {/* Ingredients */}
          <div className="grid grid-cols-2 gap-6 py-3 border-t border-slate-200/10">
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1.5">Ingredients</div>
              <div className="flex flex-wrap gap-1">
                {it1.ingredients?.map((ing, i) => <span key={i} className="px-1.5 py-0.5 bg-slate-200/50 dark:bg-slate-800/50 text-[10px] rounded">{ing}</span>)}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1.5">Ingredients</div>
              <div className="flex flex-wrap gap-1">
                {it2.ingredients?.map((ing, i) => <span key={i} className="px-1.5 py-0.5 bg-slate-200/50 dark:bg-slate-800/50 text-[10px] rounded">{ing}</span>)}
              </div>
            </div>
          </div>

          {/* Dietary Suitability */}
          <div className="grid grid-cols-2 gap-6 py-3 border-t border-slate-200/10">
            <div>
              <div className="text-xs font-bold text-emerald-500 uppercase mb-1">Suitable for</div>
              <div className="flex flex-wrap gap-1 mt-1">
                {it1.dietary_suitability?.suitable?.map((s, idx) => <span key={idx} className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 text-[10px] rounded font-bold">{s}</span>)}
              </div>
              <div className="text-xs font-bold text-rose-500 uppercase mb-1 mt-3">Avoid for</div>
              <div className="flex flex-wrap gap-1 mt-1">
                {it1.dietary_suitability?.unsuitable?.map((s, idx) => <span key={idx} className="px-1.5 py-0.5 bg-rose-500/10 text-rose-500 text-[10px] rounded font-bold">{s}</span>)}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-500 uppercase mb-1">Suitable for</div>
              <div className="flex flex-wrap gap-1 mt-1">
                {it2.dietary_suitability?.suitable?.map((s, idx) => <span key={idx} className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 text-[10px] rounded font-bold">{s}</span>)}
              </div>
              <div className="text-xs font-bold text-rose-500 uppercase mb-1 mt-3">Avoid for</div>
              <div className="flex flex-wrap gap-1 mt-1">
                {it2.dietary_suitability?.unsuitable?.map((s, idx) => <span key={idx} className="px-1.5 py-0.5 bg-rose-500/10 text-rose-500 text-[10px] rounded font-bold">{s}</span>)}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (module === 'remedies') {
      return (
        <div className="flex flex-col gap-4 text-sm">
          {/* Header Row */}
          <div className="grid grid-cols-2 gap-6 font-outfit">
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/10">
              <h4 className="text-base font-bold text-slate-800 dark:text-white">"{it1.claim}"</h4>
              <div className="mt-3 flex gap-2">
                <span className="px-2 py-0.5 bg-indigo-500 text-white text-[10px] font-bold rounded">Status: {it1.status}</span>
                <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 text-[10px] rounded">Evidence: {it1.evidence_strength}</span>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/10">
              <h4 className="text-base font-bold text-slate-800 dark:text-white">"{it2.claim}"</h4>
              <div className="mt-3 flex gap-2">
                <span className="px-2 py-0.5 bg-indigo-500 text-white text-[10px] font-bold rounded">Status: {it2.status}</span>
                <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 text-[10px] rounded">Evidence: {it2.evidence_strength}</span>
              </div>
            </div>
          </div>

          {/* Explanation */}
          <div className="grid grid-cols-2 gap-6 py-3 border-t border-slate-200/10">
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Scientific Explanation</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{it1.scientific_explanation}</p>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Scientific Explanation</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{it2.scientific_explanation}</p>
            </div>
          </div>

          {/* Benefits / Side Effects */}
          <div className="grid grid-cols-2 gap-6 py-3 border-t border-slate-200/10">
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Side Effects</div>
              <ul className="text-xs text-slate-600 dark:text-slate-300 list-disc pl-4 flex flex-col gap-1">
                {it1.risks_and_side_effects?.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Side Effects</div>
              <ul className="text-xs text-slate-600 dark:text-slate-300 list-disc pl-4 flex flex-col gap-1">
                {it2.risks_and_side_effects?.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>
          </div>
        </div>
      );
    }

    if (module === 'news') {
      return (
        <div className="flex flex-col gap-4 text-sm">
          <div className="grid grid-cols-2 gap-6 font-outfit">
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/10">
              <h4 className="text-base font-bold text-slate-800 dark:text-white">"{it1.headline}"</h4>
              <div className="mt-3 flex gap-2">
                <span className="px-2 py-0.5 bg-indigo-500 text-white text-[10px] font-bold rounded">Truth: {it1.truth_score}%</span>
                <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 text-[10px] rounded">Credibility: {it1.credibility_rating}</span>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/10">
              <h4 className="text-base font-bold text-slate-800 dark:text-white">"{it2.headline}"</h4>
              <div className="mt-3 flex gap-2">
                <span className="px-2 py-0.5 bg-indigo-500 text-white text-[10px] font-bold rounded">Truth: {it2.truth_score}%</span>
                <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 text-[10px] rounded">Credibility: {it2.credibility_rating}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 py-3 border-t border-slate-200/10">
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Clickbait / Bias</div>
              <p className="text-xs text-slate-600 dark:text-slate-300">Clickbait Score: <strong>{it1.clickbait_score}%</strong></p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Political Bias: <strong>{it1.bias}</strong></p>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Clickbait / Bias</div>
              <p className="text-xs text-slate-600 dark:text-slate-300">Clickbait Score: <strong>{it2.clickbait_score}%</strong></p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Political Bias: <strong>{it2.bias}</strong></p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 py-3 border-t border-slate-200/10">
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Fact-Check Summary</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{it1.explanation_summary}</p>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase mb-1">Fact-Check Summary</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{it2.explanation_summary}</p>
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="glass-card p-6 flex flex-col gap-6">
      <h2 className="text-xl font-bold font-outfit text-slate-800 dark:text-white flex items-center gap-2">
        <Columns className="w-5 h-5 text-indigo-500" />
        Side-by-Side Comparison Workspace
      </h2>

      <form onSubmit={handleCompare} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Module selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase">Module Category</label>
            <select
              value={module}
              onChange={(e) => {
                setModule(e.target.value);
                setItem1('');
                setItem2('');
                setCompData(null);
              }}
              className="px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 dark:text-slate-300"
            >
              <option value="product">Products</option>
              <option value="food">Food & Nutrition</option>
              <option value="remedies">Remedies & Scientific Claims</option>
              <option value="news">News Verification</option>
            </select>
          </div>

          {/* Item 1 selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase">First Item (Name or URL)</label>
            <input
              type="text"
              value={item1}
              onChange={(e) => setItem1(e.target.value)}
              placeholder="e.g. Dyson Airwrap or paste URL..."
              className="px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 dark:text-slate-300 font-semibold"
            />
            <div className="flex flex-wrap gap-1 mt-1">
              <span className="text-[9px] text-slate-500 self-center">Suggestions:</span>
              {SEED_OPTIONS[module].map(opt => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setItem1(opt.id)}
                  className={`px-2 py-0.5 border text-[9px] font-bold rounded-lg transition-all ${item1 === opt.id ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200/50 dark:border-slate-800/50'}`}
                >
                  {opt.name}
                </button>
              ))}
            </div>
          </div>

          {/* Item 2 selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase">Second Item (Name or URL)</label>
            <input
              type="text"
              value={item2}
              onChange={(e) => setItem2(e.target.value)}
              placeholder="e.g. Shark FlexStyle or paste URL..."
              className="px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 dark:text-slate-300 font-semibold"
            />
            <div className="flex flex-wrap gap-1 mt-1">
              <span className="text-[9px] text-slate-500 self-center">Suggestions:</span>
              {SEED_OPTIONS[module].map(opt => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setItem2(opt.id)}
                  className={`px-2 py-0.5 border text-[9px] font-bold rounded-lg transition-all ${item2 === opt.id ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200/50 dark:border-slate-800/50'}`}
                >
                  {opt.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-2">
          <button
            type="submit"
            disabled={loading || !item1 || !item2}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 flex items-center gap-2"
          >
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Compare Side-by-Side'}
          </button>
        </div>
      </form>

      {loading && (
        <div className="p-12 flex flex-col items-center justify-center gap-3">
          <Loader className="w-8 h-8 text-indigo-600 animate-spin" />
          <p className="text-xs text-slate-500">Querying comparison vectors...</p>
        </div>
      )}

      {compData && (
        <div className="border-t border-slate-200/10 pt-6">
          {renderComparisonFields()}
        </div>
      )}
    </div>
  );
}

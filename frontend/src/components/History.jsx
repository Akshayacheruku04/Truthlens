import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { Trash2, Star, Eye, Calendar, Sparkles, AlertCircle } from 'lucide-react';

export default function History({ onSelectHistoryItem }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await api.getHistory();
      setHistory(data);
    } catch (err) {
      console.error("Error fetching history: ", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFavorite = async (e, id) => {
    e.stopPropagation();
    try {
      await api.toggleFavorite(id);
      setHistory(prev =>
        prev.map(item =>
          item.id === id ? { ...item, is_favorite: !item.is_favorite } : item
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      await api.deleteHistory(id);
      setHistory(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const getModuleBadgeColor = (mod) => {
    switch (mod) {
      case 'product': return 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20';
      case 'food': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'remedies': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      default: return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    }
  };

  return (
    <div className="glass-card p-6 flex flex-col gap-4">
      <div className="flex justify-between items-center border-b border-slate-200/50 dark:border-slate-800/50 pb-2">
        <h2 className="text-xl font-bold font-outfit text-slate-800 dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-500" />
          Recent Evaluations & Saved Favorites
        </h2>
        <button
          onClick={fetchHistory}
          className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
        >
          Refresh Log
        </button>
      </div>

      {loading && (
        <div className="text-center py-8 text-xs text-slate-400">
          Loading history files...
        </div>
      )}

      {!loading && history.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-2 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
          <AlertCircle className="w-8 h-8 text-slate-300" />
          <span className="text-xs italic">No search logs found. Perform evaluations to record history.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {history.map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-900/50 flex justify-between items-center transition-all cursor-pointer"
            onClick={() => onSelectHistoryItem(item.module, item.result)}
          >
            <div className="flex flex-col gap-1 pr-4 truncate">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 border rounded text-[9px] font-bold uppercase ${getModuleBadgeColor(item.module)}`}>
                  {item.module}
                </span>
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Verified
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate">
                {item.item_name}
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                Query: {item.query}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={(e) => handleFavorite(e, item.id)}
                className={`p-2 rounded-lg border transition-all ${item.is_favorite ? 'text-amber-500 bg-amber-500/10 border-amber-500/20' : 'text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 border-slate-200/30'}`}
                title="Bookmark Favorite"
              >
                <Star className="w-3.5 h-3.5 fill-current" />
              </button>
              <button
                onClick={(e) => handleDelete(e, item.id)}
                className="p-2 rounded-lg border border-slate-200/30 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all"
                title="Delete Log"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onSelectHistoryItem(item.module, item.result)}
                className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
                title="Re-view Details"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

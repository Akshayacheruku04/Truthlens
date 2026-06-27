import React, { useState, useEffect } from 'react';
import { Sparkles, Apple, Heart, Shield, Columns, History as HistoryIcon, Home, Moon, Sun } from 'lucide-react';

import Dashboard from './components/Dashboard';
import ProductIntel from './components/ProductIntel';
import FoodIntel from './components/FoodIntel';
import HealthClaims from './components/HealthClaims';
import NewsIntel from './components/NewsIntel';
import Comparison from './components/Comparison';
import History from './components/History';
import Login from './components/Login';

export default function App() {
  const [currentUser, setCurrentUser] = useState(localStorage.getItem('username') || '');
  const [activeTab, setActiveTab] = useState('home');
  const [theme, setTheme] = useState('dark'); // default dark mode for premium look
  
  // States to pass down preloaded item details when navigated from History tab
  const [productPreload, setProductPreload] = useState(null);
  const [foodPreload, setFoodPreload] = useState(null);
  const [remediesPreload, setRemediesPreload] = useState(null);
  const [newsPreload, setNewsPreload] = useState(null);

  // Initialize theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleSelectHistoryItem = (module, result) => {
    // Switch to appropriate tab and preload it with results
    if (module === 'product') {
      setProductPreload(result);
      setActiveTab('product');
    } else if (module === 'food') {
      setFoodPreload(result);
      setActiveTab('food');
    } else if (module === 'remedies') {
      setRemediesPreload(result);
      setActiveTab('remedies');
    } else if (module === 'news') {
      setNewsPreload(result);
      setActiveTab('news');
    }
  };

  const renderActiveComponent = () => {
    if (!currentUser) {
      return (
        <Login
          onLoginSuccess={(username) => {
            localStorage.setItem('username', username);
            setCurrentUser(username);
          }}
        />
      );
    }
    switch (activeTab) {
      case 'home':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'product':
        return <ProductIntel preloadResult={productPreload} clearPreload={() => setProductPreload(null)} />;
      case 'food':
        return <FoodIntel preloadResult={foodPreload} clearPreload={() => setFoodPreload(null)} />;
      case 'remedies':
        return <HealthClaims preloadResult={remediesPreload} clearPreload={() => setRemediesPreload(null)} />;
      case 'news':
        return <NewsIntel preloadResult={newsPreload} clearPreload={() => setNewsPreload(null)} />;
      case 'compare':
        return <Comparison />;
      case 'history':
        return <History onSelectHistoryItem={handleSelectHistoryItem} />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'product', label: 'Products', icon: Sparkles },
    { id: 'food', label: 'Food & Nutrition', icon: Apple },
    { id: 'remedies', label: 'Remedies', icon: Heart },
    { id: 'news', label: 'News Check', icon: Shield },
    { id: 'compare', label: 'Comparison', icon: Columns },
    { id: 'history', label: 'History', icon: HistoryIcon },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 font-sans">
      
      {/* Premium Glassmorphic Header */}
      <header className="sticky top-0 z-50 glass border-b border-slate-200/50 dark:border-slate-800/50 py-4 px-6 shadow-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="p-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-xl text-white shadow-lg shadow-indigo-500/20">
              <Shield className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black font-outfit tracking-tight text-slate-800 dark:text-white leading-none">
                AI TruthLens
              </span>
              <span className="text-[10px] font-semibold text-indigo-500 uppercase tracking-widest mt-1">
                Consumer Intelligence
              </span>
            </div>
          </div>

          {/* Navigation tabs */}
          {currentUser && (
            <nav className="hidden lg:flex items-center gap-1.5 p-1 bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/30 rounded-2xl">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${isActive ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right actions: Theme toggle & User widget */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 text-indigo-500 transition-all shadow-sm"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {currentUser && (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-200/30 dark:border-slate-800/30">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 hidden sm:inline">
                  Hi, <span className="text-indigo-500 font-extrabold">{currentUser}</span>
                </span>
                <button
                  onClick={() => {
                    localStorage.removeItem('username');
                    setCurrentUser('');
                    setActiveTab('home');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold border border-red-500/20 transition-all"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Mobile Navigation bar */}
        {currentUser && (
          <div className="lg:hidden max-w-6xl mx-auto flex items-center justify-around gap-1 mt-3 border-t border-slate-200/10 pt-3 overflow-x-auto animate-fadeIn">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center gap-0.5 p-1.5 rounded-xl transition-all ${isActive ? 'text-indigo-500' : 'text-slate-500'}`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[9px] font-bold">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content Workspace */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {renderActiveComponent()}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/50 dark:border-slate-800/50 py-6 px-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <span>© 2026 AI TruthLens Platform. Built with FastAPI, React, and ChromaDB.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:underline">Transparency Disclosure</a>
            <a href="#" className="hover:underline">Terms of Use</a>
          </div>
        </div>
      </footer>

    </div>
  );
}

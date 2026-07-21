import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { Activity, DollarSign, Plus, CheckCircle2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BudgetExpense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

interface BudgetTrackerProps {
  user: UserProfile;
  onAddPoints: (pts: number) => void;
  showToast: (msg: string) => void;
}

export default function BudgetTracker({
  user,
  onAddPoints,
  showToast
}: BudgetTrackerProps) {
  // 1. Budget Tracker States
  const [weeklyLimit, setWeeklyLimit] = useState<number>(() => {
    const cached = localStorage.getItem('cityvibe_budget_limit');
    return cached ? parseFloat(cached) : 250;
  });
  const [expenses, setExpenses] = useState<BudgetExpense[]>(() => {
    const cached = localStorage.getItem('cityvibe_budget_expenses');
    return cached ? JSON.parse(cached) : [
      { id: '1', amount: 45.20, category: 'Groceries', description: 'Weekly meal prep', date: new Date().toISOString() },
      { id: '2', amount: 12.50, category: 'Dining Out', description: 'Corner coffee & bagel', date: new Date().toISOString() }
    ];
  });
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState('Groceries');
  const [expDesc, setExpDesc] = useState('');
  const [isDailyLogged, setIsDailyLogged] = useState(() => {
    const cachedDate = localStorage.getItem('cityvibe_budget_last_logged_date');
    return cachedDate === new Date().toDateString();
  });

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remainingBudget = weeklyLimit - totalSpent;

  useEffect(() => {
    localStorage.setItem('cityvibe_budget_limit', weeklyLimit.toString());
  }, [weeklyLimit]);

  useEffect(() => {
    localStorage.setItem('cityvibe_budget_expenses', JSON.stringify(expenses));
  }, [expenses]);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(expAmount);
    if (isNaN(amount) || amount <= 0) return;

    const newExp: BudgetExpense = {
      id: `exp-${Date.now()}`,
      amount,
      category: expCategory,
      description: expDesc.trim() || 'Neighborhood spend',
      date: new Date().toISOString()
    };

    setExpenses(prev => [newExp, ...prev]);
    setExpAmount('');
    setExpDesc('');

    // Daily reward points trigger
    const todayStr = new Date().toDateString();
    const lastLogged = localStorage.getItem('cityvibe_budget_last_logged_date');
    if (lastLogged !== todayStr) {
      localStorage.setItem('cityvibe_budget_last_logged_date', todayStr);
      setIsDailyLogged(true);
      onAddPoints(10);
      showToast("💰 Logged daily spend! Earned +10 vibe points!");
    } else {
      showToast("💵 Transaction logged to your budget!");
    }
  };

  const handleClaimWeeklyMilestone = () => {
    if (totalSpent <= weeklyLimit && expenses.length > 0) {
      onAddPoints(25);
      setExpenses([]); // Reset week
      localStorage.removeItem('cityvibe_budget_last_logged_date');
      setIsDailyLogged(false);
      showToast("🏆 Weekly budget milestone achieved! Earned +25 vibe points!");
    }
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
    showToast("Transaction deleted.");
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 text-left" id="budget-tracker-root-view">
      
      {/* Immersive budget header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0c0d1b] to-[#121326] border border-[#252A45] rounded-3xl p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#1D223B] border border-gray-800 flex items-center justify-center text-cyan-400 shrink-0 shadow-[0_0_15px_rgba(6,182,212,0.15)] animate-pulse">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-black text-white tracking-widest uppercase">
              DAILY RESIDENT BUDGET TRACKER
            </h2>
            <p className="text-xs text-gray-400 leading-relaxed mt-1">
              Log daily expenses to complete your weekly threshold. Successfully staying under budget nets high-tier vibe points.
            </p>
          </div>
        </div>
      </div>

      {/* Main Stats Panel */}
      <div className="bg-[#0b0c15] border border-[#252A45] rounded-3xl p-6 shadow-xl space-y-5">
        <div className="border-b border-gray-800 pb-3 flex justify-between items-center">
          <span className="text-[10px] text-cyan-400 font-black tracking-wider uppercase">Weekly Budget Summary</span>
          <span className="bg-[#0D2A1C] text-[#10B981] text-[9px] font-black px-2 py-0.5 rounded uppercase font-mono">
            Active Week
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center bg-[#111632]/50 p-4 rounded-2xl border border-gray-800">
          <div>
            <span className="text-[9px] text-gray-500 font-black uppercase block tracking-wider">Weekly Limit</span>
            <div className="flex items-center justify-center gap-1 mt-1.5">
              <span className="text-xs text-gray-400 font-bold">$</span>
              <input
                type="number"
                value={weeklyLimit}
                onChange={(e) => setWeeklyLimit(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-16 bg-[#050508] border border-gray-800 text-xs font-black text-white px-1.5 py-1 rounded text-center focus:outline-none focus:border-[#00D9FF] font-mono"
              />
            </div>
          </div>

          <div>
            <span className="text-[9px] text-gray-500 font-black uppercase block tracking-wider">Total Spent</span>
            <span className="text-sm font-black text-white block mt-2 font-mono">${totalSpent.toFixed(2)}</span>
          </div>

          <div>
            <span className="text-[9px] text-gray-500 font-black uppercase block tracking-wider">Remaining</span>
            <span className={`text-sm font-black block mt-2 font-mono ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
              ${remainingBudget.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Form to log spending */}
        <form onSubmit={handleAddExpense} className="space-y-4 bg-[#111632]/25 p-4 rounded-2xl border border-gray-800">
          <span className="text-[9px] text-[#8B93C7] uppercase font-bold tracking-wider block">Log New Spending</span>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[9px] text-gray-400 font-extrabold uppercase">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="15.50"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                className="w-full bg-[#050508] border border-gray-800 text-xs text-white p-2.5 rounded-xl focus:outline-none focus:border-[#00D9FF] font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-gray-400 font-extrabold uppercase">Category</label>
              <select
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value)}
                className="w-full bg-[#050508] border border-gray-800 text-xs text-white p-2.5 rounded-xl focus:outline-none focus:border-[#00D9FF]"
              >
                <option>Groceries</option>
                <option>Dining Out</option>
                <option>Transit</option>
                <option>Local Shops</option>
                <option>Entertainment</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] text-gray-400 font-extrabold uppercase">Description</label>
            <input
              type="text"
              placeholder="e.g. Bought organic snacks at Lawton Co-op"
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              className="w-full bg-[#050508] border border-gray-800 text-xs text-white p-2.5 rounded-xl focus:outline-none focus:border-[#00D9FF]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#00D9FF] hover:bg-cyan-400 text-black text-xs font-black rounded-xl uppercase tracking-wider transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Log Daily Spend (+10 pts)</span>
          </button>
        </form>

        {/* Rewards and milestones */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#111632]/50 p-4 rounded-2xl border border-gray-800">
          <div className="flex items-center gap-3 text-left">
            <span className="text-xl">💰</span>
            <div>
              <span className="text-xs font-black text-white uppercase block">
                Daily Logging: {isDailyLogged ? "CLAIMED ✓" : "PENDING"}
              </span>
              <span className="text-[10px] text-gray-400 block mt-0.5">Log any spending today to secure your daily +10 vibe reward.</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClaimWeeklyMilestone}
            disabled={totalSpent > weeklyLimit || expenses.length === 0}
            className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 disabled:opacity-40 text-white text-xs font-black rounded-xl uppercase tracking-wider transition-all active:scale-95 shrink-0 cursor-pointer"
          >
            Claim Milestone (+25)
          </button>
        </div>

        {/* Expense History List */}
        <div className="space-y-3 pt-2">
          <span className="text-[10px] text-cyan-400 font-black tracking-wider uppercase block">Logged Transactions</span>
          
          {expenses.length > 0 ? (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {expenses.map((exp) => (
                  <motion.div
                    key={exp.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="flex justify-between items-center bg-[#121324]/50 border border-gray-800/80 rounded-xl p-3 hover:border-gray-700 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs p-1.5 rounded-lg bg-[#050508] border border-gray-800">💵</span>
                      <div>
                        <span className="text-xs font-bold text-white block">{exp.description}</span>
                        <span className="text-[9px] text-gray-500 uppercase font-bold font-mono">
                          {exp.category} · {new Date(exp.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-black text-white font-mono">${exp.amount.toFixed(2)}</span>
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="text-gray-600 hover:text-rose-500 p-1 rounded-md transition-colors cursor-pointer"
                        title="Delete transaction"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 bg-[#121324]/20 border border-gray-800/60 rounded-2xl">
              <p className="text-xs font-bold text-gray-400">No expenses logged for this week.</p>
              <p className="text-[9px] text-gray-500 mt-1">Add transactions above to keep track of your budget!</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

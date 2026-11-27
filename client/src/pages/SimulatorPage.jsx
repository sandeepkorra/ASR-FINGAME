import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LiteracyLevelProgress } from '../components/LiteracyLevelProgress';
import {
  Coins,
  TrendingUp,
  TrendingDown,
  Calendar,
  AlertCircle,
  PlusCircle,
  MinusCircle,
  PieChart,
  ShieldAlert,
  ShieldCheck,
  CheckCircle,
  Play,
  FastForward,
  Settings,
  History,
  ArrowRight,
} from 'lucide-react';

export const SimulatorPage = () => {
  const { user, token, t, lang, refreshUser } = useAuth();

  const [simulation, setSimulation] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Form states
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);

  const [incomeForm, setIncomeForm] = useState({ amount: '', category: 'part_time_work', description: '' });
  const [expenseForm, setExpenseForm] = useState({ amount: '', category: 'food', description: '', isEssential: true });
  const [budgetForm, setBudgetForm] = useState({
    food: 1000,
    educationSupplies: 500,
    transport: 300,
    personalCare: 400,
    entertainment: 300,
    savings: 500,
  });

  // Fetch or initialize simulation
  const fetchSimulationData = async () => {
    try {
      setLoading(true);
      if (!simulation) setError('');
      setSimulation(null);
      setSummary(null);
      // First check if active simulation exists in local storage
      const storedSimId = localStorage.getItem('asr_current_sim_id');
      let sim = null;

      if (storedSimId) {
        const res = await fetch(`/api/v1/simulations/${storedSimId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          sim = data.data.simulation;
        } else if (res.status === 403 || res.status === 404) {
          localStorage.removeItem('asr_current_sim_id');
        } else {
          const data = await res.json();
          throw new Error(data.message || `Unable to load simulation (${res.status}).`);
        }
      }

      // If no stored simulation or not found, create a new one
      if (!sim) {
        const createRes = await fetch('/api/v1/simulations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title: `${user?.name || 'Student'}'s Financial Journey` }),
        });
        const createData = await createRes.json();
        if (!createRes.ok) {
          throw new Error(createData.message || `Unable to create simulation (${createRes.status}).`);
        }
        sim = createData.data?.simulation;
        if (!sim?._id) throw new Error('The simulation service returned an invalid response.');
        localStorage.setItem('asr_current_sim_id', sim._id);
      }

      if (!sim?._id) throw new Error('No simulation is available for this account.');
      setSimulation(sim);
      setBudgetForm(sim.budget || {});
      const summaryRes = await fetch(`/api/v1/simulations/${sim._id}/summary`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const summaryData = await summaryRes.json();
      if (!summaryRes.ok) {
        throw new Error(summaryData.message || `Unable to load simulation summary (${summaryRes.status}).`);
      }
      setSummary(summaryData.data);
    } catch (err) {
      setError('Failed to load simulation: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const refreshAccountBalance = async () => {
    try {
      await refreshUser();
    } catch (err) {
      setError(`Simulation updated, but your displayed account balance could not refresh: ${err.message}`);
    }
  };

  useEffect(() => {
    if (token) {
      fetchSimulationData();
    }
  }, [token]);

  // Start simulation
  const handleStart = async () => {
    setActionLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(`/api/v1/simulations/${simulation._id}/start`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage(data.message);
      await fetchSimulationData();
      await refreshAccountBalance();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Advance Month
  const handleAdvanceMonth = async () => {
    setActionLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(`/api/v1/simulations/${simulation._id}/advance-month`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage(data.message);
      await fetchSimulationData();
      await refreshAccountBalance();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Record Income
  const handleRecordIncome = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/v1/simulations/${simulation._id}/income`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(incomeForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage(data.message);
      setShowIncomeModal(false);
      setIncomeForm({ amount: '', category: 'part_time_work', description: '' });
      await fetchSimulationData();
      await refreshAccountBalance();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Record Expense
  const handleRecordExpense = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/v1/simulations/${simulation._id}/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(expenseForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage(data.message);
      if (data.data?.budgetAlert) {
        setError(data.data.budgetAlert);
      }
      setShowExpenseModal(false);
      setExpenseForm({ amount: '', category: 'food', description: '', isEssential: true });
      await fetchSimulationData();
      await refreshAccountBalance();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Save Budget
  const handleSaveBudget = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/v1/simulations/${simulation._id}/budget`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(budgetForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage(data.message);
      setShowBudgetModal(false);
      await fetchSimulationData();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading Financial Simulator...</div>;
  }

  if (!simulation) {
    return (
      <div className="glass-card" style={{ maxWidth: '680px', margin: '2rem auto' }}>
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'No financial simulation is available.'}</span>
        </div>
        <button type="button" className="btn btn-primary" onClick={fetchSimulationData}>
          Retry loading simulator
        </button>
      </div>
    );
  }

  const metrics = summary?.currentMonthMetrics || { income: 0, expenses: 0, netSavings: 0, savingsRate: 0 };
  const health = summary?.financialHealth || { score: 70, isEmergencyTargetMet: true };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Top Banner / Month Header */}
      <div
        className="glass-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(10, 15, 29, 0.8) 100%)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
            <span className="badge badge-student">
              <Calendar size={13} /> {lang === 'te' ? `నెల ${simulation.currentMonth} / ${simulation.maxMonths}` : `Month ${simulation.currentMonth} of ${simulation.maxMonths}`}
            </span>
            <span
              style={{
                fontSize: '0.75rem',
                padding: '0.2rem 0.5rem',
                borderRadius: '4px',
                background: simulation?.status === 'running' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                color: simulation?.status === 'running' ? '#34d399' : '#fbbf24',
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              {simulation?.status}
            </span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
            {simulation?.title}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            {t.noticeVirtual}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {simulation?.status === 'draft' ? (
            <button onClick={handleStart} className="btn btn-primary" disabled={actionLoading}>
              <Play size={16} />
              <span>{lang === 'te' ? 'సిమ్యులేషన్ ప్రారంభించండి' : 'Start Simulation'}</span>
            </button>
          ) : simulation?.status === 'running' ? (
            <button onClick={handleAdvanceMonth} className="btn btn-primary" disabled={actionLoading}>
              <FastForward size={16} />
              <span>{lang === 'te' ? 'తదుపరి నెలకు ముందుకు సాగండి' : 'Advance to Next Month'}</span>
            </button>
          ) : simulation.status === 'completed' ? (
            <span className="badge badge-student" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
              <CheckCircle size={16} /> Completed
            </span>
          ) : (
            <span className="badge badge-student" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
              {simulation.status}
            </span>
          )}

          <button
            onClick={() => setShowBudgetModal(true)}
            className="btn btn-secondary"
            disabled={actionLoading || simulation.status === 'completed'}
          >
            <Settings size={16} />
            <span>{lang === 'te' ? 'బడ్జెట్ పరిమితులు' : 'Edit Budget'}</span>
          </button>
        </div>
      </div>

      {message && (
        <div className="alert alert-success">
          <CheckCircle size={18} />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <LiteracyLevelProgress points={user?.points || 0} compact />

      {/* Main Stats 4-Card Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        {/* Virtual Cash */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981', fontSize: '0.85rem', fontWeight: 600 }}>
            <span>{t.virtualBalance}</span>
            <Coins size={18} />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.5rem', color: '#10b981' }}>
            ₹{(simulation?.virtualCash || 0).toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Available liquid cash
          </div>
        </div>

        {/* Month Income */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6366f1', fontSize: '0.85rem', fontWeight: 600 }}>
            <span>{lang === 'te' ? 'నెల ఆదాయం' : 'Month Income'}</span>
            <TrendingUp size={18} />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.5rem', color: '#818cf8' }}>
            ₹{metrics.income.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Stipends + Scholarships + Earned
          </div>
        </div>

        {/* Month Expenses */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#f43f5e', fontSize: '0.85rem', fontWeight: 600 }}>
            <span>{lang === 'te' ? 'నెల ఖర్చులు' : 'Month Expenses'}</span>
            <TrendingDown size={18} />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.5rem', color: '#fb7185' }}>
            ₹{metrics.expenses.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Essential + Discretionary spent
          </div>
        </div>

        {/* Savings Rate & Health */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#f59e0b', fontSize: '0.85rem', fontWeight: 600 }}>
            <span>{lang === 'te' ? 'పొదుపు రేటు (%)' : 'Savings Rate (%)'}</span>
            <PieChart size={18} />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.5rem', color: metrics.savingsRate >= 20 ? '#10b981' : '#f59e0b' }}>
            {metrics.savingsRate}%
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Health Score: {health.score}/100
          </div>
        </div>
      </div>

      {/* Action Buttons Row */}
      {simulation?.status === 'running' && (
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowIncomeModal(true)}
            className="btn btn-primary"
            style={{ flex: 1, minWidth: '180px', padding: '0.85rem' }}
          >
            <PlusCircle size={18} />
            <span>{lang === 'te' ? '+ వర్చువల్ ఆదాయం జోడించండి' : '+ Record Virtual Income'}</span>
          </button>
          <button
            onClick={() => setShowExpenseModal(true)}
            className="btn btn-secondary"
            style={{ flex: 1, minWidth: '180px', padding: '0.85rem', border: '1px solid rgba(244, 63, 94, 0.4)' }}
          >
            <MinusCircle size={18} color="#f43f5e" />
            <span>{lang === 'te' ? '- వర్చువల్ ఖర్చు రికార్డ్ చేయండి' : '- Record Virtual Expense'}</span>
          </button>
        </div>
      )}

      {/* Budget Progress Breakdown */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PieChart size={20} color="#10b981" />
          <span>{lang === 'te' ? 'నెలవారీ బడ్జెట్ పురోగతి' : 'Monthly Category Budget Progress'}</span>
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {summary?.categorySpending &&
            Object.entries(summary.categorySpending).map(([category, item]) => {
              const isOver = item.spent > item.limit && item.limit > 0;
              return (
                <div key={category} style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', fontWeight: 600, textTransform: 'capitalize' }}>
                    <span>{category}</span>
                    <span style={{ color: isOver ? '#f43f5e' : 'var(--text-secondary)' }}>
                      ₹{item.spent} / ₹{item.limit}
                    </span>
                  </div>
                  {/* Progress Bar */}
                  <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '4px', marginTop: '0.6rem', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${Math.min(100, item.percentUsed)}%`,
                        height: '100%',
                        background: isOver ? '#f43f5e' : item.percentUsed > 80 ? '#f59e0b' : '#10b981',
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                    <span>{item.percentUsed}% used</span>
                    <span>Remaining: ₹{item.remaining}</span>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Recent Transactions Ledger */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <History size={20} color="#6366f1" />
          <span>{lang === 'te' ? 'ఇటీవలి లావాదేవీల రికార్డు' : 'Recent Monthly Transactions'}</span>
        </h2>

        {summary?.recentTransactions && summary.recentTransactions.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.75rem' }}>Type</th>
                  <th style={{ padding: '0.75rem' }}>Category</th>
                  <th style={{ padding: '0.75rem' }}>Description</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentTransactions.map((tx) => (
                  <tr key={tx._id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <td style={{ padding: '0.75rem' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          color: tx.type === 'income' ? '#34d399' : '#fb7185',
                          fontWeight: 600,
                          fontSize: '0.8rem',
                        }}
                      >
                        {tx.type === 'income' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        {tx.type}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', textTransform: 'capitalize' }}>{tx.category}</td>
                    <td style={{ padding: '0.75rem', color: 'var(--text-secondary)' }}>{tx.description}</td>
                    <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: 700, color: tx.type === 'income' ? '#34d399' : '#fb7185' }}>
                      {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No transactions recorded for Month {simulation?.currentMonth} yet.</p>
        )}
      </div>

      {/* Record Income Modal */}
      {showIncomeModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="glass-card" style={{ maxWidth: '440px', width: '100%', background: '#111827' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>+ Record Virtual Income</h3>
            <form onSubmit={handleRecordIncome}>
              <div className="form-group">
                <label className="form-label">Virtual Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  className="form-input"
                  value={incomeForm.amount}
                  onChange={(e) => setIncomeForm({ ...incomeForm, amount: e.target.value })}
                  placeholder="e.g. 1500"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={incomeForm.category}
                  onChange={(e) => setIncomeForm({ ...incomeForm, category: e.target.value })}
                >
                  <option value="part_time_work">Part-time Work / Tutoring</option>
                  <option value="scholarship">Scholarship / Tribal Grant</option>
                  <option value="stipend">Monthly Stipend</option>
                  <option value="allowance">Family Allowance</option>
                  <option value="gift">Cash Gift</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-input"
                  value={incomeForm.description}
                  onChange={(e) => setIncomeForm({ ...incomeForm, description: e.target.value })}
                  placeholder="e.g. Weekend tutoring stipend"
                />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowIncomeModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                  Add Income
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Expense Modal */}
      {showExpenseModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="glass-card" style={{ maxWidth: '440px', width: '100%', background: '#111827' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>- Record Virtual Expense</h3>
            <form onSubmit={handleRecordExpense}>
              <div className="form-group">
                <label className="form-label">Virtual Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  className="form-input"
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                  placeholder="e.g. 450"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                >
                  <option value="food">Food & Groceries (Essential)</option>
                  <option value="educationSupplies">Books & Study Materials (Essential)</option>
                  <option value="transport">Bus / Travel to College</option>
                  <option value="personalCare">Toiletries & Health</option>
                  <option value="entertainment">Movies / Snacks / Outing</option>
                  <option value="utilities">Mobile Recharge / Electricity</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-input"
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  placeholder="e.g. Textbooks for semester"
                />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowExpenseModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ background: '#f43f5e' }} disabled={actionLoading}>
                  Record Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Budget Modal */}
      {showBudgetModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="glass-card" style={{ maxWidth: '480px', width: '100%', background: '#111827' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>Edit Monthly Budget Limits</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.825rem', marginBottom: '1.25rem' }}>
              Set targets for your monthly ₹3,000 virtual income to practice disciplined spending.
            </p>
            <form onSubmit={handleSaveBudget}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Food (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={budgetForm.food}
                    onChange={(e) => setBudgetForm({ ...budgetForm, food: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Books/Study (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={budgetForm.educationSupplies}
                    onChange={(e) => setBudgetForm({ ...budgetForm, educationSupplies: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Transport (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={budgetForm.transport}
                    onChange={(e) => setBudgetForm({ ...budgetForm, transport: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Personal Care (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={budgetForm.personalCare}
                    onChange={(e) => setBudgetForm({ ...budgetForm, personalCare: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Entertainment (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={budgetForm.entertainment}
                    onChange={(e) => setBudgetForm({ ...budgetForm, entertainment: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Savings Target (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={budgetForm.savings}
                    onChange={(e) => setBudgetForm({ ...budgetForm, savings: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowBudgetModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

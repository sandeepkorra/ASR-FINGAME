import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase,
  Coins,
  TrendingUp,
  Target,
  PlusCircle,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  History,
  X,
  BookOpen,
} from 'lucide-react';

export const PortfolioPage = () => {
  const { user, token, lang, refreshUser } = useAuth();

  const [portfolio, setPortfolio] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [history, setHistory] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modals
  const [tradeModal, setTradeModal] = useState({ open: false, asset: null, type: 'BUY', quantity: 1 });
  const [goalModal, setGoalModal] = useState({ open: false, title: '', targetAmount: 3000, category: 'education' });
  const [depositModal, setDepositModal] = useState({ open: false, goal: null, amount: '' });

  const fetchPortfolioData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/portfolios/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setPortfolio(data.data.portfolio);
      setCatalog(data.data.availableCatalogAssets || []);

      // Fetch history
      if (data.data.portfolio?._id) {
        const histRes = await fetch(`/api/v1/portfolios/${data.data.portfolio._id}/history`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (histRes.ok) {
          const histData = await histRes.json();
          setHistory(histData.data.trades || []);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchPortfolioData();
  }, [token]);

  const handleExecuteTrade = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/v1/portfolios/${portfolio._id}/trades`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          assetSymbol: tradeModal.asset.assetSymbol,
          tradeType: tradeModal.type,
          quantity: Number(tradeModal.quantity),
          pricePerUnit: tradeModal.asset.currentMarketPrice,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess(data.message);
      setTradeModal({ open: false, asset: null, type: 'BUY', quantity: 1 });
      try {
        await refreshUser();
      } catch (refreshError) {
        setError(`Trade completed, but the displayed account balance could not refresh: ${refreshError.message}`);
      }
      await fetchPortfolioData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/v1/portfolios/${portfolio._id}/savings-goals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(goalModal),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess(data.message);
      setGoals([...goals, data.data.goal]);
      setGoalModal({ open: false, title: '', targetAmount: 3000, category: 'education' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDepositToGoal = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/v1/savings-goals/${depositModal.goal._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amountToDeposit: Number(depositModal.amount) }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess(data.message);
      setDepositModal({ open: false, goal: null, amount: '' });
      try {
        await refreshUser();
      } catch (refreshError) {
        setError(`Deposit completed, but the displayed account balance could not refresh: ${refreshError.message}`);
      }
      await fetchPortfolioData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading Portfolio & Savings Goals...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Portfolio Header */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(10, 15, 29, 0.8) 100%)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
            <span className="badge badge-teacher">
              <Briefcase size={13} /> {lang === 'te' ? 'వర్చువల్ పెట్టుబడి పోర్ట్‌ఫోలియో' : 'Virtual Investment Portfolio'}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 600 }}>• Simulated Only</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
            {lang === 'te' ? 'స్మార్ట్ పెట్టుబడులు & పొదుపు లక్ష్యాలు' : 'Smart Investments & Savings Goals'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Practice investing in simulated assets without risking real money. Experience compound growth and market movements.
          </p>
        </div>

        <button onClick={() => setGoalModal({ ...goalModal, open: true })} className="btn btn-primary">
          <Target size={16} />
          <span>{lang === 'te' ? '+ కొత్త పొదుపు లక్ష్యం' : '+ New Savings Goal'}</span>
        </button>
      </div>

      {success && (
        <div className="alert alert-success">
          <CheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <section className="glass-card savings-education-card" aria-labelledby="savings-education-title">
        <div className="savings-education-heading">
          <BookOpen size={22} aria-hidden="true" />
          <div>
            <h2 id="savings-education-title">Compare savings options</h2>
            <p>Match a product to your goal, time horizon, access needs, and eligibility.</p>
          </div>
        </div>
        <div className="savings-options-grid">
          <article>
            <h3>PPF — long-term</h3>
            <p>Government small-savings scheme with a 15-year maturity. The NSI rate table lists 7.1% p.a. through 31 Dec 2026; rates are subject to official review.</p>
          </article>
          <article>
            <h3>Post Office RD / NSC / Time Deposit</h3>
            <p>RD suits regular monthly saving; NSC and Time Deposit suit eligible fixed-term goals. Check the latest rate, lock-in, tax treatment, and withdrawal rules before opening.</p>
          </article>
          <article>
            <h3>Bank savings / FD / RD</h3>
            <p>Compare the exact tenure and rate on each bank’s official site, along with premature-closure terms. Don’t choose a bank on headline interest alone.</p>
          </article>
        </div>
        <p className="savings-education-note">
          These are learning examples, not personalized financial advice. Rates and eligibility can change. DICGC cover for eligible bank deposits is up to ₹5 lakh per depositor per bank, including principal and interest.
        </p>
        <div className="savings-source-links">
          <a href="https://www.nsiindia.gov.in/InternalPage.aspx?Id_Pk=178" target="_blank" rel="noreferrer">NSI small-savings rates</a>
          <a href="https://www.nsiindia.gov.in/InternalPage.aspx?Id_Pk=47" target="_blank" rel="noreferrer">NSI scheme FAQs</a>
          <a href="https://www.dicgc.org.in/FAQs" target="_blank" rel="noreferrer">DICGC deposit-insurance FAQs</a>
        </div>
      </section>

      {/* Overview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981', fontSize: '0.85rem', fontWeight: 600 }}>
            <span>Available Liquid Cash</span>
            <Coins size={18} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.5rem', color: '#10b981' }}>
            ₹{(user?.virtualCash || 0).toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Available to invest or allocate
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6366f1', fontSize: '0.85rem', fontWeight: 600 }}>
            <span>Portfolio Valuation</span>
            <Briefcase size={18} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.5rem', color: '#818cf8' }}>
            ₹{(portfolio?.currentPortfolioValue || 0).toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Invested: ₹{(portfolio?.totalInvested || 0).toLocaleString('en-IN')}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#f59e0b', fontSize: '0.85rem', fontWeight: 600 }}>
            <span>Realized Profit / Loss</span>
            <TrendingUp size={18} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.5rem', color: (portfolio?.totalRealizedProfitLoss || 0) >= 0 ? '#10b981' : '#f43f5e' }}>
            {(portfolio?.totalRealizedProfitLoss || 0) >= 0 ? '+' : ''}₹{(portfolio?.totalRealizedProfitLoss || 0).toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            From completed sales
          </div>
        </div>
      </div>

      {/* Simulated Asset Market Catalog */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp size={20} color="#10b981" />
          <span>{lang === 'te' ? 'సిమ్యులేటెడ్ అసెట్ మార్కెట్' : 'Simulated Asset Market'}</span>
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
          {catalog.map((asset) => {
            const holding = portfolio?.holdings.find((h) => h.assetSymbol === asset.assetSymbol);
            return (
              <div
                key={asset.assetSymbol}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '0.8rem', color: '#818cf8', fontWeight: 700, textTransform: 'uppercase' }}>
                      {asset.assetType.replace('_', ' ')}
                    </span>
                    <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#10b981' }}>
                      ₹{asset.currentMarketPrice}/unit
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '0.35rem' }}>{asset.assetName}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>{asset.description}</p>
                </div>

                <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>You Own:</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
                      {holding ? `${holding.quantity} units (₹${holding.currentValuation})` : '0 units'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => setTradeModal({ open: true, asset, type: 'BUY', quantity: 1 })}
                      className="btn btn-primary"
                      style={{ flex: 1, padding: '0.45rem', fontSize: '0.85rem' }}
                    >
                      Buy
                    </button>
                    {holding && holding.quantity > 0 && (
                      <button
                        onClick={() => setTradeModal({ open: true, asset, type: 'SELL', quantity: holding.quantity })}
                        className="btn btn-secondary"
                        style={{ flex: 1, padding: '0.45rem', fontSize: '0.85rem' }}
                      >
                        Sell
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Trade History Ledger */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <History size={20} color="#6366f1" />
          <span>{lang === 'te' ? 'ట్రేడింగ్ చరిత్ర' : 'Trade History'}</span>
        </h2>

        {history.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.75rem' }}>Action</th>
                  <th style={{ padding: '0.75rem' }}>Asset</th>
                  <th style={{ padding: '0.75rem' }}>Quantity</th>
                  <th style={{ padding: '0.75rem' }}>Price/Unit</th>
                  <th style={{ padding: '0.75rem' }}>Total Amount</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Realized P&L</th>
                </tr>
              </thead>
              <tbody>
                {history.map((t) => (
                  <tr key={t._id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 700, color: t.tradeType === 'BUY' ? '#34d399' : '#fb7185' }}>
                      {t.tradeType}
                    </td>
                    <td style={{ padding: '0.75rem' }}>{t.assetName}</td>
                    <td style={{ padding: '0.75rem' }}>{t.quantity}</td>
                    <td style={{ padding: '0.75rem' }}>₹{t.pricePerUnit}</td>
                    <td style={{ padding: '0.75rem', fontWeight: 700 }}>₹{t.totalAmount}</td>
                    <td style={{ padding: '0.75rem', textAlign: 'right', color: t.realizedProfitLoss >= 0 ? '#34d399' : '#fb7185' }}>
                      {t.tradeType === 'SELL' ? `${t.realizedProfitLoss >= 0 ? '+' : ''}₹${t.realizedProfitLoss}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No simulated trades executed yet.</p>
        )}
      </div>

      {/* Trade Modal */}
      {tradeModal.open && tradeModal.asset && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="glass-card" style={{ maxWidth: '440px', width: '100%', background: '#111827' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {tradeModal.type} {tradeModal.asset.assetName}
              </h3>
              <button onClick={() => setTradeModal({ ...tradeModal, open: false })} style={{ background: 'none', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleExecuteTrade}>
              <div className="form-group">
                <label className="form-label">Price per Unit (Simulated)</label>
                <input type="text" className="form-input" value={`₹${tradeModal.asset.currentMarketPrice}`} disabled />
              </div>

              <div className="form-group">
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  className="form-input"
                  value={tradeModal.quantity}
                  onChange={(e) => setTradeModal({ ...tradeModal, quantity: e.target.value })}
                  required
                />
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span>Total Amount:</span>
                  <span style={{ fontWeight: 800, color: '#10b981' }}>
                    ₹{(Number(tradeModal.quantity || 0) * tradeModal.asset.currentMarketPrice).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setTradeModal({ ...tradeModal, open: false })} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm {tradeModal.type} Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Goal Modal */}
      {goalModal.open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="glass-card" style={{ maxWidth: '440px', width: '100%', background: '#111827' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>Create Savings Goal</h3>
            <form onSubmit={handleCreateGoal}>
              <div className="form-group">
                <label className="form-label">Goal Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={goalModal.title}
                  onChange={(e) => setGoalModal({ ...goalModal, title: e.target.value })}
                  placeholder="e.g. Bicycle for School Commute"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Target Amount (₹)</label>
                <input
                  type="number"
                  min="100"
                  className="form-input"
                  value={goalModal.targetAmount}
                  onChange={(e) => setGoalModal({ ...goalModal, targetAmount: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={goalModal.category}
                  onChange={(e) => setGoalModal({ ...goalModal, category: e.target.value })}
                >
                  <option value="education">Education / Books</option>
                  <option value="vehicle">Bicycle / Transport</option>
                  <option value="electronics">Study Tablet / Computer</option>
                  <option value="emergency">Personal Emergency Buffer</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setGoalModal({ ...goalModal, open: false })} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

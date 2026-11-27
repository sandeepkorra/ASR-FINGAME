import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Compass,
  AlertTriangle,
  Award,
  Coins,
  CheckCircle,
  HelpCircle,
  BookOpen,
  ArrowRight,
  Sparkles,
  Info,
} from 'lucide-react';

export const ScenariosPage = () => {
  const { user, token, lang } = useAuth();

  const [scenarios, setScenarios] = useState([]);
  const [activeEvent, setActiveEvent] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [decisionOutcome, setDecisionOutcome] = useState(null);

  const fetchScenariosAndEvents = async () => {
    try {
      setLoading(true);
      // Fetch available scenarios
      const res = await fetch('/api/v1/events/available', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setScenarios(data.data.scenarios || []);
      }

      // Check current simulation
      const storedSimId = localStorage.getItem('asr_current_sim_id');
      if (storedSimId) {
        const histRes = await fetch(`/api/v1/simulations/${storedSimId}/events/history`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (histRes.ok) {
          const histData = await histRes.json();
          setHistory(histData.data.events || []);
          // Set active event if any triggered but not decided
          const pending = histData.data.events.find((e) => e.status === 'triggered');
          if (pending) setActiveEvent(pending);
        }
      }
    } catch (err) {
      setError('Failed to load scenarios: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchScenariosAndEvents();
  }, [token]);

  const handleTriggerScenario = async (scenarioId) => {
    setError('');
    setDecisionOutcome(null);
    try {
      const storedSimId = localStorage.getItem('asr_current_sim_id');
      if (!storedSimId) {
        throw new Error('Please start a simulation first from the Simulator page.');
      }

      const res = await fetch(`/api/v1/simulations/${storedSimId}/events/trigger`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ scenarioId }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setActiveEvent({
        ...data.data.event,
        scenario: data.data.scenario,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMakeDecision = async (optionId) => {
    setError('');
    try {
      const storedSimId = localStorage.getItem('asr_current_sim_id');
      const res = await fetch(`/api/v1/simulations/${storedSimId}/decisions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          eventId: activeEvent._id,
          optionId,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setDecisionOutcome(data.data);
      setActiveEvent(null);
      await fetchScenariosAndEvents();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading Educational Scenarios...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.12) 0%, rgba(10, 15, 29, 0.8) 100%)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
          <span className="badge badge-student">
            <Compass size={13} /> {lang === 'te' ? 'ఆర్థిక సందర్భాలు & సవాళ్లు' : 'Financial Dilemmas & Scenarios'}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#fbbf24', fontWeight: 600 }}>• Real-world Practical Learning</span>
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
          {lang === 'te' ? 'నిజ జీవిత ఆర్థిక నిర్ణయాలు' : 'Real-Life Financial Decision Making'}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '750px', marginTop: '0.25rem' }}>
          Experience realistic financial situations: emergencies, bicycle breakdowns, scholarships, and debt options. Make decisions and learn their consequences without financial risk.
        </p>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Decision Outcome Review Card */}
      {decisionOutcome && (
        <div className="glass-card" style={{ border: '2px solid #10b981', background: 'rgba(16, 185, 129, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#34d399', fontSize: '1.15rem', fontWeight: 800 }}>
            <CheckCircle size={22} />
            <span>Decision Outcome & Learning Takeaway</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Financial Impact</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: decisionOutcome.chosenOption.financialImpact >= 0 ? '#34d399' : '#fb7185' }}>
                {decisionOutcome.chosenOption.financialImpact >= 0 ? '+' : ''}₹{decisionOutcome.chosenOption.financialImpact}
              </div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Knowledge XP Awarded</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#818cf8' }}>
                +{decisionOutcome.pointsAwarded} XP
              </div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Updated Virtual Cash</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10b981' }}>
                ₹{decisionOutcome.newVirtualCash.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div style={{ marginTop: '1.25rem', padding: '1rem', background: 'rgba(16, 185, 129, 0.12)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid #10b981' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.35rem' }}>
              {lang === 'te' ? 'అభ్యాస సమీక్ష (Educational Takeaway):' : 'Learning Takeaway:'}
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
              {lang === 'te' ? decisionOutcome.learningReview.te : decisionOutcome.learningReview.en}
            </p>
          </div>
        </div>
      )}

      {/* Active Triggered Event Dilemma */}
      {activeEvent && (
        <div className="glass-card" style={{ border: '2px solid #f59e0b', background: 'rgba(245, 158, 11, 0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fbbf24', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase' }}>
            <AlertTriangle size={16} />
            <span>Active Dilemma Requiring Decision</span>
          </div>

          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '0.5rem' }}>
            {lang === 'te' ? activeEvent.scenario?.title?.te : activeEvent.scenario?.title?.en}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.35rem' }}>
            {lang === 'te' ? activeEvent.scenario?.description?.te : activeEvent.scenario?.description?.en}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.5rem' }}>
            {activeEvent.scenario?.options?.map((opt) => (
              <div
                key={opt.optionId}
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                    {lang === 'te' ? opt.title.te : opt.title.en}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {lang === 'te' ? opt.consequence.te : opt.consequence.en}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span
                    style={{
                      fontWeight: 800,
                      color: opt.financialImpact >= 0 ? '#34d399' : '#fb7185',
                      fontSize: '0.9rem',
                    }}
                  >
                    {opt.financialImpact >= 0 ? '+' : ''}₹{opt.financialImpact}
                  </span>
                  <button onClick={() => handleMakeDecision(opt.optionId)} className="btn btn-primary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
                    Choose
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Dilemmas Catalog */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BookOpen size={20} color="#10b981" />
          <span>{lang === 'te' ? 'అందుబాటులో ఉన్న విద్యా సందర్భాలు' : 'Educational Scenarios Catalog'}</span>
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          {scenarios.map((sc) => (
            <div
              key={sc.scenarioId}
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
                <span className="badge badge-student" style={{ fontSize: '0.75rem' }}>
                  {sc.category}
                </span>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '0.5rem' }}>
                  {lang === 'te' ? sc.title.te : sc.title.en}
                </h3>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                  {lang === 'te' ? sc.description.te : sc.description.en}
                </p>
              </div>

              <div style={{ marginTop: '1.25rem' }}>
                <button
                  onClick={() => handleTriggerScenario(sc.scenarioId)}
                  className="btn btn-secondary"
                  style={{ width: '100%', fontSize: '0.85rem', padding: '0.5rem' }}
                >
                  <Sparkles size={15} color="#fbbf24" />
                  <span>Face this Dilemma</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* History of Decisions */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Award size={20} color="#818cf8" />
          <span>{lang === 'te' ? 'గత నిర్ణయాలు & పాఠాలు' : 'Past Decisions & Learning History'}</span>
        </h2>

        {history.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {history.map((ev) => (
              <div
                key={ev._id}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      {lang === 'te' ? ev.scenario?.title?.te : ev.scenario?.title?.en}
                    </span>
                    <span className="badge badge-student" style={{ fontSize: '0.7rem' }}>
                      Month {ev.month}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {lang === 'te' ? ev.learningReview?.te : ev.learningReview?.en}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ fontWeight: 700, color: ev.financialImpact >= 0 ? '#34d399' : '#fb7185' }}>
                    {ev.financialImpact >= 0 ? '+' : ''}₹{ev.financialImpact}
                  </span>
                  <span className="badge badge-student" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
                    +{ev.knowledgePointsAwarded} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No dilemmas faced yet in this simulation.</p>
        )}
      </div>
    </div>
  );
};

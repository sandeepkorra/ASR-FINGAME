import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Compass,
  PlusCircle,
  CheckCircle,
  AlertCircle,
  Share2,
  FileEdit,
  Send,
  Sparkles,
  BookOpen,
  Award,
  Layers,
  Shield,
  X,
} from 'lucide-react';

export const TeacherScenarioBuilderPage = () => {
  const { user, token, lang } = useAuth();
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  const [scenarios, setScenarios] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Scenario Creation / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingScenario, setEditingScenario] = useState(null);
  const [formData, setFormData] = useState({
    titleEn: '',
    titleTe: '',
    descriptionEn: '',
    descriptionTe: '',
    category: 'education',
    triggerMonth: 1,
    option1TitleEn: '',
    option1TitleTe: '',
    option1Impact: -500,
    option1Points: 50,
    option1ReviewEn: '',
    option1ReviewTe: '',
    option2TitleEn: '',
    option2TitleTe: '',
    option2Impact: -1000,
    option2Points: 10,
    option2ReviewEn: '',
    option2ReviewTe: '',
  });

  // Assign Modal
  const [assignModal, setAssignModal] = useState({ open: false, scenarioId: null, classroomId: '' });

  const fetchScenarios = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/teacher/scenarios', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setScenarios(data.data.scenarios || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && isTeacher) {
      fetchScenarios();
    } else {
      setLoading(false);
    }
  }, [token, isTeacher]);

  const handleOpenCreate = () => {
    setEditingScenario(null);
    setFormData({
      titleEn: '',
      titleTe: '',
      descriptionEn: '',
      descriptionTe: '',
      category: 'education',
      triggerMonth: 1,
      option1TitleEn: 'Government Subsidized Scheme',
      option1TitleTe: 'ప్రభుత్వ సబ్సిడీ పథకం',
      option1Impact: -500,
      option1Points: 50,
      option1ReviewEn: 'Low cost, subsidized institutional aid protects savings.',
      option1ReviewTe: 'తక్కువ ఖర్చు మరియు సబ్సిడీతో కూడిన సహాయం పొదుపును కాపాడుతుంది.',
      option2TitleEn: 'Informal Moneylender Loan',
      option2TitleTe: 'స్థానిక వడ్డీ వ్యాపారి రుణం',
      option2Impact: -1200,
      option2Points: 10,
      option2ReviewEn: 'Excessive interest rates create difficult long-term debt.',
      option2ReviewTe: 'అధిక వడ్డీ రేట్లు దీర్ఘకాలిక రుణ భారాన్ని కలిగిస్తాయి.',
    });
    setModalOpen(true);
  };

  const handleSaveScenario = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        title: { en: formData.titleEn, te: formData.titleTe || formData.titleEn },
        description: { en: formData.descriptionEn, te: formData.descriptionTe || formData.descriptionEn },
        category: formData.category,
        triggerMonth: Number(formData.triggerMonth),
        options: [
          {
            optionId: 'OPT_1',
            title: { en: formData.option1TitleEn, te: formData.option1TitleTe },
            consequence: { en: formData.option1ReviewEn, te: formData.option1ReviewTe },
            financialImpact: Number(formData.option1Impact),
            knowledgePoints: Number(formData.option1Points),
            learningReview: { en: formData.option1ReviewEn, te: formData.option1ReviewTe },
          },
          {
            optionId: 'OPT_2',
            title: { en: formData.option2TitleEn, te: formData.option2TitleTe },
            consequence: { en: formData.option2ReviewEn, te: formData.option2ReviewTe },
            financialImpact: Number(formData.option2Impact),
            knowledgePoints: Number(formData.option2Points),
            learningReview: { en: formData.option2ReviewEn, te: formData.option2ReviewTe },
          },
        ],
      };

      const url = editingScenario
        ? `/api/v1/teacher/scenarios/${editingScenario._id}`
        : '/api/v1/teacher/scenarios';
      const method = editingScenario ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess(editingScenario ? 'Scenario updated successfully!' : 'Scenario draft created!');
      setModalOpen(false);
      fetchScenarios();
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePublish = async (scId) => {
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/v1/teacher/scenarios/${scId}/publish`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess('Scenario validated and published for classroom assignment!');
      fetchScenarios();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!isTeacher) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
        <Shield size={48} color="#f59e0b" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Teacher Portal Restricted</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '500px', margin: '0.5rem auto 1.5rem' }}>
          The Scenario Builder is dedicated to teachers and facilitators in Alluri Sitharama Raju district to author and assign curriculum financial dilemmas.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, rgba(234, 88, 12, 0.12) 0%, rgba(10, 15, 29, 0.8) 100%)',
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
              <Compass size={13} /> {lang === 'te' ? 'ఉపాధ్యాయుల సందర్భాల రూపకల్పన' : 'Teacher Scenario Builder'}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#fb923c', fontWeight: 600 }}>• Bilingual Authoring</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
            {lang === 'te' ? 'విద్యా సందర్భాల రూపకర్త' : 'Custom Financial Dilemma Authoring'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Design realistic financial choices tailored for tribal and rural students in ASR district.
          </p>
        </div>

        <button onClick={handleOpenCreate} className="btn btn-primary">
          <PlusCircle size={16} />
          <span>{lang === 'te' ? '+ కొత్త విద్యా సందర్భం' : '+ Author New Scenario'}</span>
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

      {/* Authored Scenarios List */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Layers size={20} color="#ea580c" />
          <span>My Authored Scenarios ({scenarios.length})</span>
        </h2>

        {scenarios.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
            {scenarios.map((sc) => (
              <div
                key={sc._id}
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-student" style={{ fontSize: '0.75rem' }}>
                      {sc.category}
                    </span>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '0.2rem 0.6rem',
                        borderRadius: '4px',
                        background: sc.status === 'published' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                        color: sc.status === 'published' ? '#34d399' : '#fbbf24',
                        textTransform: 'uppercase',
                      }}
                    >
                      {sc.status || (sc.isPublished ? 'published' : 'draft')}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: '0.6rem' }}>
                    {sc.title?.en}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic', marginTop: '0.2rem' }}>
                    {sc.title?.te}
                  </div>
                  <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    {sc.description?.en}
                  </p>

                  <div style={{ marginTop: '0.85rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Choices: <strong>{sc.options?.length || 0} options configured</strong>
                  </div>
                </div>

                <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem' }}>
                  {sc.status !== 'published' && (
                    <button
                      onClick={() => handlePublish(sc._id)}
                      className="btn btn-primary"
                      style={{ flex: 1, padding: '0.45rem', fontSize: '0.85rem' }}
                    >
                      <CheckCircle size={15} />
                      <span>Validate & Publish</span>
                    </button>
                  )}
                  {sc.status === 'published' && (
                    <span style={{ fontSize: '0.8rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <CheckCircle size={15} /> Ready for classroom assignment
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No custom scenarios created yet.</p>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="glass-card" style={{ maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto', background: '#111827' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Author Educational Dilemma</h3>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveScenario}>
              <div className="form-group">
                <label className="form-label">Scenario Title (English)</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.titleEn}
                  onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                  placeholder="e.g. Higher Education Entrance Loan vs Family Gold Loan"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Scenario Title (Telugu - తెలుగు శీర్షిక)</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.titleTe}
                  onChange={(e) => setFormData({ ...formData, titleTe: e.target.value })}
                  placeholder="ఉదాహరణ: ఉన్నత విద్య విద్యా రుణం ఎంపిక"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description (English)</label>
                <textarea
                  className="form-input"
                  rows="2"
                  value={formData.descriptionEn}
                  onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
                  placeholder="Describe the dilemma facing the tribal student..."
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description (Telugu - సమస్య వివరణ)</label>
                <textarea
                  className="form-input"
                  rows="2"
                  value={formData.descriptionTe}
                  onChange={(e) => setFormData({ ...formData, descriptionTe: e.target.value })}
                  placeholder="సమస్యను విద్యార్థులకు అర్థమయ్యేలా తెలుగులో వివరించండి..."
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="education">Education / College</option>
                    <option value="emergency">Emergency Expense</option>
                    <option value="opportunity">Investment Opportunity</option>
                    <option value="market">Local Market / Farming</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Recommended Month</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    className="form-input"
                    value={formData.triggerMonth}
                    onChange={(e) => setFormData({ ...formData, triggerMonth: Number(e.target.value) })}
                  />
                </div>
              </div>

              {/* Option 1 */}
              <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', border: '1px solid var(--border-color)' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#38bdf8', marginBottom: '0.5rem' }}>Option 1 (Prudent / Optimal Choice)</h4>
                <div className="form-group">
                  <label className="form-label">Choice Title (EN / TE)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.option1TitleEn}
                    onChange={(e) => setFormData({ ...formData, option1TitleEn: e.target.value })}
                    placeholder="Choice 1 title"
                    required
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Financial Delta (₹)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.option1Impact}
                      onChange={(e) => setFormData({ ...formData, option1Impact: Number(e.target.value) })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Knowledge XP</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.option1Points}
                      onChange={(e) => setFormData({ ...formData, option1Points: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </div>

              {/* Option 2 */}
              <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', border: '1px solid var(--border-color)' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f59e0b', marginBottom: '0.5rem' }}>Option 2 (Alternative / Risky Choice)</h4>
                <div className="form-group">
                  <label className="form-label">Choice Title (EN / TE)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.option2TitleEn}
                    onChange={(e) => setFormData({ ...formData, option2TitleEn: e.target.value })}
                    placeholder="Choice 2 title"
                    required
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Financial Delta (₹)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.option2Impact}
                      onChange={(e) => setFormData({ ...formData, option2Impact: Number(e.target.value) })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Knowledge XP</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.option2Points}
                      onChange={(e) => setFormData({ ...formData, option2Points: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Scenario Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

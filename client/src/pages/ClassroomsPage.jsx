import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  School,
  Users,
  PlusCircle,
  Key,
  BookOpen,
  CheckCircle,
  AlertCircle,
  Sparkles,
  ClipboardList,
  GraduationCap,
  Calendar,
  X,
  Copy,
  ChevronRight,
  BarChart3,
} from 'lucide-react';

export const ClassroomsPage = () => {
  const { user, token, lang } = useAuth();
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  const [classrooms, setClassrooms] = useState([]);
  const [selectedClassroom, setSelectedClassroom] = useState(null);
  const [students, setStudents] = useState([]);
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modals
  const [createModal, setCreateModal] = useState({ open: false, name: '', section: 'A', school: '', description: '' });
  const [joinModal, setJoinModal] = useState({ open: false, joinCode: '' });
  const [assignmentModal, setAssignmentModal] = useState({ open: false, title: '', description: '', type: 'scenario', rewardPoints: 50 });

  const fetchClassroomDetails = async (cId) => {
    try {
      setError('');
      const res = await fetch(`/api/v1/classrooms/${cId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSelectedClassroom(data.data.classroom);

      // Fetch progress
      const progRes = await fetch(`/api/v1/classrooms/${cId}/progress`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (progRes.ok) {
        const progData = await progRes.json();
        setProgressData(progData.data);
      }

      // If teacher, fetch students list
      if (isTeacher) {
        const sRes = await fetch(`/api/v1/classrooms/${cId}/students`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (sRes.ok) {
          const sData = await sRes.json();
          setStudents(sData.data.students || []);
        }
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateClassroom = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/v1/classrooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(createModal),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess(`Classroom created! Join Code: ${data.data.classroom.joinCode}`);
      setClassrooms([data.data.classroom, ...classrooms]);
      setCreateModal({ open: false, name: '', section: 'A', school: '', description: '' });
      setSelectedClassroom(data.data.classroom);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleJoinClassroom = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/v1/classrooms/${joinModal.joinCode.trim().toUpperCase()}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ joinCode: joinModal.joinCode.trim().toUpperCase() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess('Successfully enrolled in classroom!');
      setJoinModal({ open: false, joinCode: '' });
      fetchClassroomDetails(data.data.classroom._id);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/v1/classrooms/${selectedClassroom._id}/assignments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(assignmentModal),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess('Assignment assigned to classroom cohort successfully!');
      setAssignmentModal({ open: false, title: '', description: '', type: 'scenario', rewardPoints: 50 });
      fetchClassroomDetails(selectedClassroom._id);
    } catch (err) {
      setError(err.message);
    }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setSuccess(`Join Code ${code} copied to clipboard!`);
    setTimeout(() => setSuccess(''), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.12) 0%, rgba(10, 15, 29, 0.8) 100%)',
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
              <School size={13} /> {lang === 'te' ? 'తరగతి గదులు & సమూహాలు' : 'Classrooms & Cohorts'}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 600 }}>• ASR District Pilot</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
            {lang === 'te' ? 'డిజిటల్ తరగతి నిర్వహణ' : 'Classroom & Student Cohort Management'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            {isTeacher
              ? 'Organize students, distribute scenario assignments, and monitor real-time financial literacy learning.'
              : 'Join your school classroom with your teacher’s code, complete assignments, and track your badges.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {isTeacher ? (
            <button onClick={() => setCreateModal({ ...createModal, open: true })} className="btn btn-primary">
              <PlusCircle size={16} />
              <span>{lang === 'te' ? '+ కొత్త తరగతి' : '+ Create Classroom'}</span>
            </button>
          ) : (
            <button onClick={() => setJoinModal({ ...joinModal, open: true })} className="btn btn-primary">
              <Key size={16} />
              <span>{lang === 'te' ? 'తరగతిలో చేరండి' : 'Join Classroom'}</span>
            </button>
          )}
        </div>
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

      {/* Selected Classroom View */}
      {selectedClassroom ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-card" style={{ border: '1px solid #0284c7' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span className="badge badge-student" style={{ background: '#0369a1', color: '#fff' }}>
                  Section {selectedClassroom.section}
                </span>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.4rem' }}>{selectedClassroom.name}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{selectedClassroom.school}</p>
                {selectedClassroom.description && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>{selectedClassroom.description}</p>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Classroom Join Code</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
                    <code style={{ fontSize: '1.25rem', fontWeight: 800, color: '#38bdf8', letterSpacing: '2px', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.6rem', borderRadius: '4px' }}>
                      {selectedClassroom.joinCode}
                    </code>
                    <button onClick={() => copyCode(selectedClassroom.joinCode)} className="btn btn-secondary" style={{ padding: '0.35rem 0.6rem' }} title="Copy Code">
                      <Copy size={14} />
                    </button>
                  </div>
                </div>

                {isTeacher && (
                  <button onClick={() => setAssignmentModal({ ...assignmentModal, open: true })} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                    <ClipboardList size={16} />
                    <span>Assign Task</span>
                  </button>
                )}
              </div>
            </div>

            {/* Quick Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Enrolled Students</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#38bdf8', marginTop: '0.25rem' }}>
                  {selectedClassroom.studentCount || 0}
                </div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active Assignments</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10b981', marginTop: '0.25rem' }}>
                  {selectedClassroom.assignmentsCount || progressData?.totalAssignments || 0}
                </div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Completion Rate</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fbbf24', marginTop: '0.25rem' }}>
                  {progressData?.overallCompletionRate ?? progressData?.personalCompletionRate ?? 0}%
                </div>
              </div>
            </div>
          </div>

          {/* Teacher View: Student Roster and Progress */}
          {isTeacher && progressData?.studentProgress && (
            <div className="glass-card">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={20} color="#38bdf8" />
                <span>Enrolled Students & Progress</span>
              </h3>

              {progressData.studentProgress.length > 0 ? (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '0.75rem' }}>Student Name</th>
                        <th style={{ padding: '0.75rem' }}>Completed Tasks</th>
                        <th style={{ padding: '0.75rem' }}>Progress %</th>
                        <th style={{ padding: '0.75rem' }}>Score Earned</th>
                        <th style={{ padding: '0.75rem', textAlign: 'right' }}>Virtual Cash</th>
                      </tr>
                    </thead>
                    <tbody>
                      {progressData.studentProgress.map((st) => (
                        <tr key={st.studentId} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                          <td style={{ padding: '0.75rem', fontWeight: 700 }}>{st.name}</td>
                          <td style={{ padding: '0.75rem' }}>{st.completedAssignments} / {st.totalAssignments}</td>
                          <td style={{ padding: '0.75rem' }}>
                            <span style={{ color: st.completionRate >= 50 ? '#10b981' : '#f59e0b', fontWeight: 700 }}>
                              {st.completionRate}%
                            </span>
                          </td>
                          <td style={{ padding: '0.75rem' }}>+{st.scoreEarned} XP</td>
                          <td style={{ padding: '0.75rem', textAlign: 'right', color: '#10b981', fontWeight: 700 }}>
                            ₹{(st.virtualCash || 5000).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No students enrolled yet. Share Join Code <strong>{selectedClassroom.joinCode}</strong> with students.
                </p>
              )}
            </div>
          )}

          {/* Student View: Assigned Tasks */}
          {!isTeacher && progressData?.assignments && (
            <div className="glass-card">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ClipboardList size={20} color="#38bdf8" />
                <span>My Classroom Assignments</span>
              </h3>

              {progressData.assignments.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {progressData.assignments.map((asg) => (
                    <div
                      key={asg.assignmentId}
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
                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{asg.title}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{asg.description}</div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span className="badge badge-student" style={{ background: asg.myStatus === 'completed' ? '#059669' : '#b45309' }}>
                          {asg.myStatus}
                        </span>
                        <span style={{ fontSize: '0.85rem', color: '#818cf8', fontWeight: 700 }}>
                          +{asg.rewardPoints} XP
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No assignments posted for this classroom yet.</p>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Empty State */
        <div className="glass-card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <School size={48} color="#38bdf8" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Welcome to ASR Classroom Hub</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '500px', margin: '0.5rem auto 1.5rem' }}>
            {isTeacher
              ? 'Create a classroom to generate a student join code and assign financial dilemmas.'
              : 'Enter a 6-character classroom code provided by your teacher to access school assignments.'}
          </p>

          {isTeacher ? (
            <button onClick={() => setCreateModal({ ...createModal, open: true })} className="btn btn-primary">
              <PlusCircle size={16} />
              <span>Create Your First Classroom</span>
            </button>
          ) : (
            <button onClick={() => setJoinModal({ ...joinModal, open: true })} className="btn btn-primary">
              <Key size={16} />
              <span>Enter Classroom Join Code</span>
            </button>
          )}
        </div>
      )}

      {/* Create Classroom Modal */}
      {createModal.open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="glass-card" style={{ maxWidth: '460px', width: '100%', background: '#111827' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>Create Classroom Cohort</h3>
            <form onSubmit={handleCreateClassroom}>
              <div className="form-group">
                <label className="form-label">Classroom Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={createModal.name}
                  onChange={(e) => setCreateModal({ ...createModal, name: e.target.value })}
                  placeholder="e.g. Class 10A Financial Champions"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Section / Batch</label>
                <input
                  type="text"
                  className="form-input"
                  value={createModal.section}
                  onChange={(e) => setCreateModal({ ...createModal, section: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">School / ITDA Institution</label>
                <input
                  type="text"
                  className="form-input"
                  value={createModal.school}
                  onChange={(e) => setCreateModal({ ...createModal, school: e.target.value })}
                  placeholder="e.g. Paderu High School, ASR District"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setCreateModal({ ...createModal, open: false })} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Generate Classroom & Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join Classroom Modal */}
      {joinModal.open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="glass-card" style={{ maxWidth: '400px', width: '100%', background: '#111827' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>Join Classroom</h3>
            <form onSubmit={handleJoinClassroom}>
              <div className="form-group">
                <label className="form-label">Enter 6-Character Join Code</label>
                <input
                  type="text"
                  maxLength="6"
                  className="form-input"
                  style={{ textTransform: 'uppercase', letterSpacing: '4px', fontSize: '1.25rem', textAlign: 'center', fontWeight: 800 }}
                  value={joinModal.joinCode}
                  onChange={(e) => setJoinModal({ ...joinModal, joinCode: e.target.value.toUpperCase() })}
                  placeholder="e.g. ASR89X"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setJoinModal({ ...joinModal, open: false })} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Enroll Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Assignment Modal */}
      {assignmentModal.open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="glass-card" style={{ maxWidth: '460px', width: '100%', background: '#111827' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>Assign Task to Classroom</h3>
            <form onSubmit={handleCreateAssignment}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={assignmentModal.title}
                  onChange={(e) => setAssignmentModal({ ...assignmentModal, title: e.target.value })}
                  placeholder="e.g. Solve Medical Emergency Dilemma"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description / Instructions</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={assignmentModal.description}
                  onChange={(e) => setAssignmentModal({ ...assignmentModal, description: e.target.value })}
                  placeholder="Read options carefully and prioritize low-interest emergency buffers."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Reward Points (XP)</label>
                <input
                  type="number"
                  min="10"
                  max="200"
                  className="form-input"
                  value={assignmentModal.rewardPoints}
                  onChange={(e) => setAssignmentModal({ ...assignmentModal, rewardPoints: Number(e.target.value) })}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setAssignmentModal({ ...assignmentModal, open: false })} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

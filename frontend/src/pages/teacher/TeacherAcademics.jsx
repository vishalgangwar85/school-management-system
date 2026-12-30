import React, { useCallback, useEffect, useState } from 'react';
import { FiBookOpen, FiClock, FiDownload, FiTrendingUp } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { PageHeader, Skeleton, EmptyState, ProgressBar, StatusBadge } from '../../components/shared/UI';

const TABS = [
  { id: 'syllabus', label: 'Syllabus & Progress' },
  { id: 'exams', label: 'Exams & Timetable' },
  { id: 'performance', label: 'Student Performance' },
];

export default function TeacherAcademics() {
  const [tab, setTab] = useState('syllabus');
  const [loading, setLoading] = useState(true);
  const [syllabusList, setSyllabusList] = useState([]);
  const [exams, setExams] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [performance, setPerformance] = useState([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sylRes, examRes, ttRes, perfRes] = await Promise.all([
        api.get('/teacher/syllabus'),
        api.get('/teacher/exams'),
        api.get('/teacher/timetable'),
        api.get('/teacher/performance'),
      ]);
      setSyllabusList(sylRes.data?.data || []);
      setExams(examRes.data?.data || []);
      setTimetable(ttRes.data?.data || []);
      setPerformance(perfRes.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load academic workspace');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const cycleChapterStatus = async (syllabusId, chapter) => {
    const order = ['pending', 'in_progress', 'completed'];
    const next = order[(order.indexOf(chapter.status || 'pending') + 1) % order.length];
    try {
      const res = await api.patch(`/teacher/syllabus/${syllabusId}/chapters/${chapter._id}`, { status: next });
      setSyllabusList((prev) => prev.map((s) => (s._id === syllabusId ? res.data.data : s)));
      toast.success(`Chapter marked ${next}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update chapter progress');
    }
  };

  return (
    <div>
      <PageHeader
        title="Syllabus, Exams & Performance"
        subtitle="Track chapter completion, schedules, exams, and class performance analytics"
        badge={{ text: 'ACADEMICS', color: 'cyan' }}
      />

      <div className="tabs" style={{ marginBottom: '1.25rem' }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Skeleton lines={5} />
      ) : (
        <>
          {tab === 'syllabus' && (
            syllabusList.length === 0 ? (
              <EmptyState icon="📘" title="No syllabus assigned" subtitle="Syllabi published by Admin for your classes or subjects will appear here" />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {syllabusList.map((syl) => {
                  const totalCh = syl.chapters?.length || 0;
                  const doneCh = (syl.chapters || []).filter((c) => c.status === 'completed').length;
                  const pct = totalCh ? Math.round((doneCh / totalCh) * 100) : 0;
                  return (
                  <div key={syl._id} className="card card-glow" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <FiBookOpen style={{ color: '#00e5ff' }} />
                          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9', fontSize: '1.05rem' }}>
                            {syl.class?.name || `Grade ${syl.grade}`} — {syl.subject}
                          </h3>
                          {syl.academicSession && <span className="badge badge-purple">{syl.academicSession}</span>}
                        </div>
                        {syl.title && <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '0.2rem' }}>{syl.title}</p>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {syl.documentUrl && (
                          <a href={syl.documentUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                            <FiDownload size={13} /> Syllabus PDF
                          </a>
                        )}
                        <div style={{ width: '130px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#94a3b8', marginBottom: '0.2rem' }}>
                            <span>Progress</span>
                            <strong style={{ color: '#34d399' }}>{pct}%</strong>
                          </div>
                          <ProgressBar value={pct} max={100} color="green" />
                        </div>
                      </div>
                    </div>

                    {Array.isArray(syl.chapters) && syl.chapters.length > 0 ? (
                      <div className="table-wrap">
                        <table className="table">
                          <thead>
                            <tr><th>Unit</th><th>Chapter</th><th>Learning Objectives</th><th>Status (Click to Cycle)</th></tr>
                          </thead>
                          <tbody>
                            {syl.chapters.map((ch) => (
                              <tr key={ch._id}>
                                <td style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{ch.unitName || `Ch ${ch.chapterNumber}`}</td>
                                <td style={{ fontWeight: 500, color: '#f1f5f9' }}>{ch.title}</td>
                                <td style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{Array.isArray(ch.learningObjectives) ? ch.learningObjectives.join(', ') : (ch.learningObjectives || '—')}</td>
                                <td>
                                  <button
                                    type="button"
                                    onClick={() => cycleChapterStatus(syl._id, ch)}
                                    className={`badge ${ch.status === 'completed' ? 'badge-green' : ch.status === 'in_progress' ? 'badge-cyan' : 'badge-amber'}`}
                                    style={{ cursor: 'pointer', border: 'none' }}
                                  >
                                    {ch.status || 'pending'}
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p style={{ fontSize: '0.82rem', color: '#64748b' }}>No chapter breakdown added yet.</p>
                    )}
                  </div>
                  );
                })}
              </div>
            )
          )}

          {tab === 'exams' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="card card-glow" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9', marginBottom: '0.85rem' }}>
                  Scheduled Examinations ({exams.length})
                </h3>
                {exams.length === 0 ? (
                  <EmptyState icon="📝" title="No examinations scheduled yet" />
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Exam Title</th><th>Type</th><th>Term</th><th>Class</th><th>Dates</th><th>Status</th></tr></thead>
                      <tbody>
                        {exams.map((ex) => (
                          <tr key={ex._id}>
                            <td style={{ fontWeight: 600, color: '#f1f5f9' }}>{ex.title}</td>
                            <td><span className="badge badge-purple">{ex.examType}</span></td>
                            <td>{ex.term}</td>
                            <td>{ex.class?.name || 'All'}</td>
                            <td style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                              {ex.startDate ? new Date(ex.startDate).toLocaleDateString('en-IN') : 'TBA'}
                              {ex.endDate ? ` — ${new Date(ex.endDate).toLocaleDateString('en-IN')}` : ''}
                            </td>
                            <td><StatusBadge status={ex.isPublished ? 'published' : 'scheduled'} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="card card-glow" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                  <FiClock style={{ color: '#38bdf8' }} />
                  <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>
                    Teaching Timetable ({timetable.length} Classes)
                  </h3>
                </div>
                {timetable.length === 0 ? (
                  <EmptyState icon="🗓️" title="No timetable entries assigned" />
                ) : (
                  <div className="page-grid grid-2">
                    {timetable.map((tt) => (
                      <div key={tt._id} style={{ padding: '1rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
                        <strong style={{ color: '#f1f5f9' }}>{tt.class?.name || `Grade ${tt.grade}-${tt.section}`}</strong>
                        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.6rem' }}>{tt.academicYear || ''}</p>
                        {(tt.schedule || []).map((dayBlock) => (
                          <div key={dayBlock.day} style={{ marginBottom: '0.45rem' }}>
                            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#00e5ff' }}>{dayBlock.day}: </span>
                            <span style={{ fontSize: '0.76rem', color: '#cbd5e1' }}>
                              {(dayBlock.periods || []).map((p) => `${p.startTime} ${p.subject}`).join(' • ') || '—'}
                            </span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'performance' && (
            <div className="card card-glow" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                <FiTrendingUp style={{ color: '#34d399' }} />
                <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>
                  Student Performance Summary ({performance.length})
                </h3>
              </div>
              {performance.length === 0 ? (
                <EmptyState icon="📊" title="No student performance records yet" />
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Student</th><th>Roll No</th><th>Class</th><th>Marks Avg</th><th>Exam Entries</th><th>Attendance</th></tr></thead>
                    <tbody>
                      {performance.map((row) => (
                        <tr key={row._id}>
                          <td style={{ fontWeight: 500, color: '#f1f5f9' }}>{row.name}</td>
                          <td style={{ fontFamily: "'JetBrains Mono',monospace", color: '#00e5ff' }}>{row.rollNumber}</td>
                          <td>{row.className}</td>
                          <td><strong style={{ color: row.avgPercentage >= 75 ? '#34d399' : '#fbbf24' }}>{row.avgPercentage ?? 0}%</strong></td>
                          <td>{row.examCount || 0}</td>
                          <td>{row.attendancePct != null ? `${row.attendancePct}%` : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

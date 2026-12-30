import React, { useEffect, useState } from 'react';
import { FiBookOpen, FiDownload, FiFileText } from 'react-icons/fi';
import api from '../../utils/api';
import { PageHeader, Skeleton, EmptyState, ProgressBar, StatusBadge } from '../../components/shared/UI';

const TABS = [
  { id: 'syllabus', label: 'Class Syllabus' },
  { id: 'materials', label: 'Study Materials & Downloads' },
  { id: 'exams', label: 'Upcoming Exams' },
];

export default function StudentAcademics() {
  const [tab, setTab] = useState('syllabus');
  const [loading, setLoading] = useState(true);
  const [syllabusList, setSyllabusList] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [exams, setExams] = useState([]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/student/syllabus'),
      api.get('/student/downloads'),
      api.get('/student/exams'),
    ])
      .then(([sylRes, dlRes, exRes]) => {
        setSyllabusList(sylRes.data?.data || []);
        setDownloads(dlRes.data?.data || []);
        setExams(exRes.data?.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        title="Syllabus, Study Materials & Exams"
        subtitle="Subject-wise syllabus breakdown, downloadable resources, and exam schedule"
        badge={{ text: 'SYLLABUS', color: 'cyan' }}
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
              <EmptyState icon="📚" title="No syllabus published yet" subtitle="Your class syllabus will appear here once published by Admin" />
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
                          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>{syl.subject}</h3>
                          {syl.academicSession && <span className="badge badge-purple">{syl.academicSession}</span>}
                        </div>
                        {syl.title && <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '0.2rem' }}>{syl.title}</p>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {syl.documentUrl && (
                          <a href={syl.documentUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                            <FiDownload size={13} /> Download PDF
                          </a>
                        )}
                        <div style={{ width: '120px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#94a3b8' }}>
                            <span>Completed</span>
                            <strong style={{ color: '#34d399' }}>{pct}%</strong>
                          </div>
                          <ProgressBar value={pct} max={100} color="green" />
                        </div>
                      </div>
                    </div>

                    {Array.isArray(syl.chapters) && syl.chapters.length > 0 && (
                      <div className="table-wrap">
                        <table className="table">
                          <thead><tr><th>Unit</th><th>Chapter</th><th>Learning Objectives</th><th>Status</th></tr></thead>
                          <tbody>
                            {syl.chapters.map((ch) => (
                              <tr key={ch._id || ch.chapterNumber}>
                                <td style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{ch.unitName || `Ch ${ch.chapterNumber}`}</td>
                                <td style={{ color: '#f1f5f9', fontWeight: 500 }}>{ch.title}</td>
                                <td style={{ color: '#94a3b8', fontSize: '0.78rem' }}>{Array.isArray(ch.learningObjectives) ? ch.learningObjectives.join(', ') : (ch.learningObjectives || '—')}</td>
                                <td><StatusBadge status={ch.status || 'pending'} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                  );
                })}
              </div>
            )
          )}

          {tab === 'materials' && (
            downloads.length === 0 ? (
              <EmptyState icon="📄" title="No study materials or downloads" />
            ) : (
              <div className="page-grid grid-2">
                {downloads.map((d) => (
                  <div key={d._id} className="card card-glow" style={{ padding: '1.15rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                    <div>
                      <span className="badge badge-purple">{d.category}</span>
                      <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, color: '#f1f5f9', marginTop: '0.4rem' }}>{d.title}</h3>
                      {d.description && <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.2rem' }}>{d.description}</p>}
                    </div>
                    <a href={d.fileUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
                      <FiDownload size={13} /> Open
                    </a>
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'exams' && (
            exams.length === 0 ? (
              <EmptyState icon="📝" title="No exam schedules published for your class" />
            ) : (
              <div className="card card-glow" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                  <FiFileText style={{ color: '#38bdf8' }} />
                  <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>Exam Schedule</h3>
                </div>
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Examination</th><th>Type</th><th>Term</th><th>Dates</th><th>Status</th></tr></thead>
                    <tbody>
                      {exams.map((ex) => (
                        <tr key={ex._id}>
                          <td style={{ fontWeight: 600, color: '#f1f5f9' }}>{ex.title}</td>
                          <td><span className="badge badge-purple">{ex.examType}</span></td>
                          <td>{ex.term}</td>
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
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}

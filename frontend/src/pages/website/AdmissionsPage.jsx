import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCheckCircle, FiDownload, FiFileText, FiSend, FiPrinter } from 'react-icons/fi';
import toast from 'react-hot-toast';
import SiteLayout from '../../components/website/SiteLayout';
import { useWebsite } from '../../context/WebsiteContext';
import api from '../../utils/api';
import usePageMeta from '../../utils/usePageMeta';

const INITIAL_FORM = {
  formType: 'enquiry',
  studentName: '',
  parentName: '',
  email: '',
  phone: '',
  applyingGrade: '',
  academicYear: '2026-2027',
  dateOfBirth: '',
  gender: '',
  previousSchool: '',
  address: '',
  message: '',
};

export default function AdmissionsPage() {
  const { schoolInfo, settings } = useWebsite();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  usePageMeta('Admissions', `Admission procedure, eligibility, required documents, and online enquiry/application for ${schoolInfo?.schoolName || 'EduMatrix Pro'}.`);

  const adm = settings?.admissionsInfo || {};
  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.studentName || !form.parentName || !form.email || !form.phone || !form.applyingGrade) {
      toast.error('Please fill all required fields');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/public/admissions', form);
      setConfirmation(data.data);
      setForm({ ...INITIAL_FORM, formType: form.formType });
      toast.success('Admission request submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>Admissions</span></div>
          <h1>Admissions & Enrollment</h1>
          <p>{adm.academicSession || 'Admissions'} — Step-by-step procedure, required documents, and online enquiry.</p>
        </div>
      </section>

      {/* Procedure, Eligibility, Documents, Fee Note */}
      <section className="site-section">
        <div className="site-container">
          <div className="site-grid-2" style={{ gap: '2rem', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="site-card">
                <div className="site-card-body">
                  <span className="site-badge" style={{ marginBottom: '0.6rem' }}>Step-by-Step</span>
                  <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.5rem', color: 'var(--navy-900)', marginBottom: '1rem' }}>Admission Procedure</h2>
                  <ol style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', color: 'var(--slate-700)' }}>
                    {(adm.procedureSteps || []).map((step, i) => <li key={i}>{step}</li>)}
                  </ol>
                </div>
              </div>

              <div className="site-card">
                <div className="site-card-body">
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)', marginBottom: '0.5rem' }}>Eligibility Criteria</h3>
                  <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem', marginBottom: '1.15rem' }}>{adm.eligibilityCriteria}</p>

                  <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)', marginBottom: '0.5rem' }}>Required Documents</h3>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {(adm.requiredDocuments || []).map((doc, i) => (
                      <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--slate-700)' }}>
                        <FiCheckCircle size={14} style={{ color: 'var(--blue-600)', flexShrink: 0 }} /> {doc}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="site-card" style={{ borderLeft: '4px solid var(--gold-500)' }}>
                <div className="site-card-body">
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)', marginBottom: '0.45rem' }}>Fee Information & Downloadable Form</h3>
                  <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem', marginBottom: '1rem' }}>{adm.feeNote}</p>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {adm.admissionFormUrl ? (
                      <a href={adm.admissionFormUrl} target="_blank" rel="noreferrer" className="site-btn site-btn-primary">
                        <FiDownload size={15} /> Download Admission Form (PDF)
                      </a>
                    ) : (
                      <Link to="/downloads" className="site-btn site-btn-outline">
                        <FiFileText size={15} /> Check Downloads & Forms
                      </Link>
                    )}
                    <button type="button" onClick={() => window.print()} className="site-btn site-btn-outline">
                      <FiPrinter size={15} /> Print Admission Guidelines
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Online Enquiry / Application Form */}
            <div className="site-card" style={{ borderTop: '4px solid var(--blue-600)' }}>
              <div className="site-card-body" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, formType: 'enquiry' }))}
                    className={`site-chip${form.formType === 'enquiry' ? ' active' : ''}`}
                  >
                    Admission Enquiry
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, formType: 'application' }))}
                    className={`site-chip${form.formType === 'application' ? ' active' : ''}`}
                  >
                    Online Application Form
                  </button>
                </div>

                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.5rem', color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                  {form.formType === 'application' ? 'Online Admission Application' : 'Admission Enquiry Form'}
                </h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--slate-500)', marginBottom: '1.25rem' }}>
                  Submissions are securely recorded for the {schoolInfo?.schoolName} Admissions Office.
                </p>

                {confirmation && (
                  <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: '10px', padding: '1rem 1.25rem', marginBottom: '1.25rem', color: '#166534' }}>
                    <strong>Submission Confirmed!</strong>
                    <div style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
                      Reference ID: <strong>{confirmation.referenceId}</strong> · Applicant: {confirmation.studentName} ({confirmation.applyingGrade})
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="site-grid-2" style={{ gap: '0.85rem' }}>
                    <div className="site-field">
                      <label className="site-label">Student Full Name *</label>
                      <input name="studentName" value={form.studentName} onChange={handleChange} className="site-input" placeholder="Student name" required />
                    </div>
                    <div className="site-field">
                      <label className="site-label">Parent / Guardian Name *</label>
                      <input name="parentName" value={form.parentName} onChange={handleChange} className="site-input" placeholder="Parent name" required />
                    </div>
                    <div className="site-field">
                      <label className="site-label">Email Address *</label>
                      <input name="email" type="email" value={form.email} onChange={handleChange} className="site-input" placeholder="parent@example.com" required />
                    </div>
                    <div className="site-field">
                      <label className="site-label">Phone Number *</label>
                      <input name="phone" value={form.phone} onChange={handleChange} className="site-input" placeholder="+91 98XXXXXXXX" required />
                    </div>
                    <div className="site-field">
                      <label className="site-label">Applying For Grade *</label>
                      <select name="applyingGrade" value={form.applyingGrade} onChange={handleChange} className="site-select" required>
                        <option value="">Select Grade</option>
                        {['Nursery', 'LKG', 'UKG', 'Class I', 'Class II', 'Class III', 'Class IV', 'Class V', 'Class VI', 'Class VII', 'Class VIII', 'Class IX', 'Class X', 'Class XI', 'Class XII'].map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                    <div className="site-field">
                      <label className="site-label">Academic Session</label>
                      <input name="academicYear" value={form.academicYear} onChange={handleChange} className="site-input" placeholder="2026-2027" />
                    </div>
                  </div>

                  {form.formType === 'application' && (
                    <div className="site-grid-2" style={{ gap: '0.85rem' }}>
                      <div className="site-field">
                        <label className="site-label">Date of Birth</label>
                        <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} className="site-input" />
                      </div>
                      <div className="site-field">
                        <label className="site-label">Gender</label>
                        <select name="gender" value={form.gender} onChange={handleChange} className="site-select">
                          <option value="">Select</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="site-field">
                        <label className="site-label">Previous School</label>
                        <input name="previousSchool" value={form.previousSchool} onChange={handleChange} className="site-input" placeholder="Previous school name" />
                      </div>
                      <div className="site-field">
                        <label className="site-label">Residential Address</label>
                        <input name="address" value={form.address} onChange={handleChange} className="site-input" placeholder="City, State" />
                      </div>
                    </div>
                  )}

                  <div className="site-field">
                    <label className="site-label">Questions / Additional Notes</label>
                    <textarea name="message" rows={3} value={form.message} onChange={handleChange} className="site-textarea" placeholder="Any queries regarding transport, curriculum, or interaction schedule..." />
                  </div>

                  <button type="submit" disabled={submitting} className="site-btn site-btn-primary" style={{ width: '100%' }}>
                    <FiSend size={15} /> {submitting ? 'Submitting...' : (form.formType === 'application' ? 'Submit Online Application' : 'Submit Admission Enquiry')}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

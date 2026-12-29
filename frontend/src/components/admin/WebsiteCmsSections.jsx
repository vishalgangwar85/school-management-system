import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { FiEdit2, FiPlus, FiSave, FiTrash2 } from 'react-icons/fi';
import api from '../../utils/api';
import {
  CmsModal,
  MediaUploadInput,
  StringListEditor,
  formatDisplayDate,
} from './WebsiteCmsHelpers';

/* ── 1. SCHOOL INFO & LEADERSHIP FORM ─────────────────────────────────── */
export function SchoolInfoTab({ schoolInfo, onSaved }) {
  const [form, setForm] = useState(() => ({
    schoolName: schoolInfo?.schoolName || '',
    tagline: schoolInfo?.tagline || '',
    establishedYear: schoolInfo?.establishedYear || '',
    affiliationBoard: schoolInfo?.affiliationBoard || '',
    affiliationNumber: schoolInfo?.affiliationNumber || '',
    gradesOffered: schoolInfo?.gradesOffered || '',
    introduction: schoolInfo?.introduction || '',
    history: schoolInfo?.history || '',
    vision: schoolInfo?.vision || '',
    mission: schoolInfo?.mission || '',
    educationalPhilosophy: schoolInfo?.educationalPhilosophy || '',
    coreValues: schoolInfo?.coreValues || [],
    principalName: schoolInfo?.principalName || '',
    principalDesignation: schoolInfo?.principalDesignation || 'Principal',
    principalPhotoUrl: schoolInfo?.principalPhotoUrl || '',
    principalMessage: schoolInfo?.principalMessage || '',
    directorName: schoolInfo?.directorName || '',
    directorDesignation: schoolInfo?.directorDesignation || 'Chairman / Director',
    directorPhotoUrl: schoolInfo?.directorPhotoUrl || '',
    directorMessage: schoolInfo?.directorMessage || '',
    address: schoolInfo?.address || '',
    phone: schoolInfo?.phone || '',
    admissionsPhone: schoolInfo?.admissionsPhone || '',
    email: schoolInfo?.email || '',
    admissionsEmail: schoolInfo?.admissionsEmail || '',
    officeHours: schoolInfo?.officeHours || '',
    campusStats: schoolInfo?.campusStats || [],
    socialLinks: {
      facebook: schoolInfo?.socialLinks?.facebook || '',
      instagram: schoolInfo?.socialLinks?.instagram || '',
      youtube: schoolInfo?.socialLinks?.youtube || '',
      linkedin: schoolInfo?.socialLinks?.linkedin || '',
    },
    seo: {
      metaTitle: schoolInfo?.seo?.metaTitle || '',
      metaDescription: schoolInfo?.seo?.metaDescription || '',
    },
  }));
  const [saving, setSaving] = useState(false);

  const setField = (key, val) => setForm((p) => ({ ...p, [key]: val }));
  const setNested = (group, key, val) =>
    setForm((p) => ({ ...p, [group]: { ...(p[group] || {}), [key]: val } }));

  const addStatRow = () =>
    setField('campusStats', [...(form.campusStats || []), { label: '', value: '' }]);

  const updateStatRow = (idx, key, val) =>
    setField(
      'campusStats',
      form.campusStats.map((row, i) => (i === idx ? { ...row, [key]: val } : row))
    );

  const removeStatRow = (idx) =>
    setField(
      'campusStats',
      form.campusStats.filter((_, i) => i !== idx)
    );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        campusStats: (form.campusStats || []).filter((s) => s.label?.trim() && s.value?.trim()),
      };
      const { data } = await api.put('/admin/website/school-info', payload);
      toast.success('School information updated');
      onSaved(data?.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update school info');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid-1" style={{ gap: '1.25rem' }}>
      <div className="card" style={{ padding: '1.25rem' }}>
        <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}>
          Identity, History, Vision & Mission
        </h3>
        <div className="form-grid">
          <div className="field">
            <label className="field-label">School Name</label>
            <input className="input" value={form.schoolName} onChange={(e) => setField('schoolName', e.target.value)} required />
          </div>
          <div className="field">
            <label className="field-label">Tagline</label>
            <input className="input" value={form.tagline} onChange={(e) => setField('tagline', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Established Year</label>
            <input className="input" value={form.establishedYear} onChange={(e) => setField('establishedYear', e.target.value)} placeholder="Optional" />
          </div>
          <div className="field">
            <label className="field-label">Grades Offered</label>
            <input className="input" value={form.gradesOffered} onChange={(e) => setField('gradesOffered', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Affiliation Board (Verified Only)</label>
            <input className="input" value={form.affiliationBoard} onChange={(e) => setField('affiliationBoard', e.target.value)} placeholder="Leave blank if unverified" />
          </div>
          <div className="field">
            <label className="field-label">Affiliation Number (Verified Only)</label>
            <input className="input" value={form.affiliationNumber} onChange={(e) => setField('affiliationNumber', e.target.value)} placeholder="Optional" />
          </div>
        </div>

        <div className="field">
          <label className="field-label">Introduction</label>
          <textarea className="input" rows={3} value={form.introduction} onChange={(e) => setField('introduction', e.target.value)} />
        </div>
        <div className="field">
          <label className="field-label">History & Background</label>
          <textarea className="input" rows={3} value={form.history} onChange={(e) => setField('history', e.target.value)} />
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="field-label">Vision</label>
            <textarea className="input" rows={3} value={form.vision} onChange={(e) => setField('vision', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Mission</label>
            <textarea className="input" rows={3} value={form.mission} onChange={(e) => setField('mission', e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label className="field-label">Educational Philosophy</label>
          <textarea className="input" rows={2} value={form.educationalPhilosophy} onChange={(e) => setField('educationalPhilosophy', e.target.value)} />
        </div>
        <StringListEditor
          label="Core Values"
          items={form.coreValues}
          onChange={(vals) => setField('coreValues', vals)}
          placeholder="Add core value..."
        />
      </div>

      <div className="card" style={{ padding: '1.25rem' }}>
        <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}>
          Leadership Messages
        </h3>
        <div className="form-grid">
          <div className="field">
            <label className="field-label">Principal Name</label>
            <input className="input" value={form.principalName} onChange={(e) => setField('principalName', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Principal Designation</label>
            <input className="input" value={form.principalDesignation} onChange={(e) => setField('principalDesignation', e.target.value)} />
          </div>
        </div>
        <MediaUploadInput
          label="Principal Photo"
          value={form.principalPhotoUrl}
          onChange={(url) => setField('principalPhotoUrl', url)}
          folder="leadership"
          accept="image/*"
        />
        <div className="field">
          <label className="field-label">Principal Welcome Message</label>
          <textarea className="input" rows={3} value={form.principalMessage} onChange={(e) => setField('principalMessage', e.target.value)} />
        </div>

        <div className="section-divider" />

        <div className="form-grid">
          <div className="field">
            <label className="field-label">Chairman / Director Name</label>
            <input className="input" value={form.directorName} onChange={(e) => setField('directorName', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Director Designation</label>
            <input className="input" value={form.directorDesignation} onChange={(e) => setField('directorDesignation', e.target.value)} />
          </div>
        </div>
        <MediaUploadInput
          label="Director Photo"
          value={form.directorPhotoUrl}
          onChange={(url) => setField('directorPhotoUrl', url)}
          folder="leadership"
          accept="image/*"
        />
        <div className="field">
          <label className="field-label">Chairman / Director Message</label>
          <textarea className="input" rows={3} value={form.directorMessage} onChange={(e) => setField('directorMessage', e.target.value)} />
        </div>
      </div>

      <div className="card" style={{ padding: '1.25rem' }}>
        <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}>
          Contact Details, Campus Highlights & SEO
        </h3>
        <div className="field">
          <label className="field-label">Campus Address</label>
          <input className="input" value={form.address} onChange={(e) => setField('address', e.target.value)} />
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="field-label">Main Phone</label>
            <input className="input" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Admissions Phone</label>
            <input className="input" value={form.admissionsPhone} onChange={(e) => setField('admissionsPhone', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Main Email</label>
            <input className="input" value={form.email} onChange={(e) => setField('email', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Admissions Email</label>
            <input className="input" value={form.admissionsEmail} onChange={(e) => setField('admissionsEmail', e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label className="field-label">Office Hours</label>
          <input className="input" value={form.officeHours} onChange={(e) => setField('officeHours', e.target.value)} />
        </div>

        <div className="form-grid">
          <div className="field">
            <label className="field-label">Facebook URL</label>
            <input className="input" value={form.socialLinks?.facebook || ''} onChange={(e) => setNested('socialLinks', 'facebook', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Instagram URL</label>
            <input className="input" value={form.socialLinks?.instagram || ''} onChange={(e) => setNested('socialLinks', 'instagram', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">YouTube URL</label>
            <input className="input" value={form.socialLinks?.youtube || ''} onChange={(e) => setNested('socialLinks', 'youtube', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">LinkedIn URL</label>
            <input className="input" value={form.socialLinks?.linkedin || ''} onChange={(e) => setNested('socialLinks', 'linkedin', e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0.75rem 0' }}>
          <label className="field-label" style={{ marginBottom: 0 }}>Campus Highlights / Stats</label>
          <button type="button" className="btn btn-ghost btn-sm" onClick={addStatRow}>
            <FiPlus /> Add Highlight
          </button>
        </div>
        {(form.campusStats || []).map((row, idx) => (
          <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <input className="input" placeholder="Label" value={row.label || ''} onChange={(e) => updateStatRow(idx, 'label', e.target.value)} />
            <input className="input" placeholder="Value" value={row.value || ''} onChange={(e) => updateStatRow(idx, 'value', e.target.value)} />
            <button type="button" className="btn btn-icon btn-icon-red" onClick={() => removeStatRow(idx)}>
              <FiTrash2 />
            </button>
          </div>
        ))}

        <div className="form-grid" style={{ marginTop: '0.75rem' }}>
          <div className="field">
            <label className="field-label">SEO Meta Title</label>
            <input className="input" value={form.seo?.metaTitle || ''} onChange={(e) => setNested('seo', 'metaTitle', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">SEO Meta Description</label>
            <input className="input" value={form.seo?.metaDescription || ''} onChange={(e) => setNested('seo', 'metaDescription', e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <FiSave /> {saving ? 'Saving...' : 'Save School Information'}
          </button>
        </div>
      </div>
    </form>
  );
}

/* ── 2. WEBSITE SETTINGS, WINGS, FACILITIES & COMMUNITY ────────────────── */
export function WebsiteSettingsTab({ settings, onSaved }) {
  const [form, setForm] = useState(() => ({
    logoUrl: settings?.logoUrl || '',
    shortName: settings?.shortName || 'EduMatrix Pro',
    heroHeadline: settings?.heroHeadline || '',
    heroSubheadline: settings?.heroSubheadline || '',
    primaryCtaText: settings?.primaryCtaText || 'Apply for Admission',
    secondaryCtaText: settings?.secondaryCtaText || 'Explore School',
    footerText: settings?.footerText || '',
    sections: {
      showAnnouncements: settings?.sections?.showAnnouncements !== false,
      showEvents: settings?.sections?.showEvents !== false,
      showGallery: settings?.sections?.showGallery !== false,
      showTestimonials: settings?.sections?.showTestimonials !== false,
      showAlumni: settings?.sections?.showAlumni !== false,
      showCareers: settings?.sections?.showCareers !== false,
    },
    teachingMethodology: settings?.teachingMethodology || '',
    examinationSystem: settings?.examinationSystem || '',
    admissionsInfo: {
      academicSession: settings?.admissionsInfo?.academicSession || '',
      eligibilityCriteria: settings?.admissionsInfo?.eligibilityCriteria || '',
      feeNote: settings?.admissionsInfo?.feeNote || '',
      admissionFormUrl: settings?.admissionsInfo?.admissionFormUrl || '',
      procedureSteps: settings?.admissionsInfo?.procedureSteps || [],
      requiredDocuments: settings?.admissionsInfo?.requiredDocuments || [],
    },
    academicWings: settings?.academicWings || [],
    facilities: settings?.facilities || [],
    achievements: settings?.achievements || [],
    testimonials: settings?.testimonials || [],
    alumni: settings?.alumni || [],
    careers: settings?.careers || [],
  }));
  const [saving, setSaving] = useState(false);

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const updateCollectionItem = (collection, idx, key, val) => {
    setForm((p) => ({
      ...p,
      [collection]: p[collection].map((item, i) => (i === idx ? { ...item, [key]: val } : item)),
    }));
  };

  const addCollectionItem = (collection, template) => {
    setForm((p) => ({ ...p, [collection]: [...(p[collection] || []), template] }));
  };

  const removeCollectionItem = (collection, idx) => {
    setForm((p) => ({ ...p, [collection]: p[collection].filter((_, i) => i !== idx) }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/admin/website/settings', form);
      toast.success('Website settings saved');
      onSaved(data?.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="grid-1" style={{ gap: '1.25rem' }}>
      <div className="card" style={{ padding: '1.25rem' }}>
        <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}>
          Branding, Hero Copy & Visibility Toggles
        </h3>
        <MediaUploadInput
          label="School Logo"
          value={form.logoUrl}
          onChange={(url) => setField('logoUrl', url)}
          folder="branding"
          accept="image/*"
        />
        <div className="form-grid">
          <div className="field">
            <label className="field-label">Short Brand Name</label>
            <input className="input" value={form.shortName} onChange={(e) => setField('shortName', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Primary Hero Button Text</label>
            <input className="input" value={form.primaryCtaText} onChange={(e) => setField('primaryCtaText', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Hero Headline</label>
            <input className="input" value={form.heroHeadline} onChange={(e) => setField('heroHeadline', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Secondary Hero Button Text</label>
            <input className="input" value={form.secondaryCtaText} onChange={(e) => setField('secondaryCtaText', e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label className="field-label">Hero Subheadline</label>
          <textarea className="input" rows={2} value={form.heroSubheadline} onChange={(e) => setField('heroSubheadline', e.target.value)} />
        </div>
        <div className="field">
          <label className="field-label">Footer Summary</label>
          <textarea className="input" rows={2} value={form.footerText} onChange={(e) => setField('footerText', e.target.value)} />
        </div>

        <label className="field-label">Homepage Section Toggles</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.5rem' }}>
          {Object.entries({
            showAnnouncements: 'Announcements',
            showEvents: 'Upcoming Events',
            showGallery: 'Gallery Preview',
            showTestimonials: 'Testimonials',
            showAlumni: 'Alumni Section',
            showCareers: 'Careers Section',
          }).map(([k, label]) => (
            <label key={k} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer' }} className="text-sm text-slate-300">
              <input
                type="checkbox"
                checked={Boolean(form.sections[k])}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    sections: { ...p.sections, [k]: e.target.checked },
                  }))
                }
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: '1.25rem' }}>
        <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}>
          Academics & Admissions Configuration
        </h3>
        <div className="form-grid">
          <div className="field">
            <label className="field-label">Teaching Methodology</label>
            <textarea className="input" rows={3} value={form.teachingMethodology} onChange={(e) => setField('teachingMethodology', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Examination System</label>
            <textarea className="input" rows={3} value={form.examinationSystem} onChange={(e) => setField('examinationSystem', e.target.value)} />
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="field-label">Admissions Academic Session</label>
            <input
              className="input"
              value={form.admissionsInfo.academicSession}
              onChange={(e) => setForm((p) => ({ ...p, admissionsInfo: { ...p.admissionsInfo, academicSession: e.target.value } }))}
            />
          </div>
          <div className="field">
            <label className="field-label">Admissions Fee Guidance Note</label>
            <input
              className="input"
              value={form.admissionsInfo.feeNote}
              onChange={(e) => setForm((p) => ({ ...p, admissionsInfo: { ...p.admissionsInfo, feeNote: e.target.value } }))}
            />
          </div>
        </div>
        <div className="field">
          <label className="field-label">Eligibility Criteria</label>
          <textarea
            className="input"
            rows={2}
            value={form.admissionsInfo.eligibilityCriteria}
            onChange={(e) => setForm((p) => ({ ...p, admissionsInfo: { ...p.admissionsInfo, eligibilityCriteria: e.target.value } }))}
          />
        </div>
        <MediaUploadInput
          label="Downloadable Admission Form (PDF)"
          value={form.admissionsInfo.admissionFormUrl}
          onChange={(url) => setForm((p) => ({ ...p, admissionsInfo: { ...p.admissionsInfo, admissionFormUrl: url } }))}
          folder="admissions"
          accept="application/pdf"
        />
        <div className="form-grid">
          <StringListEditor
            label="Admission Procedure Steps"
            items={form.admissionsInfo.procedureSteps}
            onChange={(vals) => setForm((p) => ({ ...p, admissionsInfo: { ...p.admissionsInfo, procedureSteps: vals } }))}
            placeholder="Add procedure step..."
          />
          <StringListEditor
            label="Required Documents"
            items={form.admissionsInfo.requiredDocuments}
            onChange={(vals) => setForm((p) => ({ ...p, admissionsInfo: { ...p.admissionsInfo, requiredDocuments: vals } }))}
            placeholder="Add required document..."
          />
        </div>
      </div>

      {/* Academic Wings */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 className="font-display font-semibold text-lg text-white">Academic Wings</h3>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => addCollectionItem('academicWings', { name: '', grades: '', summary: '', focusAreas: [] })}
          >
            <FiPlus /> Add Wing
          </button>
        </div>
        {form.academicWings.map((wing, idx) => (
          <div key={idx} style={{ padding: '0.85rem', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, marginBottom: '0.75rem' }}>
            <div className="form-grid">
              <div className="field">
                <label className="field-label">Wing Name</label>
                <input className="input" value={wing.name || ''} onChange={(e) => updateCollectionItem('academicWings', idx, 'name', e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label">Grades</label>
                <input className="input" value={wing.grades || ''} onChange={(e) => updateCollectionItem('academicWings', idx, 'grades', e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label className="field-label">Summary</label>
              <textarea className="input" rows={2} value={wing.summary || ''} onChange={(e) => updateCollectionItem('academicWings', idx, 'summary', e.target.value)} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
              <input
                className="input"
                placeholder="Focus areas (comma-separated)"
                value={(wing.focusAreas || []).join(', ')}
                onChange={(e) =>
                  updateCollectionItem(
                    'academicWings',
                    idx,
                    'focusAreas',
                    e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                  )
                }
              />
              <button type="button" className="btn btn-danger btn-sm" onClick={() => removeCollectionItem('academicWings', idx)}>
                <FiTrash2 />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Facilities */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 className="font-display font-semibold text-lg text-white">Campus Facilities</h3>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => addCollectionItem('facilities', { slug: '', name: '', category: 'Campus', description: '', highlights: [], imageUrl: '' })}
          >
            <FiPlus /> Add Facility
          </button>
        </div>
        {form.facilities.map((fac, idx) => (
          <div key={idx} style={{ padding: '0.85rem', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, marginBottom: '0.75rem' }}>
            <div className="form-grid">
              <div className="field">
                <label className="field-label">Facility Name</label>
                <input className="input" value={fac.name || ''} onChange={(e) => updateCollectionItem('facilities', idx, 'name', e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label">Slug (e.g., library, science-lab)</label>
                <input className="input" value={fac.slug || ''} onChange={(e) => updateCollectionItem('facilities', idx, 'slug', e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label">Category</label>
                <input className="input" value={fac.category || ''} onChange={(e) => updateCollectionItem('facilities', idx, 'category', e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label">Highlights (comma-separated)</label>
                <input
                  className="input"
                  value={(fac.highlights || []).join(', ')}
                  onChange={(e) =>
                    updateCollectionItem(
                      'facilities',
                      idx,
                      'highlights',
                      e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                    )
                  }
                />
              </div>
            </div>
            <MediaUploadInput
              label="Facility Image"
              value={fac.imageUrl}
              onChange={(url) => updateCollectionItem('facilities', idx, 'imageUrl', url)}
              folder="facilities"
              accept="image/*"
            />
            <div className="field">
              <label className="field-label">Description</label>
              <textarea className="input" rows={2} value={fac.description || ''} onChange={(e) => updateCollectionItem('facilities', idx, 'description', e.target.value)} />
            </div>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => removeCollectionItem('facilities', idx)}>
              <FiTrash2 /> Remove Facility
            </button>
          </div>
        ))}
      </div>

      {/* Achievements, Testimonials, Alumni, Careers */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 className="font-display font-semibold text-lg text-white">Achievements, Testimonials, Alumni & Careers</h3>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <label className="field-label" style={{ marginBottom: 0 }}>School Achievements & Awards</label>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => addCollectionItem('achievements', { title: '', year: '', category: '', description: '' })}>
            <FiPlus /> Add Award
          </button>
        </div>
        {form.achievements.map((item, idx) => (
          <div key={idx} className="form-grid" style={{ marginBottom: '0.5rem', alignItems: 'center' }}>
            <input className="input" placeholder="Title" value={item.title || ''} onChange={(e) => updateCollectionItem('achievements', idx, 'title', e.target.value)} />
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <input className="input" placeholder="Year / Category" value={item.year || ''} onChange={(e) => updateCollectionItem('achievements', idx, 'year', e.target.value)} />
              <input className="input" placeholder="Description" value={item.description || ''} onChange={(e) => updateCollectionItem('achievements', idx, 'description', e.target.value)} />
              <button type="button" className="btn btn-icon btn-icon-red" onClick={() => removeCollectionItem('achievements', idx)}>
                <FiTrash2 />
              </button>
            </div>
          </div>
        ))}

        <div className="section-divider" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <label className="field-label" style={{ marginBottom: 0 }}>Community Testimonials</label>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => addCollectionItem('testimonials', { name: '', role: '', quote: '', rating: 5 })}>
            <FiPlus /> Add Testimonial
          </button>
        </div>
        {form.testimonials.map((item, idx) => (
          <div key={idx} className="form-grid" style={{ marginBottom: '0.5rem', alignItems: 'center' }}>
            <input className="input" placeholder="Name" value={item.name || ''} onChange={(e) => updateCollectionItem('testimonials', idx, 'name', e.target.value)} />
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <input className="input" placeholder="Role" value={item.role || ''} onChange={(e) => updateCollectionItem('testimonials', idx, 'role', e.target.value)} />
              <input className="input" placeholder="Quote" value={item.quote || ''} onChange={(e) => updateCollectionItem('testimonials', idx, 'quote', e.target.value)} />
              <button type="button" className="btn btn-icon btn-icon-red" onClick={() => removeCollectionItem('testimonials', idx)}>
                <FiTrash2 />
              </button>
            </div>
          </div>
        ))}

        <div className="section-divider" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <label className="field-label" style={{ marginBottom: 0 }}>Alumni Spotlights</label>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => addCollectionItem('alumni', { name: '', batch: '', achievement: '', quote: '', photoUrl: '' })}>
            <FiPlus /> Add Alumni
          </button>
        </div>
        {form.alumni.map((item, idx) => (
          <div key={idx} className="form-grid" style={{ marginBottom: '0.5rem', alignItems: 'center' }}>
            <input className="input" placeholder="Alumni Name" value={item.name || ''} onChange={(e) => updateCollectionItem('alumni', idx, 'name', e.target.value)} />
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <input className="input" placeholder="Batch" value={item.batch || ''} onChange={(e) => updateCollectionItem('alumni', idx, 'batch', e.target.value)} />
              <input className="input" placeholder="Milestone / Achievement" value={item.achievement || ''} onChange={(e) => updateCollectionItem('alumni', idx, 'achievement', e.target.value)} />
              <button type="button" className="btn btn-icon btn-icon-red" onClick={() => removeCollectionItem('alumni', idx)}>
                <FiTrash2 />
              </button>
            </div>
          </div>
        ))}

        <div className="section-divider" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <label className="field-label" style={{ marginBottom: 0 }}>Career Openings</label>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => addCollectionItem('careers', { title: '', department: '', employmentType: 'Full-Time', description: '', isActive: true })}>
            <FiPlus /> Add Position
          </button>
        </div>
        {form.careers.map((item, idx) => (
          <div key={idx} className="form-grid" style={{ marginBottom: '0.5rem', alignItems: 'center' }}>
            <input className="input" placeholder="Role Title" value={item.title || ''} onChange={(e) => updateCollectionItem('careers', idx, 'title', e.target.value)} />
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <input className="input" placeholder="Department" value={item.department || ''} onChange={(e) => updateCollectionItem('careers', idx, 'department', e.target.value)} />
              <input className="input" placeholder="Description" value={item.description || ''} onChange={(e) => updateCollectionItem('careers', idx, 'description', e.target.value)} />
              <button type="button" className="btn btn-icon btn-icon-red" onClick={() => removeCollectionItem('careers', idx)}>
                <FiTrash2 />
              </button>
            </div>
          </div>
        ))}

        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <FiSave /> {saving ? 'Saving...' : 'Save Website Settings'}
          </button>
        </div>
      </div>
    </form>
  );
}

/* ── 3. ENQUIRIES TAB (ADMISSIONS + CONTACTS) ─────────────────────────── */
export function EnquiriesTab({ admissions, contacts, onRefresh }) {
  const [subTab, setSubTab] = useState('admissions');
  const [editing, setEditing] = useState(null);
  const [editStatus, setEditStatus] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const openEditor = (type, item) => {
    setEditing({ type, item });
    setEditStatus(item.status || 'new');
    setEditNotes(item.adminNotes || '');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const endpoint =
        editing.type === 'admission'
          ? `/admin/website/admissions/${editing.item._id}`
          : `/admin/website/contacts/${editing.item._id}`;
      await api.patch(endpoint, { status: editStatus, adminNotes: editNotes });
      toast.success('Enquiry updated');
      setEditing(null);
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (type, id) => {
    try {
      const endpoint =
        type === 'admission' ? `/admin/website/admissions/${id}` : `/admin/website/contacts/${id}`;
      await api.delete(endpoint);
      toast.success('Enquiry removed');
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${subTab === 'admissions' ? 'active' : ''}`}
          onClick={() => setSubTab('admissions')}
        >
          Admission Enquiries ({admissions.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${subTab === 'contacts' ? 'active' : ''}`}
          onClick={() => setSubTab('contacts')}
        >
          Contact Messages ({contacts.length})
        </button>
      </div>

      {subTab === 'admissions' ? (
        <div className="card">
          {admissions.length === 0 ? (
            <div className="empty">
              <div className="empty-title">No admission enquiries yet</div>
              <div className="empty-sub">Submissions from the public Admissions page will appear here.</div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Student / Parent</th>
                    <th>Grade</th>
                    <th>Contact</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {admissions.map((item) => (
                    <tr key={item._id}>
                      <td className="font-mono text-xs text-cyan">{item.referenceId}</td>
                      <td>
                        <div className="font-medium text-white">{item.studentName}</div>
                        <div className="text-xs text-slate-400">Parent: {item.parentName} ({item.formType})</div>
                      </td>
                      <td>{item.applyingGrade}</td>
                      <td>
                        <div>{item.phone}</div>
                        <div className="text-xs text-slate-400">{item.email}</div>
                      </td>
                      <td>
                        <span className={`badge ${item.status === 'admitted' ? 'badge-green' : item.status === 'new' ? 'badge-cyan' : 'badge-amber'}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="text-xs text-slate-400">{formatDisplayDate(item.createdAt)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          <button type="button" className="btn-icon btn-icon-cyan" onClick={() => openEditor('admission', item)}>
                            <FiEdit2 size={15} />
                          </button>
                          <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete('admission', item._id)}>
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          {contacts.length === 0 ? (
            <div className="empty">
              <div className="empty-title">No contact messages yet</div>
              <div className="empty-sub">Messages sent from the public Contact Us form will appear here.</div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Sender</th>
                    <th>Subject & Message</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <div className="font-medium text-white">{item.name}</div>
                        <div className="text-xs text-slate-400">{item.email} {item.phone ? `· ${item.phone}` : ''}</div>
                      </td>
                      <td>
                        <div className="font-medium text-slate-300">{item.subject}</div>
                        <div className="text-xs text-slate-400" style={{ maxWidth: 320 }}>{item.message}</div>
                      </td>
                      <td>
                        <span className={`badge ${item.status === 'resolved' ? 'badge-green' : item.status === 'new' ? 'badge-cyan' : 'badge-amber'}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="text-xs text-slate-400">{formatDisplayDate(item.createdAt)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          <button type="button" className="btn-icon btn-icon-cyan" onClick={() => openEditor('contact', item)}>
                            <FiEdit2 size={15} />
                          </button>
                          <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete('contact', item._id)}>
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {editing && (
        <CmsModal
          title={editing.type === 'admission' ? `Update Admission (${editing.item.referenceId})` : `Update Contact (${editing.item.name})`}
          onClose={() => setEditing(null)}
          size="modal-md"
        >
          <form onSubmit={handleUpdate}>
            {editing.item.message && (
              <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 8, marginBottom: '1rem' }}>
                <div className="field-label">Submitted Message</div>
                <p className="text-sm text-slate-300">{editing.item.message}</p>
              </div>
            )}
            <div className="field">
              <label className="field-label">Status</label>
              <select className="input" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                {editing.type === 'admission'
                  ? ['new', 'contacted', 'scheduled', 'admitted', 'closed'].map((s) => <option key={s} value={s}>{s}</option>)
                  : ['new', 'in_progress', 'resolved'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="field-label">Admin Notes</label>
              <textarea className="input" rows={3} value={editNotes} onChange={(e) => setEditNotes(e.target.value)} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Status</button>
            </div>
          </form>
        </CmsModal>
      )}
    </div>
  );
}

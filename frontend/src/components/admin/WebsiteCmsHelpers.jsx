import React, { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FiUpload, FiExternalLink, FiX, FiFile, FiPlus, FiTrash2 } from 'react-icons/fi';
import api from '../../utils/api';

const MAX_UPLOAD_BYTES = 4.4 * 1024 * 1024; // Keep safely under Vercel's 4.5 MB serverless limit

/**
 * Reusable media/PDF uploader backed by /api/admin/website/upload (Vercel Blob)
 * with direct HTTPS URL editing fallback.
 */
export function MediaUploadInput({
  label,
  value,
  onChange,
  onUploaded,
  folder = 'school-media',
  accept = 'image/*,application/pdf',
  placeholder = 'https://... or upload file',
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const isPdf = typeof value === 'string' && /\.pdf($|\?)/i.test(value);
  const isImage =
    typeof value === 'string' &&
    value.trim().length > 0 &&
    !isPdf &&
    (/^(https?:\/\/|\/images\/|data:image\/)/i.test(value));

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error('File exceeds 4.4 MB limit for serverless uploads. Compress it or paste an external HTTPS URL.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    setUploading(true);
    try {
      const { data } = await api.post('/admin/website/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploaded = data?.data;
      if (uploaded?.url) {
        onChange(uploaded.url);
        if (onUploaded) onUploaded(uploaded);
        toast.success('File uploaded to persistent storage');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          type="text"
          className="input"
          style={{ flex: '1 1 220px' }}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <FiUpload /> {uploading ? 'Uploading...' : 'Upload'}
        </button>
        {value && (
          <>
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost btn-sm"
              title="Open media URL"
            >
              <FiExternalLink />
            </a>
            <button
              type="button"
              className="btn btn-icon btn-icon-red"
              title="Clear URL"
              onClick={() => onChange('')}
            >
              <FiX />
            </button>
          </>
        )}
      </div>

      {isImage && (
        <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <img
            src={value}
            alt="Preview"
            style={{
              width: 72,
              height: 48,
              objectFit: 'cover',
              borderRadius: 6,
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          />
          <span className="text-xs text-slate-400">Preview loaded</span>
        </div>
      )}
      {isPdf && (
        <div style={{ marginTop: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }} className="text-xs text-cyan">
          <FiFile /> PDF attached
        </div>
      )}
    </div>
  );
}

/**
 * Editable list of short text strings (e.g., coreValues, requiredDocuments, procedureSteps).
 */
export function StringListEditor({ label, items = [], onChange, placeholder = 'Add item...' }) {
  const [draft, setDraft] = useState('');

  const addItem = () => {
    const clean = draft.trim();
    if (!clean) return;
    onChange([...(items || []), clean]);
    setDraft('');
  };

  const removeItem = (index) => {
    onChange((items || []).filter((_, i) => i !== index));
  };

  return (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <input
          type="text"
          className="input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
        />
        <button type="button" className="btn btn-ghost btn-sm" onClick={addItem}>
          <FiPlus /> Add
        </button>
      </div>
      {(items || []).length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
          {items.map((item, idx) => (
            <div
              key={`${idx}-${item}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                padding: '0.45rem 0.7rem',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 6,
              }}
            >
              <span className="text-sm text-slate-300">{item}</span>
              <button
                type="button"
                className="btn btn-icon btn-icon-red"
                onClick={() => removeItem(idx)}
                title="Remove"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Reusable portal modal shell matching dark portal styling.
 */
export function CmsModal({ title, onClose, size = 'modal-lg', children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal ${size}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="font-display font-semibold text-lg text-white">{title}</h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
            <FiX />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export const formatDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

export const formatDisplayDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

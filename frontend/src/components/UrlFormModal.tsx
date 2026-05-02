import { useState, useEffect, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { ShortUrlEntity } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface FormData {
  Url: string;
  Title: string;
  Vanity?: string;
}

interface Props {
  onClose: () => void;
  onSave: (data: FormData) => Promise<void>;
  editTarget?: ShortUrlEntity;
}

export default function UrlFormModal({ onClose, onSave, editTarget }: Props) {
  const [url, setUrl] = useState(editTarget?.Url ?? '');
  const [title, setTitle] = useState(editTarget?.Title ?? '');
  const [vanity, setVanity] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isEdit = !!editTarget;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave({ Url: url, Title: title, Vanity: vanity || undefined });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="url-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fade-in">
        <div className="flex justify-between items-center mb-5">
          <h2 id="url-modal-title" className="text-lg font-semibold text-gray-900">
            {isEdit ? 'Edit URL' : 'New Short URL'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Destination URL" required>
            <input
              id="f-url"
              type="url"
              required
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://example.com/long/path"
              className={inputCls}
            />
          </Field>

          <Field label="Title">
            <input
              id="f-title"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Descriptive title (optional)"
              className={inputCls}
            />
          </Field>

          {!isEdit && (
            <Field label="Custom slug" hint="Letters, numbers, hyphens, underscores. Leave blank to auto-generate.">
              <input
                id="f-vanity"
                type="text"
                value={vanity}
                onChange={e => setVanity(e.target.value.replace(/[^a-zA-Z0-9\-_]/g, ''))}
                placeholder="my-link"
                className={`${inputCls} font-mono`}
                maxLength={60}
              />
            </Field>
          )}

          {error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2.5 rounded-lg"
            >
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {saving && <LoadingSpinner size="sm" />}
              {isEdit ? 'Save changes' : 'Create URL'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow';

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}

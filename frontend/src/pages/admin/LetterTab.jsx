import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';

const FIELDS = ['letterTitle', 'letterBody', 'gallerySubtitle', 'videoSubtitle', 'homeMotto', 'galleryMotto'];

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wide text-indigo-900 mb-1">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-slate-500 mt-1">{hint}</p>}
    </div>
  );
}

export default function LetterTab() {
  const { adminApi } = useAuth();
  const toast = useToast();
  const [original, setOriginal] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [parts, setParts] = useState([]);
  const [preview, setPreview] = useState(false);

  const load = useCallback(() => {
    adminApi('/content')
      .then((data) => {
        setOriginal(data);
        if (data.original) {
          setParts(data.original.parts?.map((part) => part.message) || [data.original.message, '', '']);
        }
        setForm(data);
      })
      .catch((e) => toast.error(e.message));
  }, [adminApi, toast]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!form) {
    return (
      <div className="portal-card rounded-3xl p-10 flex justify-center text-indigo-700">
        <Spinner className="w-7 h-7" />
      </div>
    );
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const dirty = FIELDS.some((f) => form[f] !== original[f]);

  const saveParts = async () => {
    setSaving(true);
    try {
      const entry = await adminApi('/content/original-parts', {
        method: 'PATCH', body: { messages: parts },
      });
      setOriginal((data) => ({ ...data, original: entry }));
      setForm((data) => ({ ...data, original: entry }));
      setParts(entry.parts.map((part) => part.message));
      toast.success('Original messages saved in chronological order.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = Object.fromEntries(FIELDS.map((f) => [f, form[f] ?? '']));
      body.expectedUpdatedAt = original.updatedAt;
      const updated = await adminApi('/content', { method: 'PUT', body });
      setOriginal(updated);
      setForm(updated);
      toast.success('Home page saved. No chat message was added.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="portal-card rounded-3xl p-5 sm:p-6 space-y-5">
      <p className="text-sm text-indigo-900 font-semibold">
        Save Changes updates the student’s home page only.
        Manage older messages separately under Feedback.
      </p>
      {original.original && (!original.original.parts?.length || original.original.parts.length === 3) && (
        <details className="bg-white/80 border border-indigo-100 rounded-2xl p-4 text-sm">
          <summary className="font-bold cursor-pointer text-indigo-900">
            Original messages · 20 Dec 2026 · {original.original.parts?.length === 3 ? 'Review split' : 'Set message breaks'}
          </summary>
          <p className="mt-3 text-xs text-slate-700">Original letter, kept unchanged</p>
          <p className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap break-words bg-indigo-50 rounded-xl p-3">{original.original.message}</p>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            Keep the original wording, newest first. Move text between the boxes if needed.
            The chat displays the oldest message first.
          </p>
          {['6:10 PM', '7:20 AM', '3:31 AM'].map((time, i) => (
            <label className="block mt-3 text-xs text-indigo-900 font-bold" key={time}>
              {time} IST
              <textarea rows={3} className="portal-input p-3 mt-1 text-sm" value={parts[i] ?? ''} disabled={saving}
                onChange={(event) => setParts(parts.map((text, index) => index === i ? event.target.value : text))} />
            </label>
          ))}
          <button type="button" onClick={saveParts} disabled={parts.some((text) => !text.trim()) || saving}
            className="mt-3 bg-royal disabled:opacity-50 text-white rounded-xl font-bold px-3 py-2 text-xs">Save message breaks</button>
        </details>
      )}
      <Field label="Letter heading">
        <input
          value={form.letterTitle}
          onChange={set('letterTitle')}
          maxLength={120}
          className="portal-input px-4 py-2.5 font-semibold"
        />
      </Field>

      <Field label="Full letter message" hint="Press Enter for a new line. Leave a blank line between paragraphs.">
        <div className="flex gap-2 mb-2">
          <button
            type="button"
            onClick={() => setPreview(false)}
            className={`px-3 py-1 rounded-full text-xs font-bold ${!preview ? 'bg-royal text-white' : 'bg-white text-ink'}`}
          >
            ✏️ Edit
          </button>
          <button
            type="button"
            onClick={() => setPreview(true)}
            className={`px-3 py-1 rounded-full text-xs font-bold ${preview ? 'bg-royal text-white' : 'bg-white text-ink'}`}
          >
            👁️ Preview
          </button>
        </div>
        {preview ? (
          <div className="bg-white/90 rounded-2xl border border-indigo-100 p-4 max-h-80 overflow-y-auto letter-scrollbar">
            <p className="font-extrabold text-ink mb-2">{form.letterTitle}</p>
            <div className="text-sm leading-relaxed whitespace-pre-line text-ink font-medium">{form.letterBody}</div>
          </div>
        ) : (
          <textarea
            rows={12}
            value={form.letterBody}
            onChange={set('letterBody')}
            maxLength={20000}
            className="portal-input p-4 text-sm leading-relaxed resize-y"
          />
        )}
      </Field>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Image gallery subtitle">
          <input value={form.gallerySubtitle} onChange={set('gallerySubtitle')} maxLength={200} className="portal-input px-4 py-2.5 text-sm" />
        </Field>
        <Field label="Video gallery subtitle">
          <input value={form.videoSubtitle} onChange={set('videoSubtitle')} maxLength={200} className="portal-input px-4 py-2.5 text-sm" />
        </Field>
        <Field label="Home page motto (footer)">
          <input value={form.homeMotto} onChange={set('homeMotto')} maxLength={80} className="portal-input px-4 py-2.5 text-sm" />
        </Field>
        <Field label="Gallery motto (footer)">
          <input value={form.galleryMotto} onChange={set('galleryMotto')} maxLength={80} className="portal-input px-4 py-2.5 text-sm" />
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={saving || !dirty}
          className="portal-btn px-6 py-3 rounded-full text-white font-bold text-sm flex items-center gap-2"
        >
          {saving ? <Spinner className="w-4 h-4" /> : '💾'} Save Changes
        </button>
        {dirty && (
          <button
            type="button"
            onClick={() => setForm(original)}
            className="px-5 py-3 rounded-full bg-white text-ink font-bold text-sm hover:bg-slate-50"
          >
            ↺ Undo changes
          </button>
        )}
        {!dirty && <span className="text-xs text-slate-500 font-semibold">All changes saved</span>}
      </div>
    </form>
  );
}

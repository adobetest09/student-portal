import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import Pagination from '../../components/Pagination.jsx';
import { uploadToCloudinary } from '../../utils/cloudinaryUpload.js';
import { formatBytes, formatDateTime, formatDuration } from '../../utils/format.js';

const PER_PAGE = 12;
const stripExt = (name) => name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();

/* ---------------- Upload panel ---------------- */
function UploadPanel({ onUploaded }) {
  const { adminApi } = useAuth();
  const toast = useToast();
  const inputRef = useRef(null);
  const [queue, setQueue] = useState([]); // {id, file, title, progress, status, error}
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const addFiles = (fileList) => {
    const files = Array.from(fileList || []).filter(
      (f) => f.type.startsWith('image/') || f.type.startsWith('video/')
    );
    if (!files.length) return toast.error('Please choose image or video files.');
    setQueue((q) => [
      ...q,
      ...files.map((file) => ({
        id: `${file.name}-${file.size}-${Math.random()}`,
        file,
        title: stripExt(file.name),
        progress: 0,
        status: 'pending',
        error: '',
      })),
    ]);
  };

  const update = (id, patch) => setQueue((q) => q.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const startUpload = async () => {
    const pending = queue.filter((x) => x.status === 'pending' || x.status === 'error');
    if (!pending.length) return;
    setBusy(true);
    let okCount = 0;
    for (const item of pending) {
      update(item.id, { status: 'uploading', progress: 0, error: '' });
      try {
        const sig = await adminApi('/media/signature');
        const result = await uploadToCloudinary(item.file, sig, (p) => update(item.id, { progress: p }));
        await adminApi('/media', {
          method: 'POST',
          body: {
            title: item.title,
            type: result.resource_type === 'video' ? 'video' : 'image',
            publicId: result.public_id,
            duration: result.duration,
          },
        });
        update(item.id, { status: 'done', progress: 1 });
        okCount += 1;
      } catch (err) {
        update(item.id, { status: 'error', error: err.message });
      }
    }
    setBusy(false);
    if (okCount) {
      toast.success(`${okCount} file${okCount > 1 ? 's' : ''} added to the gallery!`);
      onUploaded();
    }
  };

  const clearFinished = () => setQueue((q) => q.filter((x) => x.status !== 'done'));
  const waiting = queue.filter((x) => x.status === 'pending' || x.status === 'error').length;

  return (
    <div className="portal-card rounded-3xl p-5 sm:p-6 space-y-4">
      <div>
        <h2 className="font-extrabold text-base text-ink">⬆️ Upload photos & videos</h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Files go straight to Cloudinary in chunks. Keep this tab open until uploads finish.
        </p>
      </div>

      <div
        onClick={() => !busy && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!busy) addFiles(e.dataTransfer.files);
        }}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition ${
          dragging ? 'border-indigo-600 bg-indigo-50' : 'border-indigo-300 bg-white/60 hover:bg-white/90'
        }`}
      >
        <div className="text-4xl mb-2">☁️</div>
        <p className="font-bold text-ink text-sm">Drag & drop files here, or click to choose</p>
        <p className="text-[11px] text-slate-500 mt-1">Images (JPG, PNG, WEBP…) and videos (MP4, MOV…). Multiple files allowed.</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          hidden
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {queue.length > 0 && (
        <div className="space-y-2.5">
          {queue.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl p-3 border border-indigo-100">
              <div className="flex items-center gap-3">
                <span className="text-xl shrink-0">{item.file.type.startsWith('video/') ? '🎬' : '🖼️'}</span>
                <input
                  value={item.title}
                  disabled={item.status === 'uploading' || item.status === 'done'}
                  onChange={(e) => update(item.id, { title: e.target.value })}
                  placeholder="Caption / title"
                  className="flex-1 min-w-0 text-sm font-semibold text-ink bg-transparent border-b border-indigo-100 focus:border-indigo-500 focus:outline-none py-1 disabled:opacity-70"
                />
                <span className="text-[11px] text-slate-500 shrink-0">{formatBytes(item.file.size)}</span>
                {item.status !== 'uploading' && item.status !== 'done' && (
                  <button
                    onClick={() => setQueue((q) => q.filter((x) => x.id !== item.id))}
                    className="text-slate-400 hover:text-red-500 text-sm font-bold px-1"
                    aria-label="Remove from queue"
                  >
                    ✕
                  </button>
                )}
                {item.status === 'done' && <span className="text-emerald-600 text-sm font-bold">✓</span>}
              </div>
              {(item.status === 'uploading' || item.status === 'done') && (
                <div className="mt-2 h-2 rounded-full bg-indigo-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${item.status === 'done' ? 'bg-emerald-500' : 'bg-gradient-to-r from-violet-600 to-blue-500'}`}
                    style={{ width: `${Math.round(item.progress * 100)}%` }}
                  />
                </div>
              )}
              {item.status === 'uploading' && (
                <p className="text-[11px] text-indigo-700 font-semibold mt-1">Uploading… {Math.round(item.progress * 100)}%</p>
              )}
              {item.status === 'error' && <p className="text-[11px] text-red-600 font-semibold mt-1">⚠️ {item.error}</p>}
            </div>
          ))}

          <div className="flex flex-wrap gap-2">
            <button
              onClick={startUpload}
              disabled={busy || !waiting}
              className="portal-btn px-6 py-2.5 rounded-full text-white font-bold text-sm flex items-center gap-2"
            >
              {busy ? <Spinner className="w-4 h-4" /> : '☁️'} {busy ? 'Uploading…' : `Upload ${waiting} file${waiting === 1 ? '' : 's'}`}
            </button>
            {queue.some((x) => x.status === 'done') && !busy && (
              <button onClick={clearFinished} className="px-4 py-2.5 rounded-full bg-white text-ink font-bold text-sm">
                Clear finished
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Add by link ---------------- */
function AddByLink({ onAdded }) {
  const { adminApi } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: 'image', title: '', url: '', posterUrl: '' });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.url.trim()) return toast.error('Please paste a link.');
    setSaving(true);
    try {
      await adminApi('/media', { method: 'POST', body: form });
      toast.success('Added to the gallery!');
      setForm({ type: form.type, title: '', url: '', posterUrl: '' });
      onAdded();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="portal-card rounded-3xl p-5 sm:p-6">
      <button onClick={() => setOpen((o) => !o)} className="w-full flex items-center justify-between font-extrabold text-ink text-sm">
        <span>🔗 Add from a link instead (optional)</span>
        <span className="text-indigo-700">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <form onSubmit={submit} className="mt-4 grid sm:grid-cols-2 gap-3 animate-fade-up">
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="portal-input px-4 py-2.5 text-sm"
          >
            <option value="image">Image</option>
            <option value="video">Video (direct .mp4 link)</option>
          </select>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Caption / title"
            className="portal-input px-4 py-2.5 text-sm"
          />
          <input
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            placeholder="https://…"
            className="portal-input px-4 py-2.5 text-sm sm:col-span-2"
          />
          {form.type === 'video' && (
            <input
              value={form.posterUrl}
              onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
              placeholder="Thumbnail image link (optional)"
              className="portal-input px-4 py-2.5 text-sm sm:col-span-2"
            />
          )}
          <button type="submit" disabled={saving} className="portal-btn px-6 py-2.5 rounded-full text-white font-bold text-sm sm:col-span-2 sm:justify-self-start">
            {saving ? 'Adding…' : '➕ Add link'}
          </button>
        </form>
      )}
    </div>
  );
}

/* ---------------- Single media card ---------------- */
function MediaCard({ item, onRenamed, onDeleted }) {
  const { adminApi } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [working, setWorking] = useState(false);

  const saveTitle = async () => {
    if (!title.trim() || title === item.title) {
      setEditing(false);
      setTitle(item.title);
      return;
    }
    setWorking(true);
    try {
      const updated = await adminApi(`/media/${item._id}`, { method: 'PATCH', body: { title } });
      onRenamed(updated);
      setEditing(false);
      toast.success('Caption updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setWorking(false);
    }
  };

  const remove = async () => {
    const where = item.source === 'cloudinary' ? ' It will also be deleted from Cloudinary.' : '';
    if (!window.confirm(`Delete "${item.title}"?${where} This cannot be undone.`)) return;
    setWorking(true);
    try {
      await adminApi(`/media/${item._id}`, { method: 'DELETE' });
      toast.success('Deleted.');
      onDeleted();
    } catch (err) {
      toast.error(err.message);
      setWorking(false);
    }
  };

  const thumb = item.thumbUrl || item.posterUrl || (item.type === 'image' ? item.url : null);

  return (
    <div className={`bg-white rounded-2xl p-2.5 shadow border border-indigo-100 flex flex-col ${working ? 'opacity-60' : ''}`}>
      <a href={item.url} target="_blank" rel="noreferrer" className="relative block h-32 rounded-xl overflow-hidden bg-indigo-900 mb-2">
        {thumb ? (
          <img src={thumb} alt={item.title} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl">🎬</div>
        )}
        <span className="absolute top-1.5 left-1.5 bg-black/65 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
          {item.type === 'video' ? '▶ video' : 'image'}
        </span>
        {item.source === 'url' && (
          <span className="absolute top-1.5 right-1.5 bg-amber-400 text-amber-950 text-[10px] font-bold px-2 py-0.5 rounded-full">
            link
          </span>
        )}
      </a>

      {editing ? (
        <div className="flex gap-1">
          <input
            autoFocus
            value={title}
            maxLength={150}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveTitle();
              if (e.key === 'Escape') {
                setEditing(false);
                setTitle(item.title);
              }
            }}
            className="flex-1 min-w-0 text-xs font-semibold border border-indigo-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <button onClick={saveTitle} className="text-xs font-bold px-2 rounded-lg bg-indigo-600 text-white">
            ✓
          </button>
        </div>
      ) : (
        <p className="font-bold text-xs text-ink truncate" title={item.title}>
          {item.title}
        </p>
      )}
      <p className="text-[10px] text-slate-500 mt-0.5">
        {[formatBytes(item.sizeBytes), formatDuration(item.duration), formatDateTime(item.createdAt)].filter(Boolean).join(' · ')}
      </p>

      <div className="grid grid-cols-2 gap-1.5 mt-2">
        <button
          onClick={() => setEditing(true)}
          disabled={working || editing}
          className="py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold disabled:opacity-50"
        >
          ✏️ Rename
        </button>
        <button
          onClick={remove}
          disabled={working}
          className="py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-[11px] font-bold disabled:opacity-50"
        >
          🗑️ Delete
        </button>
      </div>
    </div>
  );
}

/* ---------------- Tab ---------------- */
export default function MediaTab({ onChange }) {
  const { adminApi } = useAuth();
  const toast = useToast();
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const typeQ = filter === 'all' ? '' : `type=${filter}&`;
      const d = await adminApi(`/media?${typeQ}page=${page}&limit=${PER_PAGE}`);
      setData(d);
      if (d.page && d.page !== page) setPage(d.page);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [adminApi, filter, page, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = () => {
    load();
    onChange?.();
  };

  return (
    <div className="space-y-5">
      <UploadPanel onUploaded={refresh} />
      <AddByLink onAdded={refresh} />

      <div className="portal-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-extrabold text-base text-ink">📚 Gallery items ({data.total})</h2>
          <div className="flex gap-1 bg-white/80 rounded-full p-1">
            {['all', 'image', 'video'].map((f) => (
              <button
                key={f}
                onClick={() => {
                  setFilter(f);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${filter === f ? 'bg-royal text-white' : 'text-ink'}`}
              >
                {f === 'all' ? 'All' : `${f}s`}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-10 flex justify-center text-indigo-700">
            <Spinner className="w-7 h-7" />
          </div>
        ) : data.items.length === 0 ? (
          <p className="text-center text-sm text-slate-600 py-8">Nothing here yet. Upload something above! ☝️</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {data.items.map((item) => (
              <MediaCard
                key={item._id}
                item={item}
                onRenamed={(u) => setData((d) => ({ ...d, items: d.items.map((x) => (x._id === u._id ? u : x)) }))}
                onDeleted={refresh}
              />
            ))}
          </div>
        )}
        <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
      </div>
    </div>
  );
}

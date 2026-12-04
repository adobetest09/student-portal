import { useEffect, useRef } from 'react';
import { formatBytes } from '../utils/format.js';

export default function Lightbox({ items, index, onClose, onIndexChange }) {
  const item = items[index];
  const touchX = useRef(null);
  const hasMany = items.length > 1;

  const prev = () => onIndexChange((index - 1 + items.length) % items.length);
  const next = () => onIndexChange((index + 1) % items.length);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (hasMany && e.key === 'ArrowRight') next();
      if (hasMany && e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, items.length]);

  if (!item) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fade-up"
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || !hasMany) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
          touchX.current = null;
        }}
        className="relative max-w-5xl w-full bg-slate-950 rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-900 text-white">
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{item.title}</p>
            <p className="text-[11px] text-slate-400">
              {index + 1} / {items.length}
              {item.sizeBytes ? ` · ${formatBytes(item.sizeBytes)}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {item.type === 'image' && (
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold"
              >
                ↗ Open
              </a>
            )}
            <button onClick={onClose} className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold">
              ✕ Close
            </button>
          </div>
        </div>

        <div className="relative flex items-center justify-center bg-black min-h-[40vh] max-h-[80vh]">
          {item.type === 'video' ? (
            <video
              key={item._id}
              src={item.url}
              poster={item.posterUrl}
              controls
              autoPlay
              playsInline
              preload="metadata"
              className="w-full max-h-[78vh]"
            />
          ) : (
            <img key={item._id} src={item.url} alt={item.title} className="max-h-[78vh] w-auto object-contain animate-fade-up" />
          )}

          {hasMany && (
            <>
              <button
                onClick={prev}
                aria-label="Previous"
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white text-lg font-bold backdrop-blur"
              >
                ‹
              </button>
              <button
                onClick={next}
                aria-label="Next"
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white text-lg font-bold backdrop-blur"
              >
                ›
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

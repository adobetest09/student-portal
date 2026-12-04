function pageList(page, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push('…' + p);
    out.push(p);
  });
  return out;
}

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const base = 'w-9 h-9 rounded-full font-bold text-sm flex items-center justify-center shadow transition';
  return (
    <div className="flex items-center justify-center gap-2 mt-8 flex-wrap">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={`${base} bg-white/80 text-indigo-900 hover:bg-white disabled:opacity-40`}
        aria-label="Previous page"
      >
        ←
      </button>
      {pageList(page, totalPages).map((p) =>
        typeof p === 'string' ? (
          <span key={p} className="text-indigo-900/70 font-bold px-1">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={`${base} ${p === page ? 'bg-indigo-600 text-white scale-105' : 'bg-white/80 text-indigo-900 hover:bg-white'}`}
          >
            {p}
          </button>
        )
      )}
      <button
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={`${base} bg-white/80 text-indigo-900 hover:bg-white disabled:opacity-40`}
        aria-label="Next page"
      >
        →
      </button>
    </div>
  );
}

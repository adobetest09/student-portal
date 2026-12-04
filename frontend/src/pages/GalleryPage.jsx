import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Lightbox from '../components/Lightbox.jsx';
import Pagination from '../components/Pagination.jsx';
import { CameraIllustration } from '../components/Illustrations.jsx';
import { formatDuration } from '../utils/format.js';

const PER_PAGE = 12;

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-2xl bg-white/70 p-1.5 shadow-lg">
          <div className="skeleton w-full h-36 sm:h-44 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

export default function GalleryPage({ mode }) {
  const isVideo = mode === 'videos';
  const type = isVideo ? 'video' : 'image';
  const { content } = useOutletContext();
  const { studentApi } = useAuth();

  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    studentApi(`/media?type=${type}&page=${page}&limit=${PER_PAGE}`)
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [studentApi, type, page]);

  const changePage = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const subtitle = isVideo ? content?.videoSubtitle : content?.gallerySubtitle;

  return (
    <div className="max-w-4xl w-full mx-auto px-4 pt-5 pb-4">
      <div className="flex items-center justify-between gap-2 mb-4">
        <Link
          to="/home"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-ink bg-white/75 hover:bg-white px-3.5 py-1.5 rounded-full shadow-sm transition"
        >
          ← Back to Home
        </Link>
        <Link
          to={isVideo ? '/gallery/images' : '/gallery/videos'}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white bg-indigo-700/80 hover:bg-indigo-700 px-3.5 py-1.5 rounded-full shadow-sm transition"
        >
          {isVideo ? '🖼️ Images' : '🎬 Videos'} →
        </Link>
      </div>

      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-lg shrink-0 text-2xl">
            {isVideo ? '🎬' : '🖼️'}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
              {isVideo ? 'Video Gallery' : 'Image Gallery'}
            </h1>
            <p className="text-indigo-900 text-xs sm:text-sm font-medium mt-0.5">
              {subtitle || ' '}
              {!loading && data.total > 0 && (
                <span className="ml-1.5 text-indigo-900/60">
                  · {data.total} {isVideo ? 'video' : 'photo'}
                  {data.total === 1 ? '' : 's'}
                </span>
              )}
            </p>
          </div>
        </div>
        <CameraIllustration className="w-24 h-20 hidden sm:block shrink-0 animate-float" />
      </div>

      {error ? (
        <div className="portal-card rounded-3xl p-6 text-center text-red-600 font-semibold text-sm">⚠️ {error}</div>
      ) : loading ? (
        <SkeletonGrid />
      ) : data.items.length === 0 ? (
        <div className="portal-card rounded-3xl p-10 text-center">
          <div className="text-5xl mb-3">{isVideo ? '🎞️' : '📷'}</div>
          <p className="font-extrabold text-ink">No {isVideo ? 'videos' : 'photos'} yet</p>
          <p className="text-sm text-slate-600 mt-1">New photos will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5 stagger">
          {data.items.map((item, idx) => (
            <button
              type="button"
              key={item._id}
              onClick={() => setSelected(idx)}
              className="relative group text-left rounded-2xl overflow-hidden bg-white p-1.5 shadow-lg border-2 border-white hover:-translate-y-1 hover:shadow-2xl transition duration-300 focus:outline-none focus:ring-4 focus:ring-indigo-400/60"
            >
              <div className="relative w-full h-36 sm:h-44 rounded-xl overflow-hidden bg-indigo-100">
                {isVideo ? (
                  <>
                    {item.posterUrl || item.thumbUrl ? (
                      <img
                        src={item.posterUrl || item.thumbUrl}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-900 to-purple-800" />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/10 transition">
                      <div className="w-12 h-12 rounded-full bg-white/95 text-indigo-700 flex items-center justify-center shadow-lg pl-1 text-lg group-hover:scale-110 transition">
                        ▶
                      </div>
                    </div>
                    {item.duration ? (
                      <span className="absolute top-2 right-2 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {formatDuration(item.duration)}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <img
                    src={item.thumbUrl || item.url}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-2.5 pt-6 pb-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition">
                  <p className="text-white text-xs font-semibold truncate">{item.title}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {!loading && !error && <Pagination page={data.page || page} totalPages={data.totalPages} onChange={changePage} />}

      {selected !== null && data.items[selected] && (
        <Lightbox items={data.items} index={selected} onIndexChange={setSelected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

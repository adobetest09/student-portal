import './WelcomeBloom.css';

export default function WelcomeBloom({ name }) {
  return (
    <div className="welcome-bloom" role="status">
      <div className="welcome-art" aria-hidden="true">
        <div className="welcome-stem" />
        <div className="welcome-flower">
          {Array.from({ length: 16 }, (_, i) => (
            <i key={i} style={{ '--angle': (i * 45 + (i >= 8 ? 22.5 : 0)) + 'deg', '--delay': (180 + i * 38) + 'ms' }} />
          ))}
          <b />
        </div>
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} style={{ '--angle': (i * 45 + 12) + 'deg', '--delay': (620 + i * 75) + 'ms' }}>✦</span>
        ))}
      </div>
      <p className="text-sm tracking-widest font-bold uppercase text-indigo-700">Welcome back</p>
      <p className="mt-1 px-6 max-w-full break-words text-3xl font-extrabold text-ink">{name}</p>
    </div>
  );
}

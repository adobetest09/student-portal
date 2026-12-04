function BloomingFlower({ className = '', petalColor = '#ff85b3', innerColor = '#ffd166', size = 84 }) {
  return (
    <svg width={size} height={size * 1.45} viewBox="0 0 100 145" className={className} fill="none" aria-hidden="true">
      <path d="M50 145 Q47 105 50 56" stroke="#27266b" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M49 112 C30 106, 22 92, 34 86 C42 82, 48 98, 49 112 Z" fill="#2e2d7d" />
      <path d="M50 98 C70 92, 78 78, 66 72 C58 68, 52 84, 50 98 Z" fill="#393796" />
      <g className="animate-bloom">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <ellipse
            key={angle}
            cx="50"
            cy="33"
            rx="11"
            ry="22"
            fill={petalColor}
            fillOpacity="0.92"
            transform={`rotate(${angle} 50 54)`}
          />
        ))}
        <circle cx="50" cy="54" r="10" fill={innerColor} />
        <circle cx="50" cy="54" r="5" fill="#fff7cc" />
      </g>
    </svg>
  );
}

function Butterfly({ className = '', style }) {
  return (
    <svg width="26" height="22" viewBox="0 0 30 24" className={className} style={style} fill="none" aria-hidden="true">
      <path d="M14 12 C8 2, 1 4, 4 12 C1 18, 9 20, 14 14 Z" fill="#ffb3d9" fillOpacity="0.9" />
      <path d="M16 12 C22 2, 29 4, 26 12 C29 18, 21 20, 16 14 Z" fill="#ffd6e7" fillOpacity="0.9" />
      <line x1="15" y1="7" x2="15" y2="18" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function AnimatedFlowers({ motto }) {
  return (
    <footer className="relative w-full pt-14 pb-6 overflow-hidden select-none mt-auto z-0">
      <svg
        className="absolute bottom-0 left-0 w-full h-36 pointer-events-none"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0,110 C320,40 580,165 960,95 C1180,55 1340,90 1440,115 L1440,200 L0,200 Z" fill="#4a34a8" fillOpacity="0.65" />
        <path d="M0,145 C400,90 820,185 1440,120 L1440,200 L0,200 Z" fill="#2d1c7f" fillOpacity="0.92" />
      </svg>

      <span className="animate-firefly absolute bottom-24 left-[14%] w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_10px_#fde68a]" style={{ animationDelay: '0.2s' }} />
      <span className="animate-firefly absolute bottom-32 left-[38%] w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_#fff]" style={{ animationDelay: '1.1s' }} />
      <span className="animate-firefly absolute bottom-28 right-[22%] w-2 h-2 rounded-full bg-pink-200 shadow-[0_0_10px_#fbcfe8]" style={{ animationDelay: '0.7s' }} />
      <span className="animate-firefly absolute bottom-20 right-[42%] w-1.5 h-1.5 rounded-full bg-amber-100 shadow-[0_0_8px_#fef3c7]" style={{ animationDelay: '1.8s' }} />
      <span className="animate-firefly absolute bottom-36 left-[62%] w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_#fff]" style={{ animationDelay: '2.4s' }} />

      <Butterfly className="animate-butterfly absolute bottom-28 left-[18%]" />
      <Butterfly className="animate-butterfly absolute bottom-32 right-[16%]" style={{ animationDelay: '1.4s' }} />

      <div className="relative z-10 max-w-4xl mx-auto px-2 flex items-end justify-between">
        <div className="flex items-end -space-x-4">
          <BloomingFlower className="animate-sway-left" petalColor="#ff7eb3" innerColor="#ffe066" size={88} />
          <BloomingFlower className="animate-sway-right" petalColor="#d980fa" innerColor="#fff3b0" size={64} />
          <BloomingFlower className="animate-sway-left hidden sm:block" petalColor="#ffbe76" innerColor="#ffffff" size={54} />
        </div>

        {motto && (
          <div className="text-center pb-5 px-2 z-20">
            <p className="font-script text-xl sm:text-3xl leading-tight text-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.65)] tracking-wide">
              {motto}
            </p>
            <svg className="w-44 h-3 mx-auto mt-0.5 text-white/80" viewBox="0 0 200 14" fill="none" aria-hidden="true">
              <path d="M6 10 Q100 1 194 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>
        )}

        <div className="flex items-end -space-x-4">
          <BloomingFlower className="animate-sway-right hidden sm:block" petalColor="#ff9ff3" innerColor="#ffeaa7" size={56} />
          <BloomingFlower className="animate-sway-left" petalColor="#c56cf0" innerColor="#ffe066" size={66} />
          <BloomingFlower className="animate-sway-right" petalColor="#ffda79" innerColor="#ff793f" size={88} />
        </div>
      </div>
    </footer>
  );
}

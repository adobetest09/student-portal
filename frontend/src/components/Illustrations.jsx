export function LoginIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 280 190" className={className} fill="none" aria-hidden="true">
      <ellipse cx="140" cy="150" rx="115" ry="26" fill="#7c8cff" fillOpacity="0.45" />
      <path d="M55 42 L58 50 L66 53 L58 56 L55 64 L52 56 L44 53 L52 50 Z" fill="#fef08a" />
      <path d="M195 34 L197 40 L203 42 L197 44 L195 50 L193 44 L187 42 L193 40 Z" fill="#fef08a" />
      <path d="M215 24 L256 14 L236 44 L229 33 Z" fill="#ffffff" stroke="#dbeafe" strokeWidth="1.5" />
      <path d="M212 46 C198 62, 226 78, 240 64 C252 52, 232 42, 224 56" stroke="#ffffff" strokeWidth="2" strokeDasharray="4 4" />
      <rect x="64" y="124" width="122" height="24" rx="7" fill="#4f46e5" />
      <rect x="72" y="128" width="108" height="16" rx="4" fill="#fef3c7" />
      <path d="M92 128 V152 L98 147 L104 152 V128 Z" fill="#312e81" />
      <rect x="72" y="100" width="114" height="24" rx="7" fill="#3b82f6" />
      <rect x="80" y="104" width="100" height="16" rx="4" fill="#fffbeb" />
      <polygon points="128,44 188,68 128,92 68,68" fill="#1e1b4b" />
      <path d="M94 78 V96 C94 103 162 103 162 96 V78" fill="#312e81" />
      <path d="M168 74 V104" stroke="#facc15" strokeWidth="3" strokeLinecap="round" />
      <circle cx="168" cy="107" r="4" fill="#facc15" />
      <rect x="192" y="106" width="32" height="42" rx="8" fill="#eef2ff" />
      <rect x="199" y="76" width="6" height="30" rx="2" fill="#facc15" />
      <polygon points="199,76 202,68 205,76" fill="#fde68a" />
      <rect x="210" y="80" width="6" height="26" rx="2" fill="#4338ca" />
    </svg>
  );
}

export function ImagesIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 140 115" className={className} fill="none" aria-hidden="true">
      <rect x="38" y="14" width="76" height="62" rx="10" transform="rotate(8 38 14)" fill="#e0e7ff" stroke="#ffffff" strokeWidth="3" />
      <rect x="22" y="22" width="80" height="64" rx="10" transform="rotate(-6 22 22)" fill="#93c5fd" stroke="#ffffff" strokeWidth="3.5" />
      <circle cx="52" cy="42" r="8" fill="#facc15" />
      <polygon points="32,78 56,50 76,75" fill="#1d4ed8" />
      <polygon points="58,76 78,52 98,74" fill="#3b82f6" />
    </svg>
  );
}

export function VideoIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 140 115" className={className} fill="none" aria-hidden="true">
      <circle cx="102" cy="64" r="26" fill="#6366f1" stroke="#e0e7ff" strokeWidth="3" />
      <circle cx="102" cy="64" r="6" fill="#e0e7ff" />
      <circle cx="102" cy="49" r="4" fill="#e0e7ff" />
      <circle cx="102" cy="79" r="4" fill="#e0e7ff" />
      <circle cx="87" cy="64" r="4" fill="#e0e7ff" />
      <circle cx="117" cy="64" r="4" fill="#e0e7ff" />
      <rect x="22" y="36" width="74" height="54" rx="9" transform="rotate(-6 22 36)" fill="#1e1b4b" stroke="#c7d2fe" strokeWidth="2.5" />
      <rect x="20" y="22" width="74" height="13" rx="4" transform="rotate(-14 20 22)" fill="#312e81" stroke="#ffffff" strokeWidth="2" />
      <polygon points="52,50 52,72 72,61" fill="#ffffff" />
    </svg>
  );
}

export function CameraIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 110 85" className={className} fill="none" aria-hidden="true">
      <rect x="16" y="26" width="76" height="50" rx="14" fill="#6366f1" />
      <rect x="34" y="16" width="38" height="14" rx="5" fill="#4f46e5" />
      <circle cx="54" cy="51" r="18" fill="#1e1b4b" stroke="#e0e7ff" strokeWidth="4" />
      <circle cx="54" cy="51" r="8" fill="#818cf8" />
      <circle cx="78" cy="36" r="4" fill="#fef08a" />
    </svg>
  );
}

export function GradCapIcon({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}

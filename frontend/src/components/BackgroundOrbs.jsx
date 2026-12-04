// Soft blurred colour blobs that slowly drift behind the content.
export default function BackgroundOrbs() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      <div className="animate-orb absolute -top-24 -left-20 w-72 h-72 rounded-full bg-fuchsia-300/40 blur-3xl" />
      <div
        className="animate-orb absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-sky-300/40 blur-3xl"
        style={{ animationDelay: '-5s' }}
      />
      <div
        className="animate-orb absolute bottom-10 left-1/4 w-72 h-72 rounded-full bg-violet-400/30 blur-3xl"
        style={{ animationDelay: '-9s' }}
      />
    </div>
  );
}

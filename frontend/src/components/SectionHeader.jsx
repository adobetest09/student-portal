export default function SectionHeader({ icon, title, round = false, right }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <div
        className={`w-8 h-8 ${round ? 'rounded-full' : 'rounded-lg'} bg-indigo-700 text-white flex items-center justify-center shadow text-sm shrink-0`}
      >
        {icon}
      </div>
      <h2 className="text-lg sm:text-xl font-extrabold text-ink">{title}</h2>
      <div className="h-[2px] flex-1 bg-indigo-300/60 rounded-full" />
      {right}
    </div>
  );
}

export default function LoadingState({ label = "Loading..." }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-4 rounded-[28px] border border-dashed border-stone-300 bg-white/70 px-6 text-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-stone-200 border-t-bronze" />
      <p className="text-sm font-medium text-stone-600">{label}</p>
    </div>
  );
}

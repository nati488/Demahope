export default function Loading() {
  return (
    <div
      aria-live="polite"
      aria-label="Loading page"
      className="fixed top-0 left-0 right-0 h-[2px] z-50 overflow-hidden pointer-events-none bg-transparent"
    >
      <div className="h-full w-1/3 bg-gradient-to-r from-[#A84A24] via-[#D97A54] to-[#A84A24] animate-[pulse_0.8s_ease-in-out_infinite]" />
    </div>
  );
}

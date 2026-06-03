import { Rocket } from "lucide-react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold ${className}`}>
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/25">
        <Rocket className="h-4 w-4 text-white" strokeWidth={2.5} aria-hidden />
      </span>
      <span className="tracking-tight text-white">PitchKit</span>
    </span>
  );
}

import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-white/5">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-zinc-500 sm:flex-row">
        <Logo className="text-sm opacity-80" />
        <p>
          Built for{" "}
          <a
            href="https://dorahacks.io/hackathon/hackonvibe/detail"
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-pointer text-zinc-400 underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            HackOnVibe
          </a>{" "}
          · ship fast, validate early
        </p>
      </div>
    </footer>
  );
}

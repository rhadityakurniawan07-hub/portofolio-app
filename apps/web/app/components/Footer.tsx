"use client";

export function Footer() {
  return (
    <footer className="w-full border-t border-white/10">
      <div className="container flex flex-col items-center justify-between gap-3 py-6 sm:flex-row">
        <p className="text-center font-mono text-xs text-zinc-500 sm:text-left">
          © 2026 Muhammad Rhaditya Kurniawan • rhaditya.me
        </p>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="font-mono text-xs uppercase tracking-wider text-zinc-400 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          Back to Top ↑
        </button>
      </div>
    </footer>
  );
}

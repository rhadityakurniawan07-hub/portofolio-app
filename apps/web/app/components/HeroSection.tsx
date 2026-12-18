"use client";

import { useState } from "react";
import Link from "next/link";
import { Briefcase, Code, Cpu, Github, Mail, MessageSquare } from "lucide-react";
import { useProfileStore } from "@/stores/use-profile";

export function HeroSection() {
  const [copied, setCopied] = useState(false);
  const profile = useProfileStore((s) => s.profile);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      /* clipboard tidak tersedia, tetap tampilkan status */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nameWords = profile.name.trim().toUpperCase().split(/\s+/).filter(Boolean);
  const initials = (nameWords.map((w) => w[0]).slice(0, 2).join("") || "MR").toUpperCase();
  const displayName = profile.name
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  const isAvailable = profile.availabilityStatus === "available";

  const infoRows = [
    { label: "FOKUS", value: "Full-Stack Web Development", icon: Cpu },
    { label: "STACK", value: profile.specializations.join(", "), icon: Code },
    { label: "CURRENTLY", value: profile.availability, icon: Briefcase, status: true },
  ];

  const codeStack = profile.specializations.slice(0, 3);

  return (
    <section className="relative isolate" aria-labelledby="hero-heading">
      <div className="pointer-events-none absolute inset-0 -z-10 glow-red" aria-hidden="true" />
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-10">
        {/* Kolom Kiri - Konten Teks */}
        <div>
          <p className="eyebrow animate-fade-up">// SOFTWARE ENGINEER</p>

          <h1
            id="hero-heading"
            aria-label={profile.name.toUpperCase()}
            className="mt-4 text-4xl font-bold uppercase leading-[1.05] tracking-tight sm:text-5xl md:text-6xl"
          >
            {nameWords.map((word, i) => (
              <span key={`${word}-${i}`} aria-hidden="true" className="block overflow-hidden pb-1 -mb-1">
                <span
                  className={`animate-hero-line ${i === nameWords.length - 1 ? "text-red-500" : "text-white"}`}
                  style={{ animationDelay: `${0.08 + i * 0.1}s` }}
                >
                  {word}
                </span>
              </span>
            ))}
          </h1>

          <p className="animate-fade-up mt-5 text-lg font-medium text-zinc-200" style={{ animationDelay: "0.38s" }}>
            {profile.role}
          </p>
          <p className="animate-fade-up mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base" style={{ animationDelay: "0.48s" }}>
            {profile.bio}
          </p>

          {/* Tombol Aksi */}
          <div className="animate-fade-up mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "0.58s" }}>
            <Link href="#projects-heading" className="btn-primary">
              <Code className="h-4 w-4" aria-hidden="true" />
              Lihat Proyek
            </Link>
            <button
              onClick={handleCopyEmail}
              className="btn-secondary"
              aria-label={copied ? "Email disalin" : "Hubungi langsung"}
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {copied ? "Disalin!" : "Hubungi Langsung"}
              <span role="status" className="sr-only">
                {copied ? "Email disalin" : ""}
              </span>
            </button>
            {profile.whatsapp && (
              <a
                href={profile.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
            )}
          </div>

          {/* Meta Info */}
          <dl className="animate-fade-up mt-10 max-w-md" style={{ animationDelay: "0.68s" }}>
            {infoRows.map((row) => (
              <div key={row.label} className="flex items-center gap-4 border-b border-white/10 py-3 last:border-0">
                <dt className="w-28 shrink-0 font-mono text-xs uppercase tracking-wider text-zinc-500">
                  {row.label}
                </dt>
                <dd className="flex items-center gap-2 text-sm text-zinc-200">
                  <row.icon className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
                  {row.status && (
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${isAvailable ? "bg-emerald-500" : "bg-zinc-500"}`}
                      aria-hidden="true"
                    />
                  )}
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Kolom Kanan - Kartu Terminal Profil */}
        <div className="animate-hero-pop w-full" style={{ animationDelay: "0.25s" }}>
          <div className="overflow-hidden rounded-2xl border border-red-500/20 bg-[#0e0e12] shadow-2xl">
            {/* Top bar */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500/80" aria-hidden="true" />
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-yellow-500/80" aria-hidden="true" />
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500/80" aria-hidden="true" />
                <span className="ml-2 truncate font-mono text-[11px] text-zinc-500">~/profile/rhaditya.ts</span>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${
                  isAvailable
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border-zinc-600/40 bg-zinc-800/40 text-zinc-400"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${isAvailable ? "bg-emerald-500" : "bg-zinc-500"}`} aria-hidden="true" />
                {isAvailable ? "ONLINE" : "OFFLINE"}
              </span>
            </div>

            <div className="space-y-5 p-5">
              {/* Profil ringkas */}
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-500/15 font-mono text-sm font-bold text-red-400">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{displayName}</p>
                  <p className="truncate font-mono text-xs text-zinc-500">@rhaditya · {profile.role}</p>
                </div>
              </div>

              {/* Blok kode */}
              <pre className="overflow-x-auto rounded-lg border border-white/5 bg-black/40 p-4 font-mono text-[12px] leading-relaxed">
                <code>
                  <span className="code-keyword">const</span> <span className="text-zinc-200">developer</span> <span className="code-punct">=</span> <span className="code-punct">{"{"}</span>{"\n"}
                  {"  "}<span className="code-prop">name</span><span className="code-punct">:</span> <span className="code-string">&quot;{displayName}&quot;</span><span className="code-punct">,</span>{"\n"}
                  {"  "}<span className="code-prop">role</span><span className="code-punct">:</span> <span className="code-string">&quot;{profile.role}&quot;</span><span className="code-punct">,</span>{"\n"}
                  {"  "}<span className="code-prop">focus</span><span className="code-punct">:</span> <span className="code-punct">[</span><span className="code-string">&quot;Web Apps&quot;</span><span className="code-punct">, </span><span className="code-string">&quot;APIs&quot;</span><span className="code-punct">, </span><span className="code-string">&quot;UI/UX&quot;</span><span className="code-punct">]</span><span className="code-punct">,</span>{"\n"}
                  {"  "}<span className="code-prop">stack</span><span className="code-punct">:</span> <span className="code-punct">[</span>
                  {codeStack.map((tech, i) => (
                    <span key={tech}>
                      {i > 0 && <span className="code-punct">, </span>}
                      <span className="code-string">&quot;{tech}&quot;</span>
                    </span>
                  ))}
                  <span className="code-punct">]</span><span className="code-punct">,</span>{"\n"}
                  {"  "}<span className="code-prop">status</span><span className="code-punct">:</span> <span className="code-string">&quot;{isAvailable ? "Available" : "Unavailable"}&quot;</span>{"\n"}
                  <span className="code-punct">{"}"}</span>
                </code>
              </pre>
            </div>

            {/* Footer card */}
            <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3 font-mono text-[11px] text-zinc-500">
              <div className="flex items-center gap-4">
                {profile.github && (
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    GitHub
                  </a>
                )}
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Email
                </a>
              </div>
              <span>v1.0.0 / 2026</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

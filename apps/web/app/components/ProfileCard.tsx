"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { Check, Copy, Github, Linkedin, Mail, MessageSquare, Send } from "lucide-react";
import { useProfileStore } from "@/stores/use-profile";

const iconMap = {
  github: Github,
  send: Send,
  mail: Mail,
  messageSquare: MessageSquare,
  linkedin: Linkedin,
} as const;

export function ProfileCard() {
  const profile = useProfileStore((s) => s.profile);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      /* clipboard tidak tersedia, tetap tampilkan status */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isAvailable = profile.availabilityStatus === "available";

  const socialLinks = [
    { label: "GitHub", href: profile.github, icon: "github" as const, tone: "text-red-400" },
    { label: "WhatsApp", href: profile.whatsapp, icon: "messageSquare" as const, tone: "text-emerald-400" },
    { label: "Telegram", href: profile.telegram, icon: "send" as const, tone: "text-red-400" },
    { label: "LinkedIn", href: profile.linkedin, icon: "linkedin" as const, tone: "text-red-400" },
  ].filter((link) => Boolean(link.href));

  const rows: { label: string; content: ReactNode }[] = [
    { label: "NAMA LENGKAP", content: <span className="font-semibold text-white">{profile.name}</span> },
    { label: "PERAN / FOKUS", content: profile.role },
    { label: "SPESIALISASI", content: profile.specializations.join(" • ") },
    { label: "DOMISILI", content: profile.location },
    {
      label: "KETERSEDIAAN",
      content: (
        <span className={isAvailable ? "text-emerald-400" : "text-zinc-300"}>
          {profile.availability}
        </span>
      ),
    },
    {
      label: "EMAIL / KONTAK",
      content: (
        <span className="inline-flex flex-wrap items-center gap-2">
          <a href={`mailto:${profile.email}`} className="text-zinc-200 hover:text-red-400">
            {profile.email}
          </a>
          <button
            onClick={handleCopyEmail}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/5 hover:text-white focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-zinc-950"
            aria-label={copied ? "Email disalin" : "Salin email"}
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <span role="status" className="sr-only">
            {copied ? "Email disalin" : ""}
          </span>
        </span>
      ),
    },
    {
      label: "SOSIAL & REPOSITORI",
      content: (
        <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {socialLinks.map((link) => {
            const Icon = iconMap[link.icon];
            return (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 font-medium hover:underline ${link.tone}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {link.label}
              </a>
            );
          })}
        </span>
      ),
    },
  ];

  return (
    <section aria-labelledby="profil-heading" className="scroll-mt-24">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101014]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
          <h2 id="profil-heading" className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-red-500">
            // INFORMASI PROFIL
          </h2>
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            PROFIL.MD
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
          </span>
        </div>

        <dl className="divide-y divide-white/10">
          {rows.map((row) => (
            <div key={row.label} className="grid gap-1 px-6 py-4 sm:grid-cols-[180px_1fr] sm:items-center sm:gap-4">
              <dt className="font-mono text-xs uppercase tracking-wider text-zinc-500">{row.label}</dt>
              <dd className="text-sm text-zinc-200">{row.content}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 px-6 py-4 sm:flex-row">
          <p className="text-sm text-zinc-400">Ingin melihat hasil kerja/eksperimen proyek?</p>
          <Link href="#projects-heading" className="btn-primary">
            Lihat Semua Proyek
          </Link>
        </div>
      </div>

      {copied && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-md border border-emerald-500/30 bg-zinc-950 px-4 py-2 text-sm font-medium text-emerald-400 shadow-2xl animate-slide-in"
        >
          Email disalin ke clipboard
        </div>
      )}
    </section>
  );
}

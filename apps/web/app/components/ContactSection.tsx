"use client";

import { Mail, MessageSquare } from "lucide-react";
import { useProfileStore } from "@/stores/use-profile";

export function ContactSection() {
  const profile = useProfileStore((s) => s.profile);

  return (
    <section id="kontak" className="scroll-mt-28" aria-labelledby="contact-heading">
      <div className="relative overflow-hidden rounded-2xl border border-red-500/25 bg-gradient-to-br from-zinc-950 via-zinc-900 to-red-950/40 p-8 shadow-[0_0_80px_-30px_rgba(239,68,68,0.5)] md:p-12">
        <div className="pointer-events-none absolute inset-0 glow-red" aria-hidden="true" />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">// MARI BERKOLABORASI</p>
            <h2 id="contact-heading" className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Butuh developer untuk proyek web atau tim engineering Anda?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Hubungi saya langsung melalui email{" "}
              <a href={`mailto:${profile.email}`} className="text-red-400 hover:underline">
                {profile.email}
              </a>{" "}
              atau melalui WhatsApp untuk diskusi kebutuhan proyek.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`mailto:${profile.email}`} className="btn-primary">
              <Mail className="h-4 w-4" aria-hidden="true" />
              Tulis Email
            </a>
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
        </div>
      </div>
    </section>
  );
}

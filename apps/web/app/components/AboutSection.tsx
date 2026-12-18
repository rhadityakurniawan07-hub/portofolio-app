"use client";

import { MonitorSmartphone, Server, ShieldCheck } from "lucide-react";
import { useProfileStore } from "@/stores/use-profile";
import { TechBadge } from "./TechBadge";
import { TypewriterText } from "./TypewriterText";
import { useInViewOnce, usePrefersReducedMotion } from "@/hooks/use-in-view-once";

const SKILLS = [
  {
    title: "Arsitektur & Server",
    description:
      "Membangun API & backend yang rapi, aman, dan mudah diskalakan untuk kebutuhan bisnis.",
    icon: Server,
  },
  {
    title: "Kode Bersih & Type-Safe",
    description:
      "Menjaga kualitas kode dengan TypeScript, modularisasi, dan praktik terbaik agar mudah dirawat.",
    icon: ShieldCheck,
  },
  {
    title: "Fokus Pengguna",
    description:
      "Antarmuka responsif, cepat, intuitif, dan berorientasi pada pengalaman pengguna.",
    icon: MonitorSmartphone,
  },
] as const;

const ABOUT_P1 =
  "Saya adalah seorang programmer yang berfokus membangun perangkat lunak yang andal, rapi, dan mudah dikembangkan dalam jangka panjang. Bagi saya, menulis kode bukan sekadar membuat fitur berjalan, melainkan merancang solusi yang jelas, terukur, dan memberi dampak nyata bagi pengguna.";
const ABOUT_P2 =
  "Dalam setiap proyek, saya terbiasa memecah masalah kompleks menjadi langkah-langkah yang sistematis, menjaga kualitas kode agar mudah dipahami oleh tim, serta terus belajar mengikuti perkembangan teknologi web modern.";

export function AboutSection() {
  const profile = useProfileStore((s) => s.profile);
  const { ref, inView } = useInViewOnce<HTMLElement>(0.35);
  const reducedMotion = usePrefersReducedMotion();
  const start = inView || reducedMotion;
  const firstParagraph = profile.longBio || ABOUT_P1;

  return (
    <section ref={ref} className="scroll-mt-24" aria-labelledby="about-heading">
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        {/* Kolom Kiri - Card Keahlian Utama */}
        <div
          className={`rounded-2xl border border-white/10 bg-[#101014] p-6 ${start ? "animate-fade-up" : "opacity-0"}`}
        >
          <div className="mb-6 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-red-500">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" aria-hidden="true" />
            Keahlian Utama
          </div>
          <div className="divide-y divide-white/10">
            {SKILLS.map((skill) => (
              <div key={skill.title} className="flex gap-4 py-5 first:pt-0 last:pb-0">
                <skill.icon className="mt-0.5 h-5 w-5 shrink-0 text-red-500" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-100">{skill.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">{skill.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Kolom Kanan - Siapa Saya */}
        <div className="lg:pl-2">
          <p className="eyebrow">// TENTANG SAYA</p>

          <h2
            id="about-heading"
            className="scroll-mt-28 mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            <TypewriterText
              text="Siapa Saya"
              mode="char"
              speedMs={45}
              start={start}
            />
          </h2>

          <div className="mt-4 space-y-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            <p className={`${start ? "animate-fade-up delay-100" : "opacity-0"}`}>{firstParagraph}</p>
            <p className={`${start ? "animate-fade-up delay-200" : "opacity-0"}`}>{ABOUT_P2}</p>
          </div>

          <div className={`mt-6 flex flex-wrap gap-2 ${start ? "animate-fade-up delay-300" : "opacity-0"}`}>
            {profile.specializations.map((tech) => (
              <TechBadge key={tech} name={tech} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

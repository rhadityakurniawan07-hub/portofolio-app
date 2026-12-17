"use client";

import { useEffect, useState } from "react";
import { useProfileStore } from "@/stores/use-profile";
import { TechBadge } from "./TechBadge";
import { TypewriterText } from "./TypewriterText";
import { useInViewOnce, usePrefersReducedMotion } from "@/hooks/use-in-view-once";

// Efek untuk paragraf bio: "typewriter" (default) atau "fade" (judul tetap diketik, paragraf fade-up).
const BIO_EFFECT: "typewriter" | "fade" = "typewriter";

export function AboutSection() {
  const profile = useProfileStore((s) => s.profile);
  const [imgError, setImgError] = useState(false);
  const showPhoto = Boolean(profile.aboutPhotoUrl) && !imgError;

  const { ref, inView } = useInViewOnce<HTMLElement>(0.35);
  const reducedMotion = usePrefersReducedMotion();
  const [titleDone, setTitleDone] = useState(false);
  const [bioDone, setBioDone] = useState(false);

  const start = inView || reducedMotion;
  const badgesVisible =
    reducedMotion || (BIO_EFFECT === "fade" ? titleDone : bioDone);
  const bioText = profile.longBio || profile.bio;

  useEffect(() => {
    setImgError(false);
  }, [profile.aboutPhotoUrl]);

  return (
    <section ref={ref} className="editorial-section" aria-labelledby="about-heading">
      <div className="editorial-grid-2">
        {/* Kolom Kiri - Foto Profil dengan Filter Merah */}
        <div className="editorial-hero-right">
          <div className={`editorial-hero-photo ${start ? "animate-fade-up" : "opacity-0"}`}>
            <div className="editorial-hero-photo-inner">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-red-600/20 to-red-600/5 blur-2xl" />
              <div className="relative aspect-square rounded-xl border-2 border-red-600/50 bg-zinc-950 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-red-600/10 to-transparent" />
                {showPhoto ? (
                  <img
                    src={profile.aboutPhotoUrl}
                    alt={`Foto ${profile.name}`}
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-7xl font-bold text-red-600/20 uppercase font-mono">
                    {(profile.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("") || "FA").toUpperCase()}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Kolom Kanan - Konten Teks */}
        <div className="lg:pl-8">
          {/* Subtitle Merah */}
          <p className={`font-mono text-xs uppercase tracking-wider text-red-600 mb-2 ${start ? "animate-fade-up" : "opacity-0"}`}>
            ► TENTANG SAYA
          </p>

          {/* Judul - diketik per huruf */}
          <h2 id="about-heading" className="scroll-mt-28 text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-4">
            <TypewriterText
              text="Siapa Saya"
              mode="char"
              speedMs={45}
              start={start}
              onDone={() => setTitleDone(true)}
            />
          </h2>

          {/* Bio Panjang */}
          {BIO_EFFECT === "typewriter" ? (
            <p className="text-base text-muted-foreground mb-8 leading-relaxed max-w-xl">
              <TypewriterText
                text={bioText}
                mode="word"
                durationMs={3500}
                start={start && (titleDone || reducedMotion)}
                onDone={() => setBioDone(true)}
              />
            </p>
          ) : (
            <p className={`text-base text-muted-foreground mb-8 leading-relaxed max-w-xl ${titleDone ? "animate-fade-up" : "opacity-0"}`}>
              {bioText}
            </p>
          )}

          {/* Tech Stack Badges - stagger setelah teks selesai */}
          <div className="flex flex-wrap gap-2 mb-8">
            {profile.specializations.map((tech, index) => (
              <div
                key={tech}
                className={`transition-all duration-500 ${
                  badgesVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
                }`}
                style={{ transitionDelay: `${index * 90}ms` }}
              >
                <TechBadge name={tech} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { HeroSection } from "./components/HeroSection";
import { AboutSection } from "./components/AboutSection";
import { ProjectsSection } from "./components/ProjectsSection";
import { ContactSection } from "./components/ContactSection";
import { ProfileCard } from "./components/ProfileCard";
import { usePortfolioData } from "@/hooks/use-portfolio-data";

function PortfolioSkeleton() {
  return (
    <div className="container py-10 md:py-16" aria-busy="true" aria-label="Memuat portofolio">
      <div className="space-y-24 animate-pulse">
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="h-3 w-32 rounded bg-zinc-800" />
            <div className="h-12 w-4/5 rounded bg-zinc-800" />
            <div className="h-5 w-2/3 rounded bg-zinc-800" />
            <div className="h-20 rounded bg-zinc-800" />
          </div>
          <div className="h-72 rounded-2xl bg-zinc-800/60" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-64 rounded-2xl bg-zinc-800/60" />
          <div className="h-64 rounded-2xl bg-zinc-800/60" />
        </div>
        <div className="h-72 rounded-2xl bg-zinc-800/60" />
        <div className="h-56 rounded-2xl bg-zinc-800/60" />
      </div>
    </div>
  );
}

export default function Home() {
  const { loading } = usePortfolioData();

  if (loading) return <PortfolioSkeleton />;

  return (
    <div className="container space-y-24 py-10 md:py-16">
      <HeroSection />
      <AboutSection />
      <ProfileCard />
      <ProjectsSection />
      <ContactSection />
    </div>
  );
}

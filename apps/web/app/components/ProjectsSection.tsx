"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import { useProjectsStore } from "@/stores/use-projects";
import { useOwnerStore } from "@/stores/use-owner";
import { useToast } from "@/components/Toast";
import type { Project } from "@/data/profile";
import { ProjectCard } from "../components/ProjectCard";
import { ProjectModal } from "../components/ProjectModal";
import { DeleteConfirm } from "../components/DeleteConfirm";

const GAP = 20; // gap-5

export function ProjectsSection() {
  const projects = useProjectsStore((s) => s.projects);
  const removeProject = useProjectsStore((s) => s.removeProject);
  const ownerMode = useOwnerStore((s) => s.ownerMode);
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [deleteId, setDeleteId] = useState<number | string | null>(null);
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("SEMUA");

  // --- Carousel (only used when more than 3 projects are visible) ---
  const trackRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const dragRef = useRef({ down: false, startX: 0, startLeft: 0, moved: 0, captured: false });
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [interactPaused, setInteractPaused] = useState(false);
  const [docHidden, setDocHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [timerReset, setTimerReset] = useState(0);

  const allTechStacks = useMemo(
    () => Array.from(new Set(projects.flatMap((p) => p.techStack))).sort(),
    [projects]
  );
  const allCategories = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category))).sort(),
    [projects]
  );
  const pills = useMemo(
    () => Array.from(new Set(["SEMUA", ...allCategories, ...allTechStacks])),
    [allCategories, allTechStacks]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = projects;
    if (q) {
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (activeFilter !== "SEMUA") {
      result = result.filter(
        (p) => p.category === activeFilter || p.techStack.includes(activeFilter)
      );
    }
    return [...result].sort((a, b) => {
      const time = (project: Project) =>
        project.createdAt ? new Date(project.createdAt).getTime() : 0;
      return time(b) - time(a) || a.title.localeCompare(b.title);
    });
  }, [projects, query, activeFilter]);

  const carouselMode = visible.length > 3;

  const goToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current;
      const len = visible.length;
      if (!track || len === 0) return;
      const normalized = ((index % len) + len) % len;
      const first = track.children[0] as HTMLElement | undefined;
      const step = first ? first.offsetWidth + GAP : 0;
      track.scrollTo({ left: normalized * step, behavior: "smooth" });
      activeRef.current = normalized;
      setActiveIndex(normalized);
      setTimerReset((v) => v + 1);
    },
    [visible.length]
  );

  const goBy = (delta: number) => goToIndex(activeRef.current + delta);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);
    return () => mq.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    const syncVisibility = () => setDocHidden(document.hidden);
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  // Clamp position when filters/deletion shrink the list
  useEffect(() => {
    if (activeRef.current >= visible.length) {
      activeRef.current = 0;
      setActiveIndex(0);
      trackRef.current?.scrollTo({ left: 0 });
    }
  }, [visible.length]);

  const autoPaused =
    hoverPaused ||
    interactPaused ||
    docHidden ||
    reducedMotion ||
    !carouselMode ||
    visible.length <= 1;

  useEffect(() => {
    if (autoPaused) return;
    const id = setInterval(() => goToIndex(activeRef.current + 1), 4500);
    return () => clearInterval(id);
  }, [autoPaused, timerReset, goToIndex]);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || visible.length === 0) return;
    const first = track.children[0] as HTMLElement | undefined;
    if (!first) return;
    const step = first.offsetWidth + GAP;
    if (step <= 0) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    const idx =
      track.scrollLeft >= maxScroll - 2
        ? visible.length - 1
        : Math.min(visible.length - 1, Math.max(0, Math.round(track.scrollLeft / step)));
    if (idx !== activeRef.current) {
      activeRef.current = idx;
      setActiveIndex(idx);
    }
  };

  // Drag-to-scroll (mouse only; touch uses native scrolling)
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    setInteractPaused(true);
    if (e.pointerType !== "mouse") return;
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = { down: true, startX: e.clientX, startLeft: track.scrollLeft, moved: 0, captured: false };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag.down || !track || e.pointerType !== "mouse") return;
    const dx = e.clientX - drag.startX;
    drag.moved = Math.abs(dx);
    // Capture only after a real drag starts, so plain clicks on card links/buttons still land.
    if (!drag.captured && drag.moved > 6) {
      track.setPointerCapture(e.pointerId);
      drag.captured = true;
    }
    track.scrollLeft = drag.startLeft - dx;
  };

  const endDrag = (e?: ReactPointerEvent<HTMLDivElement>) => {
    if (e && dragRef.current.captured) {
      try {
        trackRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
    }
    dragRef.current.down = false;
    dragRef.current.captured = false;
    setInteractPaused(false);
  };

  const onClickCapture = (e: ReactMouseEvent) => {
    if (dragRef.current.moved > 6) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.moved = 0;
    }
  };

  const deleteTarget = deleteId != null ? projects.find((p) => p.id === deleteId) : undefined;

  const handleDelete = async () => {
    if (deleteId == null) return;

    try {
      const res = await fetch('/api/projects?id=' + encodeURIComponent(deleteId), {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menghapus proyek');
      }
      removeProject(deleteId);
      showToast("Proyek dihapus", "success");
      setDeleteId(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menghapus proyek';
      showToast(message, 'error');
    }
  };

  const cardHandlers = (project: Project) => ({
    project,
    onEdit: () => { setEditingId(project.id); setModalOpen(true); },
    onDelete: () => { setDeleteId(project.id); },
    canManage: ownerMode,
  });

  return (
    <section aria-labelledby="projects-heading" className="relative">
      <div className="mb-8">
        <p className="eyebrow">// KARYA &amp; REKAYASA</p>
        <h2 id="projects-heading" className="scroll-mt-28 mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Daftar Proyek Saya
        </h2>
        <p className="mt-2 text-zinc-400">Koleksi dan arsip hasil pembuatan aplikasi &amp; website pribadi.</p>
      </div>

      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
            <input
              type="search"
              placeholder="Cari proyek berdasarkan judul atau teknologi (cth: Next.js, CLI)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-zinc-900/80 py-2.5 pl-9 pr-4 text-sm text-white placeholder-zinc-400 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-zinc-950"
              aria-label="Cari proyek"
            />
          </div>

          {carouselMode && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goBy(-1)}
                aria-label="Proyek sebelumnya"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-zinc-900 text-zinc-200 transition-colors hover:border-red-500/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-[3.5rem] text-center font-mono text-xs text-zinc-400" aria-live="polite">
                {activeIndex + 1} / {visible.length}
              </span>
              <button
                type="button"
                onClick={() => goBy(1)}
                aria-label="Proyek berikutnya"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-zinc-900 text-zinc-200 transition-colors hover:border-red-500/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {ownerMode && (
            <button
              onClick={() => { setEditingId(null); setModalOpen(true); }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Simpan Proyek Baru
            </button>
          )}
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {pills.map((pill) => (
            <button
              key={pill}
              type="button"
              onClick={() => setActiveFilter(pill)}
              aria-pressed={activeFilter === pill}
              className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                activeFilter === pill
                  ? "border-red-500 bg-red-500/10 text-red-400"
                  : "border-white/10 bg-zinc-900 text-zinc-400 hover:text-white"
              }`}
            >
              {pill}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="py-10 text-center text-sm text-zinc-400">
          {query || activeFilter !== "SEMUA" ? "Belum ada proyek yang cocok." : "Belum ada proyek."}
        </div>
      ) : carouselMode ? (
        <>
          <div
            ref={trackRef}
            role="region"
            aria-label="Daftar proyek, geser atau seret untuk melihat lainnya"
            onScroll={handleScroll}
            onMouseEnter={() => setHoverPaused(true)}
            onMouseLeave={() => setHoverPaused(false)}
            onTouchStart={() => setInteractPaused(true)}
            onTouchEnd={() => setInteractPaused(false)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClickCapture={onClickCapture}
            className="no-scrollbar flex w-full cursor-grab snap-x snap-mandatory flex-row flex-nowrap items-stretch justify-start gap-5 overflow-x-auto pb-1 touch-pan-x active:cursor-grabbing"
          >
            {visible.map((project) => (
              <div
                key={project.id}
                className="w-[85vw] max-w-[340px] shrink-0 snap-start md:w-[calc((100%-2.5rem)/3)] md:max-w-none"
              >
                <ProjectCard {...cardHandlers(project)} />
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            {visible.map((project, i) => (
              <button
                key={project.id}
                type="button"
                onClick={() => goToIndex(i)}
                aria-label={`Ke proyek ${i + 1}: ${project.title}`}
                aria-current={i === activeIndex ? "true" : undefined}
                className={
                  i === activeIndex
                    ? "h-2 w-6 rounded-full bg-red-500 transition-all"
                    : "h-2 w-2 rounded-full bg-zinc-700 transition-all hover:bg-zinc-500"
                }
              />
            ))}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {visible.map((project) => (
            <ProjectCard key={project.id} {...cardHandlers(project)} />
          ))}
        </div>
      )}

      <ProjectModal open={modalOpen} editingId={editingId} onClose={() => { setModalOpen(false); setEditingId(null); }} />
      <DeleteConfirm open={deleteId != null} title={deleteTarget?.title ?? ""} onCancel={() => setDeleteId(null)} onConfirm={handleDelete} />
    </section>
  );
}

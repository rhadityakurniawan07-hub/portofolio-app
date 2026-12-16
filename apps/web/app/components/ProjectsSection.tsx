"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { useProjectsStore } from "@/stores/use-projects";
import { useOwnerStore } from "@/stores/use-owner";
import { useToast } from "@/components/Toast";
import type { Project } from "@/data/profile";
import { ProjectCard } from "../components/ProjectCard";
import { ProjectModal } from "../components/ProjectModal";
import { DeleteConfirm } from "../components/DeleteConfirm";

const CATEGORIES = ["Online", "CLI Package"] as const;

export function ProjectsSection() {
  const projects = useProjectsStore((s) => s.projects);
  const removeProject = useProjectsStore((s) => s.removeProject);
  const ownerMode = useOwnerStore((s) => s.ownerMode);
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [deleteId, setDeleteId] = useState<number | string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "az" | "category">("newest");
  const [showFilters, setShowFilters] = useState(false);

  // --- Horizontal carousel (auto-slide) ---
  const GAP = 24; // gap-6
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

  const q = query.trim().toLowerCase();
  const visible = useMemo(() => {
    let result = projects;
    if (q) {
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (selectedCategories.length > 0) {
      result = result.filter((p) => selectedCategories.includes(p.category));
    }
    if (selectedTech.length > 0) {
      result = result.filter((p) =>
        selectedTech.every((t) => p.techStack.includes(t))
      );
    }
    result = [...result].sort((a, b) => {
      const time = (project: Project) =>
        project.createdAt ? new Date(project.createdAt).getTime() : 0;
      switch (sortBy) {
        case "newest":
          return time(b) - time(a) || a.title.localeCompare(b.title);
        case "oldest":
          return time(a) - time(b) || a.title.localeCompare(b.title);
        case "az":
          return a.title.localeCompare(b.title);
        case "category":
          return a.category.localeCompare(b.category) || a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });
    return result;
  }, [projects, q, selectedCategories, selectedTech, sortBy]);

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
      setTimerReset((v) => v + 1); // restart auto-slide countdown after manual nav
    },
    [visible.length, GAP]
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
    hoverPaused || interactPaused || docHidden || reducedMotion || visible.length <= 1;

  useEffect(() => {
    if (autoPaused) return;
    const id = setInterval(() => goToIndex(activeRef.current + 1), 4500);
    return () => clearInterval(id); // cleanup on pause / reset / unmount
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
  const hasActiveFilters =
    selectedCategories.length > 0 || selectedTech.length > 0 || sortBy !== "newest";

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedTech([]);
    setSortBy("newest");
  };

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

  return (
    <section aria-labelledby="projects-heading" className="relative">
      <div className="mb-12">
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-red-500/25 bg-red-500/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-red-400">• ARSIP REPOSITORI PRIBADI</p>
        <h2 id="projects-heading" className="mt-1 mb-4 scroll-mt-28 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">Daftar Proyek Saya</h2>
        <p className="text-zinc-300 text-lg">Koleksi dan arsip hasil pembuatan aplikasi &amp; website pribadi.</p>
      </div>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          <input
            type="search"
            placeholder="Cari proyek berdasarkan judul atau teknologi (cth: Next.js, CLI)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-zinc-900/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-400 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-zinc-950"
            aria-label="Cari proyek"
          />
        </div>
        {ownerMode && (
          <button
            onClick={() => { setEditingId(null); setModalOpen(true); }}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            + Simpan Proyek Baru
          </button>
        )}
      </div>

      <div className="mb-6">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-zinc-900 px-4 py-2 text-sm font-medium uppercase tracking-wider text-zinc-100 transition-colors hover:bg-white/[0.05] focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-zinc-950"
          aria-expanded={showFilters}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filter &amp; Urutkan
          {hasActiveFilters && (
            <span className="inline-flex items-center justify-center rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
              {selectedCategories.length + selectedTech.length + (sortBy !== "newest" ? 1 : 0)}
            </span>
          )}
        </button>
      </div>

      {showFilters && (
        <div className="mt-6 space-y-4 sm:grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Kategori</label>
            <div className="flex flex-wrap gap-2">
              {(["Online", "CLI Package"] as const).map((cat) => (
                <label key={cat} className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${selectedCategories.includes(cat) ? "border-primary bg-primary/10 text-primary" : "border-zinc-700 text-muted-foreground hover:border-primary"}`}>
                  <input
                    type="checkbox"
                    value={cat}
                    checked={selectedCategories.includes(cat)}
                    onChange={(e) => setSelectedCategories((p) => e.target.checked ? [...p, cat] : p.filter((c) => c !== cat))}
                    className="w-4 h-4 rounded border-gray-600 text-primary focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-zinc-950"
                  />
                  {cat}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Teknologi</label>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-2">
              {allTechStacks.map((tech) => (
                <label key={tech} className={`inline-flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-1 text-xs font-mono font-medium transition-colors ${selectedTech.includes(tech) ? "border border-primary bg-primary/10 text-primary" : "border border-zinc-700 text-zinc-300 hover:border-primary"}`}>
                  <input
                    type="checkbox"
                    value={tech}
                    checked={selectedTech.includes(tech)}
                    onChange={(e) => setSelectedTech((p) => e.target.checked ? [...p, tech] : p.filter((t) => t !== tech))}
                    className="w-3.5 h-3.5 rounded border-gray-600 text-primary focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-zinc-950"
                  />
                  {tech}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Urutkan</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full rounded-md border border-zinc-700 bg-zinc-900/50 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="az">A-Z</option>
              <option value="category">Kategori</option>
            </select>
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="mt-6 py-10 text-center text-sm text-zinc-400">
          {q || selectedCategories.length || selectedTech.length || sortBy !== "newest"
            ? "Belum ada proyek yang cocok."
            : "Belum ada proyek."}
        </div>
      ) : (
        <>
          <div className="mt-8 mb-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => goBy(-1)}
              disabled={visible.length <= 1}
              aria-label="Proyek sebelumnya"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-zinc-900 text-zinc-200 transition-colors hover:border-red-500/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="font-mono text-xs text-zinc-400" aria-live="polite">
              {activeIndex + 1} / {visible.length}
            </span>
            <button
              type="button"
              onClick={() => goBy(1)}
              disabled={visible.length <= 1}
              aria-label="Proyek berikutnya"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-zinc-900 text-zinc-200 transition-colors hover:border-red-500/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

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
            className="no-scrollbar flex w-full cursor-grab flex-row flex-nowrap snap-x snap-mandatory items-stretch justify-start gap-6 overflow-x-auto pb-1 touch-pan-x active:cursor-grabbing"
          >
            {visible.map((project) => (
              <div
                key={project.id}
                className="w-[85vw] max-w-[340px] shrink-0 snap-start md:w-[400px] md:max-w-[420px]"
              >
                <ProjectCard project={project} onEdit={() => { setEditingId(project.id); setModalOpen(true); }} onDelete={() => { setDeleteId(project.id); }} canManage={ownerMode} />
              </div>
            ))}
          </div>

          {visible.length > 1 && (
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
          )}
        </>
      )}

      <ProjectModal open={modalOpen} editingId={editingId} onClose={() => { setModalOpen(false); setEditingId(null); }} />
      <DeleteConfirm open={deleteId != null} title={deleteTarget?.title ?? ""} onCancel={() => setDeleteId(null)} onConfirm={handleDelete} />
    </section>
  );
}
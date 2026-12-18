"use client";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Github, Pencil, Trash2 } from "lucide-react";
import type { Project } from "@/data/profile";

export function ProjectCard({ project, onEdit, onDelete, canManage }: { project: Project; onEdit: () => void; onDelete: () => void; canManage: boolean }) {
  const isOnline = [project.category, project.status].some((value) =>
    (value ?? "").toLowerCase().includes("online")
  );

  return (
    <article className="flex h-full flex-col rounded-xl border border-white/10 bg-[#101014] p-5 transition-colors hover:border-red-500/50">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
          <span className="truncate">TAHUN {project.year}</span>
          {isOnline ? (
            <span className="inline-flex shrink-0 items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-400">
              ONLINE
            </span>
          ) : (
            <span className="shrink-0 text-zinc-400">{project.category}</span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {canManage && (
            <>
              <button onClick={onEdit} className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-zinc-950" aria-label={`Edit ${project.title}`}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              <button onClick={onDelete} className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-white/5 hover:text-red-400 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-zinc-950" aria-label={`Hapus ${project.title}`}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
          {project.projectUrl && (
            <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="rounded-md p-1.5 text-zinc-300 transition-colors hover:bg-white/5 hover:text-white focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-zinc-950" aria-label={`Live demo ${project.title}`} title="Live Demo">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="rounded-md p-1.5 text-zinc-300 transition-colors hover:bg-white/5 hover:text-white focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-zinc-950" aria-label={`Repository GitHub ${project.title}`} title="GitHub Repository">
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <h3 className="mt-3 text-lg font-bold tracking-tight text-white md:text-xl">{project.title}</h3>
      <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-zinc-400">{project.description}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {project.techStack.map((t) => (
          <span key={t} className="rounded border border-white/10 bg-zinc-800 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-300">
            {t}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
        <Link
          href={`/projects/${project.id}`}
          className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-red-400 transition-colors hover:text-red-300"
        >
          Detail Proyek
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        {project.projectUrl && (
          <a
            href={project.projectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-zinc-300 transition-colors hover:text-white"
          >
            Live Demo
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}

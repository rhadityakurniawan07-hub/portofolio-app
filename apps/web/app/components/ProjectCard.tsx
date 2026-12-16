"use client";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Github } from "lucide-react";
import type { Project } from "@/data/profile";

export function ProjectCard({ project, onEdit, onDelete, canManage }: { project: Project; onEdit: () => void; onDelete: () => void; canManage: boolean }) {
  return (
    <article className="flex h-full flex-col bg-zinc-900/90 border border-white/15 rounded-2xl p-6 transition-colors hover:border-red-500/60">
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex flex-wrap items-center gap-2 text-xs font-mono font-medium tracking-wider">
            <span className="text-zinc-300">TAHUN {project.year}</span>
            {project.category === "Online" ? (
              <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-400">Online</span>
            ) : (
              <span className="text-zinc-300">{project.category}</span>
            )}
          </span>
          <div className="flex items-center gap-2">
            {canManage && (
              <>
                <button onClick={onEdit} className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-zinc-950" aria-label={`Edit ${project.title}`}>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 4 8 8 4-4 1.414-1.414c.78-.78 1.84-1.05 2.828-1.05.78 0 1.57.22 2.12.586l.707.707c.39.39.78.585 1.293.585.5 0 1-.19 1.414-.586l2.344-2.343a2 2 0 000-2.828l-4.242-4.243a2 2 0 00-2.828 0L6 14l-2 4 4-2 2-2 2-2 2-2 2-2 2-2z" /></svg>
                </button>
                <button onClick={onDelete} className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-red-400 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-zinc-950" aria-label={`Hapus ${project.title}`}>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v12a1 1 0 001 1h8a1 1 0 001-1V7" /></svg>
                </button>
              </>
            )}
            {project.projectUrl && (
              <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="rounded-md p-1.5 text-zinc-300 hover:bg-white/5 hover:text-white focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-zinc-950" aria-label={`Live demo ${project.title}`} title="Live Demo">
                <ExternalLink className="h-5 w-5" aria-hidden="true" />
              </a>
            )}
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="rounded-md p-1.5 text-zinc-300 hover:bg-white/5 hover:text-white focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-zinc-950" aria-label={`Repository GitHub ${project.title}`} title="GitHub Repository">
                <Github className="h-5 w-5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
        <div className="mt-4 space-y-1">
          <h3 className="text-xl md:text-2xl font-bold text-white tracking-tight">{project.title}</h3>
          {project.projectUrl && (
            <a
              href={project.projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate text-xs text-zinc-300 hover:text-red-400 underline decoration-zinc-600 hover:underline"
            >
              {project.projectUrl.replace(/^https?:\/\//, "")}
            </a>
          )}
        </div>
        <p className="line-clamp-3 text-sm text-zinc-300 leading-relaxed mt-2">{project.description}</p>
        <div className="flex flex-wrap gap-1.5 mt-4 mb-6">
          {project.techStack.map((t) => (
            <span key={t} className="rounded-md border border-white/10 bg-zinc-800 px-2.5 py-1 text-xs font-mono font-medium text-zinc-100">
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-auto border-t border-white/10 pt-4">
        <Link
          href={`/projects/${project.id}`}
          className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-red-500 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-zinc-950"
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          Ke Halaman Detail
        </Link>
      </div>
    </article>
  );
}
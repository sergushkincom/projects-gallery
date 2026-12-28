"use client";

import { ArrowUpRightIcon, GitBranchIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import {
  projectPath,
  queryTokens,
  topicLabel,
  type Project,
  type TopicId,
} from "@/data/projects";
import { HighlightText } from "@/components/highlight-text";
import { ProjectPoster } from "@/components/project-poster";
import { ProjectPreview } from "@/components/project-preview";
import { Button } from "@/components/ui/button";

const iconButton =
  "size-7 border-white/55 bg-black/40 text-white hover:bg-black/60 focus-visible:ring-white";

const tone: Record<TopicId, string> = {
  agentic: "bg-topic-agentic",
  spatial: "bg-topic-spatial",
  erp: "bg-topic-erp",
  tools: "bg-topic-tools",
};

function topicMatches(topic: TopicId, query: string) {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return false;
  const haystack = `${topic} ${topicLabel(topic)}`.toLowerCase();
  return tokens.some((token) => haystack.includes(token));
}

function canPlayPreview() {
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function cardIsActive(card: HTMLElement) {
  return Boolean(card.matches(":hover") || card.querySelector(":focus-visible"));
}

export function ProjectCard({
  project,
  priority,
  query,
}: {
  project: Project;
  priority: boolean;
  query: string;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const [previewActive, setPreviewActive] = useState(false);
  const [previewMounted, setPreviewMounted] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || !project.preview) return;

    const sync = () => {
      requestAnimationFrame(() => {
        const on = canPlayPreview() && cardIsActive(card);
        if (on) setPreviewMounted(true);
        setPreviewActive(on);
      });
    };

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    card.addEventListener("pointerenter", sync);
    card.addEventListener("pointerleave", sync);
    card.addEventListener("focusin", sync);
    card.addEventListener("focusout", sync);
    motion.addEventListener("change", sync);
    pointer.addEventListener("change", sync);

    return () => {
      card.removeEventListener("pointerenter", sync);
      card.removeEventListener("pointerleave", sync);
      card.removeEventListener("focusin", sync);
      card.removeEventListener("focusout", sync);
      motion.removeEventListener("change", sync);
      pointer.removeEventListener("change", sync);
    };
  }, [project.preview]);

  return (
    <article
      ref={cardRef}
      className="project-card group/card relative overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10"
      data-query={query.trim() ? "" : undefined}
    >
      <div className="project-card-media relative overflow-hidden rounded-xl">
        <ProjectPoster
          project={project}
          priority={priority}
          sizes="(min-width: 768px) 42rem, 100vw"
          className="project-card-image"
        />
        {project.preview && previewMounted ? (
          <ProjectPreview src={project.preview} active={previewActive} />
        ) : null}
      </div>
      <Link
        href={projectPath(project.slug)}
        prefetch={true}
        className="project-card-link absolute inset-0 z-10 rounded-xl outline-none"
      >
        <span className="sr-only">{project.name}</span>
      </Link>
      <div className="project-card-strip pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-black text-white">
        <div className="flex h-(--project-card-bar) items-center gap-1.5 px-2.5">
          <h2 className="min-w-0 flex-1 truncate text-xs font-medium" translate="no">
            <HighlightText text={project.name} query={query} />
          </h2>
          <div className="pointer-events-auto flex items-center gap-1.5">
            <Button
              nativeButton={false}
              variant="outline"
              size="icon"
              className={iconButton}
              aria-label={`${project.name} live demo, opens in a new tab`}
              render={
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" />
              }
            >
              <ArrowUpRightIcon aria-hidden="true" />
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              size="icon"
              className={iconButton}
              aria-label={`${project.name} repository, opens in a new tab`}
              render={
                <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" />
              }
            >
              <GitBranchIcon aria-hidden="true" />
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2 px-2.5 pt-0.5 pb-2.5">
          <ul className="flex min-w-0 shrink-0 items-center gap-1" aria-label="Topics">
            {project.topics.map((topic) => (
              <li key={topic}>
                <span
                  aria-hidden="true"
                  className={cn(
                    "block size-1.5 rounded-full",
                    tone[topic],
                    topicMatches(topic, query) && "ring-2 ring-white",
                  )}
                />
                <span className="sr-only">{topicLabel(topic)}</span>
              </li>
            ))}
          </ul>
          <p className="min-w-0 flex-1 truncate text-xs text-white/90">
            <HighlightText text={project.description} query={query} />
          </p>
        </div>
      </div>
    </article>
  );
}

"use client";

import { ArrowUpRightIcon, GitBranchIcon } from "lucide-react";
import Link from "next/link";
import type { Ref } from "react";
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
import { Button } from "@/components/ui/button";

const openLink =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-white px-3.5 text-sm font-medium text-black outline-none hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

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

export function ProjectCard({
  project,
  priority,
  query,
  picked = false,
  dimmed = false,
  openRef,
}: {
  project: Project;
  priority: boolean;
  query: string;
  picked?: boolean;
  dimmed?: boolean;
  openRef?: Ref<HTMLAnchorElement>;
}) {
  return (
    <article
      className="project-card group/card relative overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10"
      data-query={query.trim() ? "" : undefined}
      data-picked={picked ? "" : undefined}
      data-dimmed={dimmed ? "" : undefined}
    >
      <ProjectPoster
        project={project}
        priority={priority}
        sizes="(min-width: 768px) 42rem, 100vw"
        className="project-card-image"
      />
      <Link
        href={projectPath(project.slug)}
        prefetch={true}
        className="project-card-link absolute inset-0 z-10 rounded-xl outline-none"
      >
        <span className="sr-only">{project.name}</span>
      </Link>
      {picked ? (
        <div className="absolute top-3 right-3 z-30 flex items-center gap-2">
          <span className="rounded-md bg-black/70 px-2 py-1 text-xs font-medium text-white">
            Picked
          </span>
          <Link
            ref={openRef}
            href={projectPath(project.slug)}
            prefetch={true}
            data-surprise-open=""
            className={openLink}
          >
            Open
            <span className="sr-only"> {project.name}</span>
          </Link>
        </div>
      ) : null}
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

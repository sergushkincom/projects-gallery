"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import {
  filterProjects,
  parseTopics,
  projectSearchText,
  projects,
  topics,
  type TopicId,
} from "@/data/projects";
import { GallerySearch } from "@/components/gallery-search";
import { ProjectCard } from "@/components/project-card";
import { TopicFilters } from "@/components/topic-filters";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

function summary(count: number, total: number) {
  if (count === total) return `Showing all ${total} prototypes`;
  return `Showing ${count} of ${total} prototypes`;
}

function writeGallery(
  nextTopics: TopicId[],
  query: string,
  mode: "push" | "replace",
) {
  const params = new URLSearchParams();
  for (const topic of nextTopics) params.append("topic", topic);
  const trimmed = query.trim();
  if (trimmed) params.set("q", trimmed);
  const search = params.toString();
  const url = search
    ? `${window.location.pathname}?${search}`
    : window.location.pathname;
  if (mode === "replace") window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
}

function readGallery() {
  const params = new URLSearchParams(window.location.search);
  return {
    topics: parseTopics(params.getAll("topic")),
    query: params.get("q") ?? "",
  };
}

function clearBootFilter() {
  document.documentElement.removeAttribute("data-topics");
  document.documentElement.removeAttribute("data-query");
  for (const node of document.querySelectorAll("[data-search-hide]")) {
    node.removeAttribute("data-search-hide");
  }
}

export function Gallery() {
  const searchParams = useSearchParams();
  return (
    <GalleryView
      initialTopics={parseTopics(searchParams.getAll("topic"))}
      initialQuery={searchParams.get("q") ?? ""}
      active
    />
  );
}

export function GalleryFallback() {
  return <GalleryView initialTopics={[]} initialQuery="" active={false} />;
}

function GalleryView({
  initialTopics,
  initialQuery,
  active,
}: {
  initialTopics: TopicId[];
  initialQuery: string;
  active: boolean;
}) {
  const [selected, setSelected] = useState(initialTopics);
  const [query, setQuery] = useState(initialQuery);
  const searchRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();
  const instant = reduceMotion === true;
  const visible = filterProjects(projects, selected, query);
  const status = summary(visible.length, projects.length);
  const filtered = selected.length > 0 || query.trim().length > 0;

  useLayoutEffect(() => {
    if (!active) return;
    clearBootFilter();
    function onPop() {
      const next = readGallery();
      setSelected(next.topics);
      setQuery(next.query);
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [active]);

  function commitTopics(next: TopicId[]) {
    writeGallery(next, query, "push");
    setSelected(next);
  }

  function commitQuery(next: string) {
    writeGallery(selected, next, "replace");
    setQuery(next);
  }

  function toggle(id: TopicId) {
    const next = topics
      .map((topic) => topic.id)
      .filter((topicId) =>
        topicId === id ? !selected.includes(id) : selected.includes(topicId),
      );
    commitTopics(next);
  }

  function reset() {
    writeGallery([], "", "push");
    setSelected([]);
    setQuery("");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-0 z-30 -mx-4 border-b bg-background px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="order-2 min-w-0 flex-1 sm:order-1">
              <TopicFilters
                selected={selected}
                onToggle={toggle}
                onShowAll={() => commitTopics([])}
              />
            </div>
            <div className="order-1 sm:order-2">
              <GallerySearch
                value={query}
                onChange={commitQuery}
                inputRef={searchRef}
              />
            </div>
          </div>
          <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            {status}
          </p>
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty className="min-h-64 border">
          <EmptyHeader>
            <EmptyTitle>No prototypes match</EmptyTitle>
            <EmptyDescription>
              {filtered
                ? "Nothing matches this search and these filters."
                : "There are no live prototypes to show."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button type="button" className="min-h-11" onClick={reset}>
              Reset filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="grid list-none grid-cols-1 gap-8 md:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project, index) => {
              return (
                <motion.li
                  key={project.slug}
                  layout={!instant}
                  data-project={project.topics.join(" ")}
                  data-search={projectSearchText(project)}
                  className="min-w-0 scroll-mt-36"
                  initial={instant ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={instant ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={
                    instant
                      ? { duration: 0 }
                      : { type: "spring", duration: 0.28, bounce: 0 }
                  }
                >
                  <ProjectCard
                    project={project}
                    priority={index < 2}
                    query={query}
                  />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

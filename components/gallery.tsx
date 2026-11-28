"use client";

import { useLayoutEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import {
  filterProjects,
  parseTopics,
  projects,
  topics,
  type TopicId,
} from "@/data/projects";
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

function writeTopics(next: TopicId[]) {
  const params = new URLSearchParams();
  for (const topic of next) params.append("topic", topic);
  const query = params.toString();
  const url = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.pushState(null, "", url);
}

export function Gallery() {
  const searchParams = useSearchParams();
  return (
    <GalleryView
      initial={parseTopics(searchParams.getAll("topic"))}
      active
    />
  );
}

export function GalleryFallback() {
  return <GalleryView initial={[]} active={false} />;
}

function GalleryView({
  initial,
  active,
}: {
  initial: TopicId[];
  active: boolean;
}) {
  const [selected, setSelected] = useState(initial);
  const reduceMotion = useReducedMotion();
  const instant = reduceMotion === true;
  const visible = filterProjects(projects, selected);
  const status = summary(visible.length, projects.length);

  useLayoutEffect(() => {
    if (!active) return;
    document.documentElement.removeAttribute("data-topics");
    function onPop() {
      setSelected(
        parseTopics(new URLSearchParams(window.location.search).getAll("topic")),
      );
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [active]);

  function commit(next: TopicId[]) {
    writeTopics(next);
    setSelected(next);
  }

  function toggle(id: TopicId) {
    const next = topics
      .map((topic) => topic.id)
      .filter((topicId) =>
        topicId === id ? !selected.includes(id) : selected.includes(topicId),
      );
    commit(next);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-0 z-20 -mx-4 border-b bg-background px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-3">
          <TopicFilters
            selected={selected}
            onToggle={toggle}
            onShowAll={() => commit([])}
          />
          <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            {status}
          </p>
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty className="min-h-64 border">
          <EmptyHeader>
            <EmptyTitle>Nothing in this mix</EmptyTitle>
            <EmptyDescription>
              Those topics have no live prototype. Show the full list.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button type="button" className="min-h-11" onClick={() => commit([])}>
              Show all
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
                  className="min-w-0 scroll-mt-28"
                  initial={instant ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={instant ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={
                    instant
                      ? { duration: 0 }
                      : { type: "spring", duration: 0.28, bounce: 0 }
                  }
                >
                  <ProjectCard project={project} priority={index < 2} />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

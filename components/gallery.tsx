"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import {
  filterProjects,
  getProject,
  parseTopics,
  projectSearchText,
  projects,
  topics,
  type Project,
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

const SHUFFLE_MS = 280;
const SHUFFLE_STEPS = 4;

type SurprisePhase = "idle" | "shuffling" | "picked";

function summary(count: number, total: number) {
  if (count === total) return `Showing all ${total} prototypes`;
  return `Showing ${count} of ${total} prototypes`;
}

function writeGallery(
  nextTopics: TopicId[],
  query: string,
  pick: string | null,
  mode: "push" | "replace",
) {
  const params = new URLSearchParams();
  for (const topic of nextTopics) params.append("topic", topic);
  const trimmed = query.trim();
  if (trimmed) params.set("q", trimmed);
  if (pick) params.set("pick", pick);
  const search = params.toString();
  const url = search
    ? `${window.location.pathname}?${search}`
    : window.location.pathname;
  if (mode === "replace") window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
}

function readPick(value: string | null) {
  if (!value) return null;
  return getProject(value)?.slug ?? null;
}

function readGallery() {
  const params = new URLSearchParams(window.location.search);
  return {
    topics: parseTopics(params.getAll("topic")),
    query: params.get("q") ?? "",
    pick: readPick(params.get("pick")),
  };
}

function clearBootFilter() {
  document.documentElement.removeAttribute("data-topics");
  document.documentElement.removeAttribute("data-query");
  document.documentElement.removeAttribute("data-pick");
  for (const node of document.querySelectorAll("[data-search-hide]")) {
    node.removeAttribute("data-search-hide");
  }
}

function shuffleSlugs(slugs: readonly string[]) {
  const next = [...slugs];
  for (let index = next.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    const current = next[index];
    const other = next[swap];
    if (current === undefined || other === undefined) continue;
    next[index] = other;
    next[swap] = current;
  }
  return next;
}

function pickSlug(slugs: readonly string[], except: string | null) {
  if (slugs.length === 0) return null;
  if (slugs.length === 1) return slugs[0] ?? null;
  const pool = except ? slugs.filter((slug) => slug !== except) : [...slugs];
  const list = pool.length > 0 ? pool : [...slugs];
  return list[Math.floor(Math.random() * list.length)] ?? null;
}

function orderProjects(
  visible: readonly Project[],
  order: readonly string[] | null,
) {
  if (!order) return [...visible];
  const bySlug = new Map(visible.map((project) => [project.slug, project]));
  const ordered: Project[] = [];
  for (const slug of order) {
    const project = bySlug.get(slug);
    if (!project) continue;
    ordered.push(project);
    bySlug.delete(slug);
  }
  for (const project of visible) {
    if (bySlug.has(project.slug)) ordered.push(project);
  }
  return ordered;
}

function winnerFirst(visible: readonly Project[], winner: string) {
  const lead = visible.find((project) => project.slug === winner);
  if (!lead) return visible.map((project) => project.slug);
  return [
    winner,
    ...visible
      .filter((project) => project.slug !== winner)
      .map((project) => project.slug),
  ];
}

export function Gallery() {
  const searchParams = useSearchParams();
  return (
    <GalleryView
      initialTopics={parseTopics(searchParams.getAll("topic"))}
      initialQuery={searchParams.get("q") ?? ""}
      initialPick={readPick(searchParams.get("pick"))}
      active
    />
  );
}

export function GalleryFallback() {
  return (
    <GalleryView
      initialTopics={[]}
      initialQuery=""
      initialPick={null}
      active={false}
    />
  );
}

function GalleryView({
  initialTopics,
  initialQuery,
  initialPick,
  active,
}: {
  initialTopics: TopicId[];
  initialQuery: string;
  initialPick: string | null;
  active: boolean;
}) {
  const [selected, setSelected] = useState(initialTopics);
  const [query, setQuery] = useState(initialQuery);
  const [picked, setPicked] = useState(initialPick);
  const [phase, setPhase] = useState<SurprisePhase>(
    initialPick ? "picked" : "idle",
  );
  const [order, setOrder] = useState<string[] | null>(
    initialPick ? [initialPick] : null,
  );
  const searchRef = useRef<HTMLInputElement>(null);
  const openRef = useRef<HTMLAnchorElement>(null);
  const surpriseRef = useRef<HTMLButtonElement>(null);
  const runRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const reduceMotion = useReducedMotion();
  const instant = reduceMotion === true;
  const visible = filterProjects(projects, selected, query);
  const shown = orderProjects(visible, order);
  const visibleSlugs = visible.map((project) => project.slug);
  const pickedVisible =
    picked && visibleSlugs.includes(picked) ? picked : null;
  const status =
    phase === "shuffling"
      ? "Shuffling…"
      : pickedVisible
        ? `Picked ${getProject(pickedVisible)?.name ?? "a prototype"}`
        : summary(visible.length, projects.length);
  const filtered = selected.length > 0 || query.trim().length > 0;
  const canSurprise = active && visible.length > 0;

  const stopSurprise = useCallback(() => {
    runRef.current += 1;
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  }, []);

  function settlePick(slug: string, slugs: readonly string[]) {
    setPicked(slug);
    setPhase("picked");
    setOrder(winnerFirst(
      slugs
        .map((item) => visible.find((project) => project.slug === item))
        .filter((project): project is Project => Boolean(project)),
      slug,
    ));
  }

  useLayoutEffect(() => {
    if (!active) return;
    clearBootFilter();
    function onPop() {
      stopSurprise();
      const next = readGallery();
      setSelected(next.topics);
      setQuery(next.query);
      const nextVisible = filterProjects(projects, next.topics, next.query);
      const nextPick =
        next.pick && nextVisible.some((project) => project.slug === next.pick)
          ? next.pick
          : null;
      setPicked(nextPick);
      setPhase(nextPick ? "picked" : "idle");
      setOrder(nextPick ? winnerFirst(nextVisible, nextPick) : null);
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [active, stopSurprise]);

  useEffect(() => {
    return () => stopSurprise();
  }, [stopSurprise]);

  useEffect(() => {
    if (phase !== "picked" || !pickedVisible) return;
    const delay = instant ? 0 : 320;
    const timer = window.setTimeout(() => {
      const card = document.querySelector<HTMLElement>(
        `[data-slug="${pickedVisible}"]`,
      );
      const scroller = document.getElementById("page-scroll");
      if (card && scroller) {
        const scrollerBox = scroller.getBoundingClientRect();
        const cardBox = card.getBoundingClientRect();
        const nextTop =
          scroller.scrollTop +
          (cardBox.top - scrollerBox.top) -
          (scrollerBox.height - cardBox.height) / 2;
        scroller.scrollTo({
          top: Math.max(0, nextTop),
          behavior: instant ? "auto" : "smooth",
        });
      } else {
        card?.scrollIntoView({
          behavior: instant ? "auto" : "smooth",
          block: "center",
        });
      }
      const open =
        openRef.current ??
        document.querySelector<HTMLElement>("[data-surprise-open]");
      open?.focus();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [phase, pickedVisible, instant]);

  useEffect(() => {
    if (phase === "idle") return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (event.defaultPrevented) return;
      event.preventDefault();
      stopSurprise();
      writeGallery(selected, query, null, "replace");
      setPicked(null);
      setPhase("idle");
      setOrder(null);
      surpriseRef.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, selected, query, stopSurprise]);

  function commitTopics(next: TopicId[]) {
    stopSurprise();
    writeGallery(next, query, null, "push");
    setSelected(next);
    setPicked(null);
    setPhase("idle");
    setOrder(null);
  }

  function commitQuery(next: string) {
    stopSurprise();
    writeGallery(selected, next, null, "replace");
    setQuery(next);
    setPicked(null);
    setPhase("idle");
    setOrder(null);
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
    stopSurprise();
    writeGallery([], "", null, "push");
    setSelected([]);
    setQuery("");
    setPicked(null);
    setPhase("idle");
    setOrder(null);
  }

  function surprise() {
    if (!canSurprise) return;
    const slugs = visibleSlugs;
    const winner = pickSlug(slugs, pickedVisible);
    if (!winner) return;

    stopSurprise();
    const run = runRef.current;
    writeGallery(selected, query, winner, "push");

    const reduce =
      instant ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || slugs.length === 1) {
      settlePick(winner, slugs);
      return;
    }

    setPicked(null);
    setPhase("shuffling");
    setOrder(shuffleSlugs(slugs));
    document.getElementById("page-scroll")?.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    for (let step = 1; step < SHUFFLE_STEPS; step++) {
      const timer = window.setTimeout(() => {
        if (runRef.current !== run) return;
        setOrder(shuffleSlugs(slugs));
      }, SHUFFLE_MS * step);
      timersRef.current.push(timer);
    }

    const done = window.setTimeout(() => {
      if (runRef.current !== run) return;
      settlePick(winner, slugs);
    }, SHUFFLE_MS * SHUFFLE_STEPS);
    timersRef.current.push(done);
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
            <div className="order-1 flex w-full items-center gap-2 sm:order-2 sm:w-auto">
              <GallerySearch
                value={query}
                onChange={commitQuery}
                inputRef={searchRef}
                className="min-w-0 flex-1 sm:w-64 sm:flex-none"
              />
              <Button
                ref={surpriseRef}
                type="button"
                variant="outline"
                className="min-h-11 shrink-0 px-3.5"
                onClick={surprise}
                disabled={!canSurprise}
                aria-busy={phase === "shuffling"}
              >
                Surprise me
              </Button>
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
        <ul
          className="grid list-none grid-cols-1 gap-8 md:grid-cols-2"
          aria-busy={phase === "shuffling"}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((project, index) => {
              const isPicked = phase === "picked" && pickedVisible === project.slug;
              return (
                <motion.li
                  key={project.slug}
                  layout={!instant}
                  data-project={project.topics.join(" ")}
                  data-search={projectSearchText(project)}
                  data-slug={project.slug}
                  data-picked={isPicked ? "" : undefined}
                  className="min-w-0 scroll-mt-36"
                  initial={instant ? false : { opacity: 0, scale: 0.96 }}
                  animate={{
                    opacity: 1,
                    scale: isPicked && !instant ? 1.02 : 1,
                  }}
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
                    picked={isPicked}
                    dimmed={phase === "picked" && !isPicked}
                    openRef={isPicked ? openRef : undefined}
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

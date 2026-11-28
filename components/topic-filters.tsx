"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type TransitionEvent,
} from "react";
import { cn } from "cn";
import { projects, topicCount, topics, type TopicId } from "@/data/projects";
import { Button } from "@/components/ui/button";

const ALL = "all";

type Box = { x: number; y: number; width: number; height: number };

type Pill = {
  key: string;
  chip: string;
  from?: string;
  box: Box;
  retire?: boolean;
};

type Mode = "direct" | "slide";

function chipIds(selected: readonly TopicId[]) {
  if (selected.length === 0) return [ALL];
  return [...selected];
}

function pressedIds(group: HTMLElement) {
  const ids: string[] = [];
  for (const button of group.querySelectorAll<HTMLButtonElement>("[data-chip]")) {
    const id = button.dataset.chip;
    if (id && button.getAttribute("aria-pressed") === "true") ids.push(id);
  }
  return ids;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function measure(group: HTMLElement) {
  const origin = group.getBoundingClientRect();
  const boxes = new Map<string, Box>();
  for (const button of group.querySelectorAll<HTMLButtonElement>("[data-chip]")) {
    const id = button.dataset.chip;
    if (!id) continue;
    const rect = button.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    boxes.set(id, {
      x: rect.left - origin.left,
      y: rect.top - origin.top,
      width: rect.width,
      height: rect.height,
    });
  }
  return boxes;
}

function near(a: Box, b: Box) {
  return (
    Math.abs(a.x - b.x) < 0.5 &&
    Math.abs(a.y - b.y) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  );
}

let pillKey = 0;

function place(
  prev: readonly Pill[],
  ids: readonly string[],
  boxes: Map<string, Box>,
  mode: Mode,
) {
  const live = prev.filter((pill) => !pill.retire);
  const byChip = new Map(live.map((pill) => [pill.chip, pill]));
  const added = ids.filter((id) => !byChip.has(id) && boxes.has(id));
  const removed = live.filter((pill) => !ids.includes(pill.chip));
  const stayed = live.filter((pill) => ids.includes(pill.chip) && boxes.has(pill.chip));
  const pills: Pill[] = stayed.map((pill) => ({
    key: pill.key,
    chip: pill.chip,
    from: pill.from,
    box: boxes.get(pill.chip) ?? pill.box,
  }));
  const glide: { key: string; box: Box }[] = [];
  const pairs = Math.min(removed.length, added.length);

  for (let index = 0; index < pairs; index++) {
    const source = removed[index];
    const chip = added[index];
    const box = boxes.get(chip);
    if (!box || !source) continue;
    pills.push({
      key: source.key,
      chip,
      from: mode === "slide" ? source.chip : undefined,
      box,
    });
  }

  const anchorId = stayed[0]?.chip ?? added[0];
  const anchor = anchorId ? boxes.get(anchorId) : undefined;

  for (let index = pairs; index < added.length; index++) {
    const chip = added[index];
    const box = boxes.get(chip);
    if (!box || !chip) continue;
    const key = `pill-${++pillKey}`;
    if (mode === "slide" && anchor && anchorId !== chip && !near(anchor, box)) {
      pills.push({ key, chip, box: anchor });
      glide.push({ key, box });
    } else {
      pills.push({ key, chip, box });
    }
  }

  if (mode === "slide" && anchor && anchorId) {
    for (let index = pairs; index < removed.length; index++) {
      const source = removed[index];
      if (!source || near(source.box, anchor)) continue;
      pills.push({
        key: source.key,
        chip: anchorId,
        from: source.chip,
        box: anchor,
        retire: true,
      });
    }
  }

  return { pills, glide };
}

function boxStyle(box: Box): CSSProperties {
  return {
    width: box.width,
    height: box.height,
    transform: `translate3d(${box.x}px, ${box.y}px, 0)`,
  };
}

function applyBox(node: HTMLElement, box: Box) {
  node.style.width = `${box.width}px`;
  node.style.height = `${box.height}px`;
  node.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
}

export function TopicFilters({
  selected,
  onToggle,
  onShowAll,
}: {
  selected: readonly TopicId[];
  onToggle: (id: TopicId) => void;
  onShowAll: () => void;
}) {
  const groupRef = useRef<HTMLDivElement>(null);
  const pillsRef = useRef<Pill[]>([]);
  const glideRef = useRef<{ key: string; box: Box }[]>([]);
  const [pills, setPills] = useState<Pill[]>([]);
  const [motion, setMotion] = useState(false);
  const [hot, setHot] = useState<string | null>(null);

  function commit(next: Pill[]) {
    pillsRef.current = next;
    setPills(next);
  }

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const boxes = measure(group);
    const ids = chipIds(selected);
    const mode: Mode =
      pillsRef.current.length === 0 || reducedMotion() ? "direct" : "slide";
    const { pills: next, glide } = place(pillsRef.current, ids, boxes, mode);
    glideRef.current = glide;
    commit(next);
  }, [selected]);

  useLayoutEffect(() => {
    const group = groupRef.current;
    const glide = glideRef.current;
    if (!group || glide.length === 0) return;
    glideRef.current = [];
    for (const step of glide) {
      const node = group.querySelector<HTMLElement>(`[data-pill-key="${step.key}"]`);
      if (!node) continue;
      node.style.transition = "none";
      const current = pillsRef.current.find((pill) => pill.key === step.key);
      if (current) applyBox(node, current.box);
      node.getBoundingClientRect();
      node.style.transition = "";
      applyBox(node, step.box);
    }
    const moved = pillsRef.current.map((pill) => {
      const step = glide.find((item) => item.key === pill.key);
      return step ? { ...pill, box: step.box } : pill;
    });
    commit(moved);
  }, [pills]);

  useLayoutEffect(() => {
    if (reducedMotion()) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setMotion(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const observer = new ResizeObserver(() => {
      if (glideRef.current.length > 0) return;
      if (pillsRef.current.some((pill) => pill.from || pill.retire)) return;
      const boxes = measure(group);
      const ids = pressedIds(group);
      const current = pillsRef.current.filter((pill) => !pill.retire);
      const unchanged =
        current.length === ids.length &&
        ids.every((id) => {
          const pill = current.find((item) => item.chip === id && !item.from);
          const box = boxes.get(id);
          return pill && box && near(pill.box, box);
        });
      if (unchanged) return;
      const { pills: next } = place(pillsRef.current, ids, boxes, "direct");
      commit(next);
      setMotion(false);
      requestAnimationFrame(() => {
        if (!reducedMotion()) setMotion(true);
      });
    });
    observer.observe(group);
    for (const button of group.querySelectorAll("[data-chip]")) observer.observe(button);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!pills.some((pill) => pill.retire || pill.from)) return;
    const timer = window.setTimeout(() => {
      const next = pillsRef.current
        .filter((pill) => !pill.retire)
        .map((pill) => (pill.from ? { ...pill, from: undefined } : pill));
      commit(next);
    }, 360);
    return () => window.clearTimeout(timer);
  }, [pills]);

  function finish(event: TransitionEvent<HTMLSpanElement>, key: string) {
    if (event.target !== event.currentTarget) return;
    if (event.propertyName !== "transform" && event.propertyName !== "width") return;
    const next = pillsRef.current.flatMap((pill) => {
      if (pill.key !== key) return [pill];
      if (pill.retire) return [];
      if (pill.from) return [{ ...pill, from: undefined }];
      return [pill];
    });
    if (next.length === pillsRef.current.length && next.every((pill, index) => pill === pillsRef.current[index])) {
      return;
    }
    commit(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const chips = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-chip]")];
    const index = chips.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? chips.length - 1
          : event.key === "ArrowRight" || event.key === "ArrowDown"
            ? (index + 1) % chips.length
            : (index - 1 + chips.length) % chips.length;
    chips[next]?.focus();
  }

  function enter(id: string, event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "touch") return;
    setHot(id);
  }

  function leave(id: string) {
    setHot((current) => (current === id ? null : current));
  }

  const open = new Set(chipIds(selected));
  for (const pill of pills) {
    if (pill.from) open.add(pill.from);
  }

  const ready = pills.length > 0;

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label="Filter by topic"
      data-ready={ready ? "" : undefined}
      data-motion={motion ? "" : undefined}
      className="topic-filters flex flex-wrap gap-2"
      onKeyDown={onKeyDown}
    >
      {pills.map((pill) => (
        <span
          key={pill.key}
          aria-hidden="true"
          data-pill={pill.chip}
          data-pill-key={pill.key}
          className={cn("topic-pill", hot === pill.chip && !pill.retire && "is-hot")}
          style={boxStyle(pill.box)}
          onTransitionEnd={(event) => finish(event, pill.key)}
        />
      ))}
      <FilterChip
        id={ALL}
        pressed={selected.length === 0}
        open={open.has(ALL)}
        label="All"
        count={projects.length}
        onClick={onShowAll}
        onEnter={enter}
        onLeave={leave}
      />
      {topics.map((topic) => (
        <FilterChip
          key={topic.id}
          id={topic.id}
          pressed={selected.includes(topic.id)}
          open={open.has(topic.id)}
          label={topic.label}
          count={topicCount(topic.id)}
          tone={topic.id}
          onClick={() => onToggle(topic.id)}
          onEnter={enter}
          onLeave={leave}
        />
      ))}
    </div>
  );
}

function FilterChip({
  id,
  pressed,
  open,
  label,
  count,
  tone,
  onClick,
  onEnter,
  onLeave,
}: {
  id: string;
  pressed: boolean;
  open: boolean;
  label: string;
  count: number;
  tone?: TopicId;
  onClick: () => void;
  onEnter: (id: string, event: PointerEvent<HTMLButtonElement>) => void;
  onLeave: (id: string) => void;
}) {
  return (
    <Button
      type="button"
      data-chip={id}
      data-clear={open && !pressed ? "" : undefined}
      variant="outline"
      aria-pressed={pressed}
      className="topic-chip min-h-11 px-3.5"
      onClick={onClick}
      onPointerEnter={(event) => onEnter(id, event)}
      onPointerLeave={() => onLeave(id)}
    >
      {tone ? <span aria-hidden="true" data-tone={tone} className="topic-dot" /> : null}
      <span className="topic-chip-ink">{label}</span>
      <span className="topic-chip-ink tabular-nums opacity-70">{count}</span>
    </Button>
  );
}

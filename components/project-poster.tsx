import { ViewTransition } from "react";
import Image from "next/image";
import { cardSize, type Project } from "@/data/projects";

// One name per prototype, shared by the gallery card and the /p/… hero.
// React pairs the two during a navigation and the browser morphs them.
// Pattern from the Next.js view transitions guide (MIT):
// https://nextjs.org/docs/app/guides/view-transitions
export function projectTransitionName(slug: string) {
  return `project-${slug}`;
}

export function ProjectPoster({
  project,
  priority = false,
  sizes,
  className,
}: {
  project: Project;
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  return (
    <ViewTransition
      name={projectTransitionName(project.slug)}
      share="morph"
      default="none"
    >
      <Image
        src={project.image}
        alt={project.imageAlt}
        width={cardSize.width}
        height={cardSize.height}
        priority={priority}
        sizes={sizes}
        className={
          className
            ? `block h-auto w-full rounded-xl ${className}`
            : "block h-auto w-full rounded-xl"
        }
      />
    </ViewTransition>
  );
}

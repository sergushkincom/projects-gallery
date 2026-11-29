import { ArrowUpRightIcon, GitBranchIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Footer } from "@/components/footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  cardSize,
  getProject,
  projectPath,
  projects,
  topicLabel,
} from "@/data/projects";
import { getSiteUrl, siteName } from "@/lib/site";

const textLink =
  "inline-flex min-h-11 items-center underline decoration-border underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const title = `${project.name} · ${siteName}`;
  const path = projectPath(project.slug);
  const image = {
    url: project.image,
    width: cardSize.width,
    height: cardSize.height,
    alt: project.imageAlt,
    type: "image/jpeg",
  };

  return {
    title: { absolute: title },
    description: project.description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: project.description,
      url: path,
      siteName,
      locale: "en_US",
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.description,
      images: [image],
    },
  };
}

export default function Page({ params }: Props) {
  return (
    <>
      <a
        href="#prototype"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground focus:outline-2 focus:outline-offset-2"
      >
        Skip to prototype
      </a>
      <header className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 px-4 pt-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Link href="/" className={`${textLink} font-serif text-lg`} translate="no">
          {siteName}
        </Link>
        <nav aria-label="Profile" className="flex shrink-0 items-center gap-4">
          <a href="https://sergushkin.com" className={textLink}>
            sergushkin.com
          </a>
          <a href="https://github.com/sergushkincom" className={textLink}>
            GitHub
          </a>
          <ThemeToggle />
        </nav>
      </header>
      <main
        id="prototype"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-4 pt-8 sm:px-6 sm:pt-12"
      >
        <Suspense fallback={<div className="min-h-[70vh]" />}>
          <ProjectBody params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function ProjectBody({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const pageUrl = `${getSiteUrl()}${projectPath(project.slug)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: project.name,
    description: project.description,
    url: pageUrl,
    primaryImageOfPage: `${getSiteUrl()}${project.image}`,
    author: {
      "@type": "Person",
      name: siteName,
      url: "https://sergushkin.com",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="flex flex-col gap-10">
        <div className="flex max-w-3xl flex-col gap-6">
          <Link href="/" className={`${textLink} self-start text-sm`}>
            All prototypes
          </Link>
          <div className="flex flex-col gap-4">
            <ul className="flex flex-wrap gap-2" aria-label="Topics">
              {project.topics.map((topic) => (
                <li key={topic}>
                  <Badge variant="secondary">{topicLabel(topic)}</Badge>
                </li>
              ))}
            </ul>
            <h1
              className="font-serif text-4xl font-medium tracking-tight text-balance sm:text-6xl"
              translate="no"
            >
              {project.name}
            </h1>
            <p className="text-lg text-pretty text-muted-foreground sm:text-xl">
              {project.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              nativeButton={false}
              size="lg"
              className="min-h-11"
              render={
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" />
              }
            >
              Live demo
              <span className="sr-only"> (opens in a new tab)</span>
              <ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" />
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              size="lg"
              className="min-h-11"
              render={
                <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" />
              }
            >
              <GitBranchIcon data-icon="inline-start" aria-hidden="true" />
              Repository
              <span className="sr-only"> (opens in a new tab)</span>
            </Button>
          </div>
        </div>
        <Image
          src={project.image}
          alt={project.imageAlt}
          width={cardSize.width}
          height={cardSize.height}
          priority
          sizes="(min-width: 1400px) 1352px, 100vw"
          className="h-auto w-full rounded-xl bg-card ring-1 ring-foreground/10"
        />
      </div>
    </>
  );
}

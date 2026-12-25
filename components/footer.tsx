import { projects } from "@/data/projects";

const textLink =
  "underline decoration-border underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export function Footer() {
  return (
    <footer className="site-footer shrink-0 border-t bg-background">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-2 px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6">
        <p className="tabular-nums">{projects.length} live prototypes</p>
        <nav
          aria-label="About this gallery"
          className="flex flex-wrap items-center gap-x-4 gap-y-1"
        >
          <a
            href="https://github.com/sergushkincom/sergushkincom#by-topic"
            className={textLink}
          >
            Topics from the profile
          </a>
          <a href="https://github.com/sergushkincom" className={textLink}>
            GitHub
          </a>
          <a href="https://sergushkin.dev" className={textLink}>
            Built by Denys Sergushkin
          </a>
        </nav>
      </div>
    </footer>
  );
}

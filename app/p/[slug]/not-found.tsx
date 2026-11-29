import Link from "next/link";

const textLink =
  "inline-flex min-h-11 items-center self-start underline decoration-border underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-4 px-4 py-16 sm:px-6">
      <h1 className="font-serif text-4xl font-medium tracking-tight">
        No prototype here
      </h1>
      <p className="text-lg text-muted-foreground">
        That page is not in the gallery.
      </p>
      <Link href="/" className={textLink}>
        All prototypes
      </Link>
    </main>
  );
}

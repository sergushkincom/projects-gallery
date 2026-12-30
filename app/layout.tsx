import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Newsreader } from "next/font/google";
import Script from "next/script";
import { Footer } from "@/components/footer";
import { ScrollReset } from "@/components/scroll-reset";
import { ThemeProvider } from "@/components/theme-provider";
import { topics } from "@/data/projects";
import { getSiteUrl, siteDescription, siteName } from "@/lib/site";
import "./globals.css";

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm",
  display: "swap",
});

const serif = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-newsreader",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} · Live prototypes`,
    template: `%s · ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  authors: [{ name: siteName, url: "https://sergushkin.dev" }],
  creator: siteName,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${siteName} · Live prototypes`,
    description: siteDescription,
    url: "/",
    siteName,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Denys Sergushkin. Live prototypes: an agent does part of the work, and a person stays in charge.",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName} · Live prototypes`,
    description: siteDescription,
    images: [
      {
        url: "/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Denys Sergushkin. Live prototypes: an agent does part of the work, and a person stays in charge.",
      },
    ],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3efe4" },
    { media: "(prefers-color-scheme: dark)", color: "#161411" },
  ],
  colorScheme: "light dark",
};

const allowedTopics = JSON.stringify(
  Object.fromEntries(topics.map((topic) => [topic.id, 1])),
);

const filterBoot = `(function(){try{var ok=${allowedTopics};var picked=[];var all=new URLSearchParams(location.search).getAll("topic");for(var i=0;i<all.length;i++){if(ok[all[i]]&&picked.indexOf(all[i])<0)picked.push(all[i])}if(!picked.length)return;document.documentElement.setAttribute("data-topics",picked.join(" "))}catch(e){}})();`;

const searchBoot = `(function(){try{var q=(new URLSearchParams(location.search).get("q")||"").trim().toLowerCase();if(!q)return;var tokens=q.split(/\\s+/).filter(Boolean);if(!tokens.length)return;document.documentElement.setAttribute("data-query","1");var cards=document.querySelectorAll("[data-search]");for(var i=0;i<cards.length;i++){var hay=cards[i].getAttribute("data-search")||"";var match=true;for(var t=0;t<tokens.length;t++){if(hay.indexOf(tokens[t])<0){match=false;break}}if(!match)cards[i].setAttribute("data-search-hide","")}}catch(e){}})();`;

const pickBoot = `(function(){try{var p=(new URLSearchParams(location.search).get("pick")||"").trim();if(!p)return;document.documentElement.setAttribute("data-pick",p);var cards=document.querySelectorAll("[data-slug]");for(var i=0;i<cards.length;i++){if(cards[i].getAttribute("data-slug")===p){cards[i].setAttribute("data-picked","");var card=cards[i].querySelector(".project-card");if(card)card.setAttribute("data-picked","")}else{var other=cards[i].querySelector(".project-card");if(other)other.setAttribute("data-dimmed","")}}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${serif.variable} h-dvh overflow-hidden antialiased`}
    >
      <body className="flex h-dvh flex-col overflow-hidden">
        <Script
          id="topic-filter-boot"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: filterBoot }}
        />
        <ThemeProvider>
          <div className="flex min-h-0 flex-1 flex-col">
            <div id="page-scroll" className="page-scroll min-h-0 flex-1 overflow-y-auto">
              {children}
            </div>
            <Footer />
          </div>
          <ScrollReset />
        </ThemeProvider>
        <script dangerouslySetInnerHTML={{ __html: searchBoot }} />
        <script dangerouslySetInnerHTML={{ __html: pickBoot }} />
      </body>
    </html>
  );
}

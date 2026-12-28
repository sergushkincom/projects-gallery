// Topic groups and sentences follow the "By topic" sections of
// https://github.com/sergushkincom/sergushkincom/blob/main/README.md
// A project is listed only when its live URL returns 200.

export const topics = [
  { id: "agentic", label: "Agentic UI & AI agents" },
  { id: "spatial", label: "3D & spatial" },
  { id: "erp", label: "ERP & B2B tools" },
  { id: "tools", label: "Small tools & experiments" },
] as const;

export type TopicId = (typeof topics)[number]["id"];

export type Project = {
  slug: string;
  name: string;
  description: string;
  topics: readonly TopicId[];
  liveUrl: string;
  repoUrl: string;
  image: string;
  imageAlt: string;
  preview?: string;
};

const topicIds = new Set<string>(topics.map((topic) => topic.id));

export function isTopicId(value: string): value is TopicId {
  return topicIds.has(value);
}

export function parseTopics(values: readonly string[]): TopicId[] {
  const wanted = new Set(values.filter(isTopicId));
  return topics.map((topic) => topic.id).filter((id) => wanted.has(id));
}

export function topicCount(id: TopicId): number {
  return projects.filter((project) => project.topics.includes(id)).length;
}

export function topicLabel(id: TopicId): string {
  return topics.find((topic) => topic.id === id)?.label ?? id;
}

export function queryTokens(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

export function projectSearchText(project: Project): string {
  return [
    project.name,
    project.slug,
    project.description,
    ...project.topics,
    ...project.topics.map(topicLabel),
  ]
    .join(" ")
    .toLowerCase();
}

export function matchesQuery(project: Project, query: string): boolean {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return true;
  const haystack = projectSearchText(project);
  return tokens.every((token) => haystack.includes(token));
}

export function filterProjects(
  list: readonly Project[],
  selected: readonly TopicId[],
  query = "",
): Project[] {
  const byTopic =
    selected.length === 0
      ? [...list]
      : list.filter((project) =>
          project.topics.some((topic) => selected.includes(topic)),
        );
  return byTopic.filter((project) => matchesQuery(project, query));
}

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function projectPath(slug: string): string {
  return `/p/${slug}`;
}

export const cardSize = { width: 1440, height: 900 } as const;

export const projects: readonly Project[] = [
  {
    slug: "agentic-ui",
    name: "agentic-ui",
    description:
      "What the agent is doing, how sure it is, and where a person can take the work back.",
    topics: ["agentic"],
    liveUrl: "https://agentic-ui.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/agentic-ui",
    image: "/cards/card-agentic-ui.jpg",
    imageAlt:
      "Live screen of agentic-ui: a confidence bar and a cost-centre field a person can take back.",
    preview: "/previews/preview-agentic-ui.mp4",
  },
  {
    slug: "battery-because",
    name: "Because",
    description: "A battery console where every number comes with the reason.",
    topics: ["agentic"],
    liveUrl: "https://because.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/battery-because",
    image: "/cards/card-battery-because.jpg",
    imageAlt:
      "Live screen of Because: a battery revenue chart with the sentences that use those figures.",
    preview: "/previews/preview-battery-because.mp4",
  },
  {
    slug: "workflow-canvas",
    name: "Workflow canvas",
    description: "A ticket flow that stops and asks when it is not sure.",
    topics: ["agentic"],
    liveUrl: "https://workflow.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/workflow-canvas",
    image: "/cards/card-workflow-canvas.jpg",
    imageAlt:
      "Live screen of Workflow canvas: a flow that stops on an unsure step and asks.",
    preview: "/previews/preview-workflow-canvas.mp4",
  },
  {
    slug: "knowledge-atlas",
    name: "Knowledge Atlas",
    description:
      "Notes an AI grouped, with the low-confidence ones marked so you can overrule them.",
    topics: ["agentic"],
    liveUrl: "https://atlas.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/knowledge-atlas",
    image: "/cards/card-knowledge-atlas.jpg",
    imageAlt:
      "Live screen of Knowledge Atlas: a graph of notes with the uncertain links marked.",
    preview: "/previews/preview-knowledge-atlas.mp4",
  },
  {
    slug: "permission-rings",
    name: "Permission rings",
    description: "How far a scheduling agent may go with other people’s time.",
    topics: ["agentic"],
    liveUrl: "https://permission-rings.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/permission-rings",
    image: "/cards/card-permission-rings.jpg",
    imageAlt:
      "Live screen of Permission rings: people arranged in rings around a scheduling agent.",
    preview: "/previews/preview-permission-rings.mp4",
  },
  {
    slug: "agentic-ux-lab",
    name: "Agentic UX Lab",
    description: "Interaction experiments for AI software, built in code.",
    topics: ["agentic"],
    liveUrl: "https://lab.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/agentic-ux-lab",
    image: "/cards/card-agentic-ux-lab.jpg",
    imageAlt:
      "Live screen of Agentic UX Lab: a light settings panel beside a dark session view.",
    preview: "/previews/preview-agentic-ux-lab.mp4",
  },
  {
    slug: "world-parts",
    name: "World Parts",
    description: "Find a spare part in a segmented 3D plant, room by room.",
    topics: ["spatial"],
    liveUrl: "https://world-parts.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/world-parts",
    image: "/cards/card-world-parts.jpg",
    imageAlt:
      "Live screen of World Parts: a factory room with a pump marked and a parts list.",
    preview: "/previews/preview-world-parts.mp4",
  },
  {
    slug: "redline-supply",
    name: "Redline Supply",
    description:
      "Ask suppliers once, then approve every change with the old value, the new value, and the source.",
    topics: ["erp"],
    liveUrl: "https://redline.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/redline-supply",
    image: "/cards/card-redline-supply.jpg",
    imageAlt:
      "Live screen of Redline Supply: a supplier answer beside the current value, with a source and a yes or no.",
    preview: "/previews/preview-redline-supply.mp4",
  },
  {
    slug: "erp-navigation-concept",
    name: "ERP navigation",
    description:
      "Six navigation layers on one ERP screen, and one rule so they agree.",
    topics: ["erp"],
    liveUrl: "https://erp-nav.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/erp-navigation-concept",
    image: "/cards/card-erp-navigation-concept.jpg",
    imageAlt:
      "Live screen of ERP navigation: one screen with six navigation layers sharing one rule.",
    preview: "/previews/preview-erp-navigation-concept.mp4",
  },
  {
    slug: "funding-radar",
    name: "Funding radar",
    description:
      "Which Munich-area startups have fresh money, an open role, and a reason to talk now?",
    topics: ["erp"],
    liveUrl: "https://funding-radar.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/funding-radar",
    image: "/cards/card-funding-radar.jpg",
    imageAlt:
      "Live screen of Funding radar: a scatter of Munich startups by raise and open roles.",
    preview: "/previews/preview-funding-radar.mp4",
  },
  {
    slug: "impact-compare",
    name: "Relative",
    description:
      "Whether one product is actually lower-impact, and which stage of its life makes the gap.",
    topics: ["erp"],
    liveUrl: "https://impact.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/impact-compare",
    image: "/cards/card-impact-compare.jpg",
    imageAlt:
      "Screenshot of Relative comparing Nordic C30/37 ready-mix concrete, with warming, energy, and water figures.",
    preview: "/previews/preview-impact-compare.mp4",
  },
  {
    slug: "keyword-tracker",
    name: "Keyword Tracker",
    description: "What if the rank table is the chart?",
    topics: ["tools"],
    liveUrl: "https://keywords.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/keyword-tracker",
    image: "/cards/card-keyword-tracker.jpg",
    imageAlt:
      "Screenshot of Keyword Tracker, a rank table drawn as colored bars across days.",
    preview: "/previews/preview-keyword-tracker.mp4",
  },
  {
    slug: "grocery-first-order-prototype",
    name: "Grocery first order",
    description: "What if a new customer saw the deal before building the cart?",
    topics: ["tools"],
    liveUrl: "https://grocery.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/grocery-first-order-prototype",
    image: "/cards/card-grocery-first-order-prototype.jpg",
    imageAlt:
      "Screenshot of the grocery prototype with a first-order credit offer before the cart.",
    preview: "/previews/preview-grocery-first-order-prototype.mp4",
  },
  {
    slug: "lade",
    name: "Lade",
    description:
      "File transfer where nothing leaves your machine until you press send.",
    topics: ["tools"],
    liveUrl: "https://lade.sergushkin.dev",
    repoUrl: "https://github.com/sergushkincom/lade",
    image: "/cards/card-lade.jpg",
    imageAlt:
      "Screenshot of Lade: a new transfer with a drop zone and delivery settings for expiry, password, and download limit.",
  },
];

import { queryTokens } from "@/data/projects";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function HighlightText({
  text,
  query,
}: {
  text: string;
  query: string;
}) {
  const tokens = queryTokens(query).sort((a, b) => b.length - a.length);
  if (tokens.length === 0) return text;

  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    const hit = tokens.some((token) => part.toLowerCase() === token);
    if (!hit) return part;
    return (
      <mark key={`${part}-${index}`} className="search-hit">
        {part}
      </mark>
    );
  });
}

import React from "react";

function renderInline(text, keyPrefix) {
  const parts = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-semibold text-gray-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={`${keyPrefix}-i-${idx++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={`${keyPrefix}-c-${idx++}`}
          className="px-1 py-0.5 rounded bg-green-50 text-green-900 text-[13px] font-mono"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function stripMarkdown(text) {
  if (!text || typeof text !== "string") return "";
  return text
    .replace(/^#{1,6}\s*(?:[\d\u0966-\u096F]+[.)]\s*)?/gm, "")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/`([^`\n]+)`/g, "$1")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\r?\n+/g, ". ")
    .replace(/\.\s*\./g, ".")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function FormattedMessage({ content }) {
  if (!content || typeof content !== "string") return null;

  const lines = content.split(/\r?\n/);
  const blocks = [];
  let listType = null; // "ul" | "ol"
  let listItems = [];

  const flushList = () => {
    if (listItems.length === 0) return;
    if (listType === "ol") {
      blocks.push(
        <ol
          key={`ol-${blocks.length}`}
          className="list-decimal pl-5 space-y-1.5 text-[14.5px] leading-relaxed text-gray-800"
        >
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item, `ol-${blocks.length}-${i}`)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul
          key={`ul-${blocks.length}`}
          className="list-disc pl-5 space-y-1.5 text-[14.5px] leading-relaxed text-gray-800"
        >
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item, `ul-${blocks.length}-${i}`)}</li>
          ))}
        </ul>
      );
    }
    listItems = [];
    listType = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      flushList();
      continue;
    }

    // Markdown headings (### Heading)
    const headingMatch = line.match(/^#{1,6}\s+(.+)$/);
    if (headingMatch) {
      flushList();
      blocks.push(
        <h3
          key={`h-${blocks.length}`}
          className="text-[15px] font-bold text-green-900 bg-green-50/80 border-l-4 border-green-600 px-2.5 py-1 rounded-r-md mt-2 first:mt-0"
        >
          {renderInline(headingMatch[1], `h-${blocks.length}`)}
        </h3>
      );
      continue;
    }

    // Standalone bold section headers like "**1. Sunlight and Soil**"
    const boldHeaderMatch = line.match(/^\*\*([^*]+)\*\*:?$/);
    if (boldHeaderMatch) {
      flushList();
      blocks.push(
        <h3
          key={`bh-${blocks.length}`}
          className="text-[15px] font-bold text-green-900 bg-green-50/80 border-l-4 border-green-600 px-2.5 py-1 rounded-r-md mt-2 first:mt-0"
        >
          {boldHeaderMatch[1]}
        </h3>
      );
      continue;
    }

    // Bullet list (* item, - item, • item)
    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (listType !== "ul") flushList();
      listType = "ul";
      listItems.push(bulletMatch[1]);
      continue;
    }

    // Numbered list (1. item or १. item)
    const numberedMatch = line.match(/^[\d\u0966-\u096F]+[.)]\s+(.+)$/);
    if (numberedMatch) {
      if (listType !== "ol") flushList();
      listType = "ol";
      listItems.push(numberedMatch[1]);
      continue;
    }

    // Regular paragraph
    flushList();
    blocks.push(
      <p
        key={`p-${blocks.length}`}
        className="text-[14.5px] leading-relaxed text-gray-800 break-words"
      >
        {renderInline(line, `p-${blocks.length}`)}
      </p>
    );
  }

  flushList();

  return <div className="space-y-2.5">{blocks}</div>;
}

export default FormattedMessage;

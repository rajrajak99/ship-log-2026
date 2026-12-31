"use client";

import React from "react";

function renderInline(text: string): React.ReactNode[] {
  // Tokenize **bold**, *italic*, and `code` declaratively without dangerouslySetInnerHTML.
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-[#11182B] px-1.5 py-0.5 font-mono text-[0.82em] text-sky-300 border border-slate-400/15"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-100">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic text-slate-300">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function MarkdownLite({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`${keyPrefix}-ul`} className="space-y-2 pl-4 list-disc marker:text-sky-400/80">
        {listItems.map((item, i) => (
          <li key={i} className="text-sm leading-relaxed text-slate-200">
            {renderInline(item)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${index}`);
      return;
    }

    if (line.startsWith("### ") || line.startsWith("## ")) {
      flushList(`heading-${index}`);
      const headingText = line.replace(/^#{2,3}\s+/, "");
      blocks.push(
        <h4
          key={`h-${index}`}
          className="text-sm font-semibold tracking-tight text-slate-100 pt-1"
        >
          {renderInline(headingText)}
        </h4>
      );
      return;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      listItems.push(line.slice(2));
      return;
    }

    flushList(`p-${index}`);
    blocks.push(
      <p key={`p-${index}`} className="text-sm leading-relaxed text-slate-200">
        {renderInline(line)}
      </p>
    );
  });

  flushList("end");

  return <div className="space-y-3">{blocks}</div>;
}

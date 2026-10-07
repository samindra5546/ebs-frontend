/**
 * A small Markdown parser for release notes - parse only; MarkdownNotes.jsx
 * renders the result.
 *
 * Why not a library: the notes are authored in GitLab and use a narrow subset
 * (headings, bullet lists, paragraphs, **bold**, `code`, links), and this parser
 * produces a plain data tree that is rendered as React elements. Nothing is
 * ever turned into an HTML string, so there is no `dangerouslySetInnerHTML`
 * and no sanitiser to keep correct: a `<script>` in a release note renders as
 * the literal text `<script>`. Only http(s)/mailto URLs become links.
 *
 * Supported blocks: ATX headings (`#`..`######`), paragraphs, `-`/`*`/`+` and
 * `1.` lists (nested by indentation), `>` quotes, fenced code, `---` rules.
 * Supported inline: `code`, [links](https://...), bare https:// URLs,
 * **strong**, *em*, ~~strike~~, backslash escapes.
 *
 * Soft line breaks are kept as line breaks rather than joined into one run-on
 * paragraph: authors here also write notes as bare lines, one per change, and
 * GitLab shows those on separate lines too.
 */

const SAFE_HREF = /^(https?:\/\/|mailto:)/i;

// Order matters on a tie: the earliest match wins, and among matches at the
// same position the first rule listed wins (so `**` is strong, not two ems).
const INLINE_RULES = [
  { type: 'escape', re: /\\([\\`*_{}[\]()#+\-.!~>|])/ },
  { type: 'code', re: /`([^`\n]+)`/ },
  {
    type: 'link',
    re: /\[([^\]\n]+)\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"'\n]*["'])?\s*\)/
  },
  { type: 'strong', re: /\*\*([^\s*](?:[^\n]*?[^\s])?)\*\*/ },
  { type: 'strike', re: /~~([^\s~](?:[^\n]*?[^\s])?)~~/ },
  { type: 'em', re: /\*([^\s*](?:[^*\n]*?[^\s*])?)\*/ },
  { type: 'url', re: /\bhttps?:\/\/[^\s<>"'`]+/ }
];

const TRAILING_URL_PUNCTUATION = '.,;:!?)]';

const trimUrl = (url) => {
  let end = url.length;
  while (end > 0 && TRAILING_URL_PUNCTUATION.includes(url[end - 1])) end -= 1;
  return url.slice(0, end);
};

/** Appends text, splitting soft line breaks out into their own tokens. */
const pushText = (tokens, value) => {
  value.split('\n').forEach((part, index) => {
    if (index > 0) tokens.push({ type: 'break' });
    if (!part) return;

    const last = tokens[tokens.length - 1];
    if (last?.type === 'text') last.value += part;
    else tokens.push({ type: 'text', value: part });
  });
};

const findEarliestMatch = (text) => {
  let best = null;
  for (const rule of INLINE_RULES) {
    const match = rule.re.exec(text);
    if (match && (!best || match.index < best.match.index)) {
      best = { rule, match };
    }
  }
  return best;
};

export const parseInline = (text) => {
  const tokens = [];
  let rest = text ?? '';

  while (rest) {
    const best = findEarliestMatch(rest);
    if (!best) {
      pushText(tokens, rest);
      break;
    }

    const { rule, match } = best;
    if (match.index > 0) pushText(tokens, rest.slice(0, match.index));

    let consumed = match[0].length;
    switch (rule.type) {
      case 'escape':
        pushText(tokens, match[1]);
        break;
      case 'code':
        tokens.push({ type: 'code', value: match[1] });
        break;
      case 'link':
        // An unsafe or relative target keeps its text and loses the link.
        tokens.push(
          SAFE_HREF.test(match[2])
            ? { type: 'link', href: match[2], children: parseInline(match[1]) }
            : { type: 'fragment', children: parseInline(match[1]) }
        );
        break;
      case 'url': {
        const url = trimUrl(match[0]);
        consumed = url.length;
        tokens.push({
          type: 'link',
          href: url,
          children: [{ type: 'text', value: url }]
        });
        break;
      }
      default:
        tokens.push({ type: rule.type, children: parseInline(match[1]) });
    }

    rest = rest.slice(match.index + consumed);
  }

  return tokens;
};

/** The plain text of parsed inline tokens - for ids and the contents list. */
export const inlineText = (tokens) =>
  (tokens ?? [])
    .map((token) => {
      if (token.type === 'break') return ' ';
      if (token.type === 'text' || token.type === 'code') return token.value;
      return inlineText(token.children);
    })
    .join('');

const slugify = (text) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .join('-');

const LIST_ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;
const HEADING = /^\s{0,3}(#{1,6})\s+(.*)$/;
const RULE = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/;
const QUOTE = /^\s{0,3}>/;
const FENCE = /^\s{0,3}(```|~~~)/;

/** `## Title ##` -> `Title`. A loop, not `\s*#*\s*$`, to avoid backtracking. */
const headingText = (raw) => {
  let end = raw.length;
  while (end > 0 && (raw[end - 1] === '#' || raw[end - 1] === ' ')) end -= 1;
  return raw.slice(0, end).trim();
};

const newList = (item) => ({
  type: 'list',
  ordered: item.ordered,
  start: item.start,
  indent: item.indent,
  items: []
});

/** Flat list lines -> a nested list, by indentation. */
const buildListTree = (flatItems) => {
  const root = newList(flatItems[0]);
  const stack = [root];

  for (const item of flatItems) {
    while (stack.length > 1 && item.indent < stack[stack.length - 1].indent) {
      stack.pop();
    }

    const current = stack[stack.length - 1];
    const parent = current.items[current.items.length - 1];
    const node = { inline: parseInline(item.text), sublist: null };

    if (item.indent > current.indent && parent) {
      // Deeper than the current level: nest under the previous item, reusing
      // its sublist if a shallower-but-still-nested item already opened one.
      if (!parent.sublist) parent.sublist = newList(item);
      parent.sublist.indent = Math.min(parent.sublist.indent, item.indent);
      parent.sublist.items.push(node);
      stack.push(parent.sublist);
    } else {
      current.items.push(node);
    }
  }

  return root;
};

const collectList = (lines, start) => {
  const items = [];
  let i = start;

  while (i < lines.length) {
    const line = lines[i];
    const match = line.match(LIST_ITEM);

    if (match) {
      const item = {
        indent: match[1].length,
        ordered: /\d/.test(match[2]),
        start: Number.parseInt(match[2], 10) || 1,
        text: match[3].trim()
      };
      // Switching between bullets and numbers at the top level starts a new
      // list rather than continuing this one.
      const [first] = items;
      if (
        first &&
        item.indent <= first.indent &&
        item.ordered !== first.ordered
      ) {
        break;
      }
      items.push(item);
      i += 1;
    } else if (!line.trim()) {
      // A blank line ends the list unless another item follows it.
      let next = i + 1;
      while (next < lines.length && !lines[next].trim()) next += 1;
      if (next < lines.length && LIST_ITEM.test(lines[next])) i = next;
      else break;
    } else if (/^\s/.test(line)) {
      // Indented continuation of the previous item.
      items[items.length - 1].text += `\n${line.trim()}`;
      i += 1;
    } else {
      break;
    }
  }

  return { block: buildListTree(items), next: i };
};

const parseBlocks = (source, headingCounter) => {
  const lines = (source ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, '    ')
    .split('\n');
  const blocks = [];
  let paragraph = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push({
      type: 'paragraph',
      inline: parseInline(paragraph.join('\n'))
    });
    paragraph = [];
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      flushParagraph();
      i += 1;
      continue;
    }

    const fence = line.match(FENCE);
    if (fence) {
      flushParagraph();
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) {
        code.push(lines[i]);
        i += 1;
      }
      blocks.push({ type: 'code', value: code.join('\n') });
      i += 1;
      continue;
    }

    const heading = line.match(HEADING);
    if (heading) {
      flushParagraph();
      const inline = parseInline(headingText(heading[2]));
      headingCounter.count += 1;
      blocks.push({
        type: 'heading',
        level: heading[1].length,
        inline,
        id: `release-section-${headingCounter.count}-${slugify(inlineText(inline))}`
      });
      i += 1;
      continue;
    }

    if (RULE.test(line)) {
      flushParagraph();
      blocks.push({ type: 'rule' });
      i += 1;
      continue;
    }

    if (QUOTE.test(line)) {
      flushParagraph();
      const quoted = [];
      while (i < lines.length && QUOTE.test(lines[i])) {
        quoted.push(lines[i].replace(/^\s{0,3}>\s?/, ''));
        i += 1;
      }
      blocks.push({
        type: 'quote',
        blocks: parseBlocks(quoted.join('\n'), headingCounter)
      });
      continue;
    }

    if (LIST_ITEM.test(line)) {
      flushParagraph();
      const { block, next } = collectList(lines, i);
      blocks.push(block);
      i = next;
      continue;
    }

    paragraph.push(line.trim());
    i += 1;
  }

  flushParagraph();
  return blocks;
};

export const parseMarkdown = (source) => parseBlocks(source, { count: 0 });

/**
 * The top-level sections of a note - its shallowest headings, each with how
 * many entries (list items + paragraphs) sit under it. Drives the contents
 * list on the details page and the topic chips on the dashboard.
 */
export const extractSections = (source) => {
  const blocks = parseMarkdown(source);
  const levels = blocks
    .filter((block) => block.type === 'heading')
    .map((block) => block.level);
  if (!levels.length) return [];

  const sectionLevel = Math.min(...levels);
  const sections = [];

  for (const block of blocks) {
    if (block.type === 'heading' && block.level <= sectionLevel) {
      sections.push({
        id: block.id,
        title: inlineText(block.inline),
        count: 0
      });
    } else if (sections.length) {
      const current = sections[sections.length - 1];
      if (block.type === 'list') current.count += block.items.length;
      else if (block.type === 'paragraph') current.count += 1;
    }
  }

  return sections;
};

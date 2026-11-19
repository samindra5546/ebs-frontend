// Turns findings into terminal output and a Markdown report.

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (text) => (useColor ? `\x1b[${code}m${text}\x1b[0m` : text);
const bold = paint('1');
const dim = paint('2');
const green = paint('32');
const yellow = paint('33');
const red = paint('31');
const cyan = paint('36');

const MARK = {
  add: ['+', green, 'add'],
  change: ['~', yellow, 'change'],
  remove: ['-', red, 'remove'],
  added: ['+', green, 'added'],
  changed: ['~', yellow, 'changed'],
  removed: ['-', red, 'removed'],
  warn: ['!', yellow, 'check'],
  info: ['i', cyan, 'info'],
  check: ['?', cyan, 'check']
};

const where = (finding) => (finding.row ? `row ${finding.row}` : '');

function countText(findings, kinds) {
  const parts = kinds
    .map(([kind, word]) => [findings.filter((f) => f.kind === kind).length, word])
    .filter(([n]) => n > 0)
    .map(([n, word]) => `${n} ${word}`);
  return parts.length ? parts.join(', ') : 'nothing to do';
}

const TODO_KINDS = [['change', 'to fix'], ['remove', 'to remove'], ['add', 'to add'], ['check', 'to check']];
const CHANGE_KINDS = [['changed', 'changed'], ['added', 'added'], ['removed', 'removed']];

// ---------------------------------------------------------------- terminal

export function printHeading(text) {
  console.log(`\n${bold(text)}`);
}

export function printFindings(title, findings, kinds = TODO_KINDS, { limit = Infinity } = {}) {
  console.log(`\n${bold(`━━ ${title}`)}  ${dim(countText(findings, kinds))}`);
  const shown = findings.slice(0, limit);
  for (const finding of shown) {
    const [symbol, color] = MARK[finding.kind] ?? ['·', (t) => t];
    const place = where(finding);
    console.log(`  ${color(symbol)} ${place ? dim(place.padEnd(9)) : ''}${finding.title}`);
    for (const line of finding.details ?? []) console.log(`        ${dim(line)}`);
  }
  if (findings.length > shown.length) {
    console.log(`  ${dim(`… ${findings.length - shown.length} more in the .xlsx "To do" tab and the report (or run with --verbose)`)}`);
  }
}

// ---------------------------------------------------------------- markdown

const mdEscape = (text) => String(text).replace(/\|/g, '\\|');

export function markdownFindings(title, findings, kinds = TODO_KINDS) {
  const lines = [`### ${title}`, '', `_${countText(findings, kinds)}_`, ''];
  for (const finding of findings) {
    const [symbol, , word] = MARK[finding.kind] ?? ['·', null, finding.kind];
    const place = where(finding);
    lines.push(`- \`${symbol}\` **${mdEscape(place ? `${place} · ` : '')}${mdEscape(finding.title)}** (${word})`);
    for (const line of finding.details ?? []) lines.push(`  - ${mdEscape(line.trim())}`);
  }
  lines.push('');
  return lines;
}

export const toTsv = (rows) => rows.map((cells) => cells.map((cell) => String(cell ?? '').replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');

export function markdownRowsToAdd(sheetName, rows) {
  if (!rows.length) return [];
  return [
    `#### Rows to add to "${sheetName}" (${rows.length})`,
    '',
    'The same rows are green in the downloaded .xlsx. To paste from here instead: copy this block in the editor (not the preview), click the **Module** cell (column B) of the first empty row, and paste.',
    '',
    '```tsv',
    toTsv(rows),
    '```',
    ''
  ];
}

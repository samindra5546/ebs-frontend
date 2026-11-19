// Reads the cell values of every tab of an .xlsx (no npm packages).
// Returns the same shape the rest of the tool uses:
//   { sheets: { [tab]: { range, values: string[][], hidden } } }
// Values are text as shown for plain cells: numbers as "120" / "1.5", booleans
// as "TRUE" / "FALSE". Formatting is not read.

import { inflateRawSync } from 'node:zlib';

// ---------------------------------------------------------------- zip

function unzip(buffer) {
  // End of central directory: last 22+ bytes, signature 0x06054b50.
  let end = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65_557); i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error('The download is not an .xlsx file (no zip directory found).');

  const count = buffer.readUInt16LE(end + 10);
  let at = buffer.readUInt32LE(end + 16);
  const files = new Map();
  for (let n = 0; n < count; n += 1) {
    if (buffer.readUInt32LE(at) !== 0x02014b50) throw new Error('The .xlsx file is damaged (bad zip directory).');
    const method = buffer.readUInt16LE(at + 10);
    const packedSize = buffer.readUInt32LE(at + 20);
    const nameLength = buffer.readUInt16LE(at + 28);
    const extraLength = buffer.readUInt16LE(at + 30);
    const commentLength = buffer.readUInt16LE(at + 32);
    const localOffset = buffer.readUInt32LE(at + 42);
    const name = buffer.toString('utf8', at + 46, at + 46 + nameLength);

    const dataStart = localOffset + 30 + buffer.readUInt16LE(localOffset + 26) + buffer.readUInt16LE(localOffset + 28);
    const packed = buffer.subarray(dataStart, dataStart + packedSize);
    if (method === 0) files.set(name, packed);
    else if (method === 8) files.set(name, inflateRawSync(packed));
    // other methods do not occur in .xlsx files

    at += 46 + nameLength + extraLength + commentLength;
  }
  return files;
}

// ---------------------------------------------------------------- xml helpers

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (text) =>
  text.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (_, entity) => {
    if (entity[0] !== '#') return ENTITIES[entity];
    return String.fromCodePoint(entity[1] === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10));
  });

function attributes(tag) {
  const out = {};
  for (const match of tag.matchAll(/([\w:]+)\s*=\s*"([^"]*)"/g)) out[match[1]] = decode(match[2]);
  return out;
}

/** All the <t> text of a shared or inline string, skipping phonetic runs. */
const stringText = (xml) =>
  [...xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').matchAll(/<t\b[^>]*?(?:\/>|>([\s\S]*?)<\/t>)/g)].map((m) => decode(m[1] ?? '')).join('');

function columnIndex(letters) {
  let index = 0;
  for (const letter of letters) index = index * 26 + (letter.charCodeAt(0) - 64);
  return index - 1;
}

const numberText = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? String(number) : value;
};

// ---------------------------------------------------------------- workbook

function readSheet(xml, shared) {
  const rows = [];
  let nextRow = 0;
  for (const rowMatch of xml.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const rowAttrs = attributes(rowMatch[1]);
    const r = rowAttrs.r ? Number(rowAttrs.r) - 1 : nextRow;
    nextRow = r + 1;
    const cells = [];
    let nextCol = 0;
    for (const cellMatch of (rowMatch[2] ?? '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const cellAttrs = attributes(cellMatch[1]);
      const ref = cellAttrs.r?.match(/^([A-Z]+)/);
      const c = ref ? columnIndex(ref[1]) : nextCol;
      nextCol = c + 1;
      const inner = cellMatch[2] ?? '';
      const raw = inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/)?.[1];
      let value = '';
      switch (cellAttrs.t) {
        case 's':
          value = raw === undefined ? '' : shared[Number(raw)] ?? '';
          break;
        case 'inlineStr':
          value = stringText(inner.match(/<is\b[^>]*>([\s\S]*?)<\/is>/)?.[1] ?? '');
          break;
        case 'b':
          value = raw === undefined ? '' : raw === '1' ? 'TRUE' : 'FALSE';
          break;
        case 'str':
        case 'e':
        case 'd':
          value = raw === undefined ? '' : decode(raw);
          break;
        default:
          value = raw === undefined ? '' : numberText(decode(raw));
      }
      if (value !== '') {
        while (cells.length < c) cells.push('');
        cells[c] = value;
      }
    }
    if (cells.length) {
      while (rows.length < r) rows.push([]);
      rows[r] = cells;
    }
  }
  return rows;
}

const resolveTarget = (target) => (target.startsWith('/') ? target.slice(1) : `xl/${target}`).replace(/\/\.\//g, '/');

/** @returns {{ sheets: Record<string, { range: string, values: string[][], hidden: boolean }> }} */
export function readWorkbook(buffer) {
  const files = unzip(buffer);
  const text = (name) => files.get(name)?.toString('utf8') ?? '';
  if (!files.has('xl/workbook.xml')) throw new Error('The download is not an .xlsx workbook.');

  const shared = [...text('xl/sharedStrings.xml').matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>|<si\b[^>]*\/>/g)].map((m) => stringText(m[1] ?? ''));

  const targets = new Map();
  for (const match of text('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\b[^>]*>/g)) {
    const attrs = attributes(match[0]);
    targets.set(attrs.Id, resolveTarget(attrs.Target));
  }

  const sheets = {};
  for (const match of text('xl/workbook.xml').matchAll(/<sheet\b[^>]*>/g)) {
    const attrs = attributes(match[0]);
    const name = attrs.name;
    const part = targets.get(attrs['r:id']);
    if (!name || !part || !files.has(part)) continue;
    sheets[name] = {
      range: `'${name.replace(/'/g, "''")}'!A1`,
      values: readSheet(text(part), shared),
      hidden: attrs.state === 'hidden' || attrs.state === 'veryHidden'
    };
  }
  return { sheets };
}

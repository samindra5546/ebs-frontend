#!/usr/bin/env node
// Permission matrix helper. Each run downloads the latest Google Sheet and saves
// it as an .xlsx with the fixes already made, so you can see what to copy back:
//   yellow = change this row, green = add this row, red = delete this row.
// The previous download is renamed and kept; nothing is ever deleted.
// Runs the same from any folder. `help` lists the commands.

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, readdir, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { buildAnnotatedWorkbook } from './lib/annotate.mjs';
import { autoCheck } from './lib/autocheck.mjs';
import { collectCodeFacts } from './lib/codefacts.mjs';
import { compareSnapshots } from './lib/changes.mjs';
import {
  DOWNLOAD_DIR, ENV_FILE, LINK_KEY, MATRIX_SCRIPT, REPO_ROOT, REPORT_DIR, SNAPSHOT_DIR, loadConfig
} from './lib/config.mjs';
import { downloadSheet } from './lib/download.mjs';
import { markdownFindings, markdownRowsToAdd, printFindings, printHeading } from './lib/report.mjs';
import { discoverRoutes } from './lib/routes.mjs';
import { readWorkbook } from './lib/xlsx-read.mjs';

const HELP = `
Usage: node ${MATRIX_SCRIPT} [command] [options]

Commands
  (none)       read the code, download the sheet, show others' edits, and save
               the highlighted .xlsx            (the usual run)
  changes      what other people changed between the last two downloads
  help         this text

Options
  --offline              no download: rebuild the .xlsx from the last download
  --snapshot <file>      build from this downloaded copy (.json in workspace.local/snapshots/)
  --from <file>          "changes": the older copy (default: the one before the latest)
  --is-new <value>       "is New" value for added rows (default: Yes)
  --verbose              print every finding (the terminal shows the first 25 per tab)

Sheet link:  ${LINK_KEY} in ${ENV_FILE}
Downloads:   ${DOWNLOAD_DIR}
`;

const stamp = (date = new Date()) => date.toISOString().replace(/\.\d+Z$/, '').replace(/:/g, '-');
const hashSheets = (sheets) => createHash('sha256').update(JSON.stringify(sheets)).digest('hex');
const pad = (n) => String(n).padStart(2, '0');
const localStamp = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}-${pad(date.getMinutes())}`;
const safeFileName = (name) => String(name || 'Permission matrix').replace(/[\\/:*?"<>|]+/g, '_').trim() || 'Permission matrix';

/** On WSL, the same file as Windows sees it (to open in Excel). */
function windowsPath(file) {
  if (!process.env.WSL_DISTRO_NAME) return null;
  try {
    return execFileSync('wslpath', ['-w', file], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return `\\\\wsl.localhost\\${process.env.WSL_DISTRO_NAME}${file.replace(/\//g, '\\')}`;
  }
}

function codeVersion() {
  try {
    const git = (args) => execFileSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    const dirty = git(['status', '--porcelain', '--', 'src']) ? ' (with uncommitted changes)' : '';
    return `${git(['rev-parse', '--abbrev-ref', 'HEAD'])} @ ${git(['rev-parse', '--short', 'HEAD'])}${dirty}`;
  } catch {
    return 'the local code';
  }
}

// ---------------------------------------------------------------- raw copies (what "changes" compares)

async function listSnapshots() {
  if (!existsSync(SNAPSHOT_DIR)) return [];
  return (await readdir(SNAPSHOT_DIR))
    .filter((name) => /^\d{4}-\d{2}-\d{2}T[\d-]+\.json$/.test(name))
    .sort()
    .map((name) => path.join(SNAPSHOT_DIR, name));
}

async function readSnapshot(file) {
  const snapshot = JSON.parse(await readFile(file, 'utf8'));
  if (!snapshot?.sheets) throw new Error(`${file} is not a download made by this tool.`);
  return { ...snapshot, file };
}

async function download(config) {
  if (!config.link) {
    throw new Error(`No sheet link. Add this line to ${ENV_FILE} and run again:\n  ${LINK_KEY}=<the sheet's link>`);
  }
  console.log('Downloading the latest sheet...');
  const file = await downloadSheet(config.link);
  const { sheets } = readWorkbook(file.buffer);
  console.log(`Downloaded "${file.title || 'the sheet'}" (${Object.keys(sheets).length} tabs).`);

  const snapshot = {
    pulledAt: new Date().toISOString(),
    link: config.link,
    title: file.title,
    hash: hashSheets(sheets),
    sheets
  };

  // An unchanged sheet needs no second raw copy.
  const previousFile = (await listSnapshots()).at(-1);
  if (previousFile && (await readSnapshot(previousFile)).hash === snapshot.hash) {
    console.log('Nobody has edited the sheet since your previous download.');
    return { snapshot: { ...snapshot, file: previousFile }, isNew: false };
  }
  await mkdir(SNAPSHOT_DIR, { recursive: true });
  const target = path.join(SNAPSHOT_DIR, `${stamp()}.json`);
  await writeFile(target, JSON.stringify(snapshot, null, 1));
  return { snapshot: { ...snapshot, file: target }, isNew: true };
}

// ---------------------------------------------------------------- the highlighted .xlsx

/** Saves <title>.xlsx; an existing one is first renamed "<title> (<its date>).xlsx" and kept. */
async function saveWorkbook(title, buffer) {
  await mkdir(DOWNLOAD_DIR, { recursive: true });
  const base = safeFileName(title);
  const target = path.join(DOWNLOAD_DIR, `${base}.xlsx`);
  const free = (name) => {
    let candidate = path.join(DOWNLOAD_DIR, `${name}.xlsx`);
    for (let n = 2; existsSync(candidate); n += 1) candidate = path.join(DOWNLOAD_DIR, `${name} (${n}).xlsx`);
    return candidate;
  };

  let keptAs = null;
  if (existsSync(target)) {
    const previous = free(`${base} (${localStamp((await stat(target)).mtime)})`);
    try {
      await rename(target, previous);
      keptAs = previous;
    } catch (error) {
      // Usually the previous file is open in Excel. Leave it alone; save next to it.
      const fallback = free(`${base} (${localStamp(new Date())})`);
      await writeFile(fallback, buffer);
      console.log(`  note: could not rename ${target} (${error.code ?? error.message}); is it open in Excel?`);
      return { file: fallback, keptAs: null };
    }
  }
  await writeFile(target, buffer);
  return { file: target, keptAs };
}

// ---------------------------------------------------------------- steps

const CHANGE_KINDS = [['changed', 'changed'], ['added', 'added'], ['removed', 'removed']];
const TABS = ['modules', 'submodules', 'menu', 'actions'];

async function showChanges(config, fromFile, toFile, md) {
  const [before, after] = await Promise.all([readSnapshot(fromFile), readSnapshot(toFile)]);
  const result = compareSnapshots(before, after, config.sheets);
  const span = `${path.basename(fromFile)} → ${path.basename(toFile)}`;

  printHeading(`Edited by others since your previous download  (${span})`);
  md.push('## Edited by others since your previous download', '', `\`${span}\``, '');
  for (const tab of TABS) {
    printFindings(config.sheets[tab], result[tab], CHANGE_KINDS);
    md.push(...markdownFindings(config.sheets[tab], result[tab], CHANGE_KINDS));
  }
  return TABS.flatMap((tab) => result[tab]);
}

function compareAll(config, snapshot, options, md, facts) {
  const isNew = options['is-new'] ?? 'Yes';
  const limit = options.verbose ? Infinity : 25;
  printHeading('What to change in the sheet');
  md.push('## What to change in the sheet', '');
  const results = [];
  const toAdd = { menu: [], actions: [] };
  const show = (title, result) => {
    for (const note of result.notes ?? []) console.log(`  note: ${note}`);
    md.push(`### ${title}`, '');
    for (const note of result.notes ?? []) md.push(`- ${note}`);
    if (result.notes?.length) md.push('');
    for (const tab of TABS) {
      printFindings(`${title}: "${config.sheets[tab]}"`, result[tab], undefined, { limit });
      md.push(...markdownFindings(`"${config.sheets[tab]}" sheet`, result[tab]));
    }
    toAdd.menu.push(...result.menu.filter((f) => f.kind === 'add').map((f) => f.cells));
    toAdd.actions.push(...result.actions.filter((f) => f.kind === 'add').map((f) => f.cells));
  };

  const result = autoCheck({ facts, snapshot, sheetNames: config.sheets, isNew });
  results.push(result);
  show(result.module, result);
  md.push(...markdownRowsToAdd(config.sheets.menu, toAdd.menu), ...markdownRowsToAdd(config.sheets.actions, toAdd.actions));
  return results;
}

/** Every route the app mounts and what its pages call and check. */
async function readCode() {
  const started = Date.now();
  const routes = await discoverRoutes();
  const { facts } = await collectCodeFacts(routes);
  const files = new Set(routes.map((route) => route.routeFile));
  console.log(`Read the code: ${facts.size} routes from ${files.size} route files in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
  return facts;
}

async function writeReport(md) {
  await mkdir(REPORT_DIR, { recursive: true });
  let file = path.join(REPORT_DIR, `${stamp()}.md`);
  for (let n = 2; existsSync(file); n += 1) file = path.join(REPORT_DIR, `${stamp()} (${n}).md`);
  await writeFile(file, [`# Permission matrix report, ${new Date().toLocaleString()}`, '', ...md].join('\n'));
  await copyFile(file, path.join(REPORT_DIR, 'latest.md'));
  return file;
}

/** The usual run: download (or reuse a copy), check, compare, save the highlighted .xlsx. */
async function run(config, options) {
  const facts = await readCode();
  const md = [];
  let snapshot;
  let changes = [];

  if (options.snapshot) {
    snapshot = await readSnapshot(path.resolve(options.snapshot));
  } else if (options.offline) {
    const latest = (await listSnapshots()).at(-1);
    if (!latest) throw new Error('No earlier download to rebuild from. Run without --offline first.');
    snapshot = await readSnapshot(latest);
  } else {
    const downloaded = await download(config);
    snapshot = downloaded.snapshot;
    const previous = (await listSnapshots()).filter((file) => file !== snapshot.file).at(-1);
    if (downloaded.isNew && previous) changes = await showChanges(config, previous, snapshot.file, md);
  }

  const results = compareAll(config, snapshot, options, md, facts);

  const { buffer, counts } = buildAnnotatedWorkbook(snapshot, results, config.sheets, {
    changes,
    notes: results.flatMap((result) => result.notes ?? []),
    source: codeVersion()
  });
  const saved = await saveWorkbook(snapshot.title, buffer);
  const report = await writeReport(md);

  console.log(`\nSaved ${saved.file}`);
  const windows = windowsPath(saved.file);
  if (windows) console.log(`  in Windows: ${windows}`);
  console.log(`  ${counts.change} rows to change (yellow), ${counts.add} to add (green), ${counts.remove} to delete (red), ${counts.check} to check (blue).`);
  console.log('  The "To do" tab lists every one of them.');
  if (saved.keptAs) console.log(`  Your previous download is kept as ${path.basename(saved.keptAs)}`);
  console.log(`Report: ${report}`);
}

async function main() {
  const { values: options, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      offline: { type: 'boolean' },
      snapshot: { type: 'string' },
      from: { type: 'string' },
      'is-new': { type: 'string' },
      verbose: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' }
    }
  });
  const command = positionals[0] ?? 'run';
  if (options.help || command === 'help') {
    console.log(HELP);
    return;
  }

  const config = await loadConfig();

  switch (command) {
    case 'run':
      await run(config, options);
      return;

    case 'changes': {
      const snapshots = await listSnapshots();
      const toFile = options.snapshot ? path.resolve(options.snapshot) : snapshots.at(-1);
      const fromFile = options.from ? path.resolve(options.from) : snapshots.filter((file) => file !== toFile).at(-1);
      if (!toFile || !fromFile) {
        console.log('Needs two downloads with different content to compare.');
        return;
      }
      const md = [];
      await showChanges(config, fromFile, toFile, md);
      console.log(`\nReport: ${await writeReport(md)}`);
      return;
    }

    default:
      console.log(`Unknown command "${command}".${HELP}`);
      process.exitCode = 2;
  }
}

main().catch((error) => {
  console.error(`\nError: ${error.message}`);
  if (process.env.MATRIX_DEBUG) console.error(error);
  process.exitCode = 1;
});

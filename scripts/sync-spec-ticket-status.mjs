import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const check = process.argv.includes('--check');
const statusColors = new Map([
  ['In Progress', '🔵'],
  ['Blocked', '🔴'],
  ['To Do', '🟡'],
  ['Draft', '🟡'],
  ['Done', '🟢'],
]);

function backlog(...args) {
  return execFileSync('npx', ['--yes', 'backlog.md@1.55.3', ...args], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    timeout: 120_000,
  });
}

function markdownFiles(directory) {
  const absolute = join(root, directory);
  return readdirSync(absolute, { recursive: true })
    .filter((name) => name.endsWith('.md'))
    .map((name) => join(absolute, name));
}

const frontMatter = /^---\r?\n([\s\S]*?)^---\r?\n/m;

function ticketBacklinks() {
  const links = new Map();
  const paths = ['tasks', 'completed', 'archive/tasks'].flatMap((directory) => {
    try {
      return markdownFiles(join('backlog', directory));
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  });
  for (const path of paths) {
    const metadata = readFileSync(path, 'utf8').match(frontMatter)?.[1];
    const ticket = metadata?.match(/^id: ([A-Za-z]+-\d+(?:\.\d+)*)\s*$/m)?.[1];
    const docs = metadata?.match(/^documentation:\s*\n((?:[ \t]+[^\n]*\n)+)/m)?.[1];
    if (!ticket || !docs) continue;
    for (const [, pathId, portalId] of docs.matchAll(
      /backlog\/docs\/(?:[^/\r\n]+\/)*(doc-\d+) - |(?:^|[ \t'"])\/documentation\/(\d+)(?=$|[ \t'"\r])/gm,
    )) {
      const doc = pathId ?? `doc-${portalId}`;
      if (!links.has(doc)) links.set(doc, new Set());
      links.get(doc).add(ticket.toUpperCase());
    }
  }
  return links;
}

const active = JSON.parse(backlog('task', 'list', '--json'));
if (active.schemaVersion !== 1 || active.nextSkip != null) {
  throw new Error('Expected a complete Backlog.md task list');
}
const tickets = new Map(active.tasks.map((ticket) => [ticket.id, ticket]));
const backlinks = ticketBacklinks();
const today = new Date().toISOString().slice(0, 10);
const ticketHeader = '| Ticket | Work | Status | Updated or created (UTC) |\n| --- | --- | --- | --- |';
const ticketRow = /^\| \[([A-Za-z]+-\d+(?:\.\d+)*)\]\(\/tasks\/\1\) \| .+ \|$/;
let changes = 0;

for (const path of markdownFiles('backlog/docs').sort()) {
  const original = readFileSync(path, 'utf8');
  const front = original.match(frontMatter);
  if (!front || front.index !== 0 || !/^type: specification$/m.test(front[1])) continue;
  const body = original.slice(front[0].length);
  const delivery = body.match(/^## Delivery status\n[\s\S]*?(?=^## |(?![\s\S]))/m);
  if (!delivery) continue;

  try {
    const doc = basename(path).split(' - ')[0];
    const lines = delivery[0].split('\n');
    const ids = backlinks.get(doc) ?? new Set();
    const existingRows = lines.filter((line) => ticketRow.test(line));
    if (!ids.size && !existingRows.length) continue;

    const counts = new Map([...statusColors.keys()].map((status) => [status, 0]));
    let archived = 0;
    const rows = [...ids].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map((id) => {
      if (!tickets.has(id)) {
        tickets.set(id, JSON.parse(backlog('task', 'view', id, '--json')).task);
      }
      const ticket = tickets.get(id);
      const { title, status } = ticket;
      const date = (ticket.updatedAt || ticket.createdAt).slice(0, 10);
      if (ticket.archived) archived += 1;
      else counts.set(status, (counts.get(status) ?? 0) + 1);
      const label = ticket.archived ? `⚪ \`Archived (${status})\`` : `${statusColors.get(status) ?? '⚪'} \`${status}\``;
      return `| [${id}](/tasks/${id}) | ${title.replaceAll('|', '\\|')} | ${label} | ${date} |`;
    });

    const breakdown = [...counts].filter(([, count]) => count)
      .map(([status, count]) => `${count} ${status.toLowerCase()}`).join(', ');
    const activeCount = ids.size - archived;
    const summary = ids.size
      ? `${activeCount} active${activeCount ? ` (${breakdown})` : ''}${archived ? ` · ${archived} archived` : ''}`
      : 'No linked tickets';
    const oldSummary = delivery[0].match(/^\| Linked tickets \| (.*) \|$/m)?.[1];
    let updated = delivery[0];
    if (oldSummary !== summary) {
      if (oldSummary === undefined) throw new Error('Missing Linked tickets summary');
      updated = updated.replace(/^\| Linked tickets \| .* \|$/m, `| Linked tickets | ${summary} |`);
    }
    if (existingRows.length) {
      const oldTable = `${ticketHeader}\n${existingRows.join('\n')}`;
      if (!updated.includes(oldTable)) throw new Error('Ticket rows must form a single table');
      updated = updated.replace(oldTable, () => rows.length ? `${ticketHeader}\n${rows.join('\n')}` : '');
      updated = `${updated.trimEnd()}\n\n`;
    } else {
      updated = `${updated.trimEnd()}\n\n${ticketHeader}\n${rows.join('\n')}\n\n`;
    }
    if (updated === delivery[0]) continue;
    updated = updated.replace(/^\| Updated \(UTC\) \| .* \|$/m, `| Updated (UTC) | ${today} |`);
    const content = body.slice(0, delivery.index) + updated + body.slice(delivery.index + delivery[0].length);
    if (!check) {
      if (readFileSync(path, 'utf8') !== original) throw new Error('Spec changed during the run');
      backlog('doc', 'update', doc, '--content', content);
    }
    console.log(`${check ? 'Needs refresh' : 'Refreshed'}: ${doc}`);
    changes += 1;
  } catch (error) {
    console.error(`${basename(path)}: ${error.message}`);
    process.exitCode = 1;
  }
}

if (check && changes) process.exitCode = 1;

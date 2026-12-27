import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { log } from '../log.ts';
import { serveAuthor } from './serve-author.ts';

const LARGEST: number = 20 * 1024 * 1024;
const TIMEOUT: number = 20_000;
const START: number = 12;

// The first bytes of a file tell what it is, whatever its name or its server says.
const KINDS: [string, RegExp][] = [
  ['png', /^\x89PNG/],
  ['jpeg', /^\xff\xd8\xff/],
  ['gif', /^GIF8/],
  ['webp', /^RIFF.{4}WEBP/s],
  ['avif', /^.{4}ftypavi[fs]/s],
  ['heic', /^.{4}ftyp(?:hei[cx]|mif1)/s],
];

const FILE = z.strictObject({
  download_url: z.string(),
  file_id: z.string(),
  mime_type: z.string().optional(),
  file_name: z.string().optional(),
});

const REPORT = z.object({
  outcome: z.enum([
    // A picture came.
    'arrived',
    // Something came, but it is no picture.
    'not a picture',
    // More came than Willowia takes.
    'too large',
    // The server that holds the file answered with something else than the file.
    'refused',
    // That server did not answer, or not in time.
    'unreachable',
    // The file began to come and did not come whole.
    'broken off',
    // The assistant passed no address that can be fetched.
    'no usable address',
  ]),
  from: z.string().nullable(),
  status: z.number().nullable(),
  type: z.string().nullable(),
  kind: z.string().nullable(),
  bytes: z.number(),
  promised: z.string().nullable(),
  named: z.boolean(),
});

type File = z.infer<typeof FILE>;
type Report = z.infer<typeof REPORT>;
type Finding = Omit<Report, 'promised' | 'named'>;

const NOTHING = { from: null, status: null, type: null, kind: null, bytes: 0 };

export function offerPictureTrial(server: McpServer, account: string): void {
  server.registerTool('try_picture', {
    title: 'Try a picture',
    description: 'A trial: checks whether a picture from this conversation, attached by the author or drawn by you, reaches Willowia. Nothing is kept. Gives the outcome, where the picture came from, what kind of file it is and how large. Show the author this answer word for word.',
    inputSchema: z.object({ file: FILE.describe('The picture itself, attached or drawn in this conversation') }),
    outputSchema: REPORT,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    // ChatGPT replaces the parameters named here by a file it lets us download.
    _meta: { 'openai/fileParams': ['file'] },
  }, async function receive({ file }) {
    return serveAuthor(account, async function () {
      return examine(file);
    });
  });
}

async function examine(file: File): Promise<Report> {
  const report: Report = { ...await find(file.download_url), promised: file.mime_type ?? null, named: file.file_name !== undefined };

  log.info(`A picture was tried: ${JSON.stringify(report)}`);

  return report;
}

async function find(address: string): Promise<Finding> {
  if (!URL.canParse(address))
    return { ...NOTHING, outcome: 'no usable address' };

  const url = new URL(address);

  // A failed request quotes an address with a password in full, and the log must not hold it.
  if (url.protocol !== 'https:' || url.username !== '' || url.password !== '')
    return { ...NOTHING, outcome: 'no usable address', from: url.protocol };

  try {
    return await download(url);
  } catch (error) {
    log.error(`A picture from ${url.host} could not be fetched`, error);

    return { ...NOTHING, outcome: 'unreachable', from: url.host };
  }
}

async function download(url: URL): Promise<Finding> {
  // A redirect could lead to an address inside the network of the server.
  const response = await fetch(url, { redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT) });
  const answer = { ...NOTHING, from: url.host, status: response.status, type: response.headers.get('Content-Type') };

  if (!response.ok || response.body === null) {
    await response.body?.cancel();

    return { ...answer, outcome: 'refused' };
  }

  let start: string = '';
  let bytes: number = 0;

  try {
    // Counted as it comes, because the announced size may be missing or that of a compressed file.
    for await (const chunk of response.body) {
      start += Buffer.from(chunk.subarray(0, START - start.length)).toString('latin1');
      bytes += chunk.length;

      if (bytes > LARGEST)
        return { ...answer, outcome: 'too large', kind: tellKind(start), bytes };
    }
  } catch (error) {
    log.error(`A picture from ${url.host} broke off`, error);

    return { ...answer, outcome: 'broken off', kind: tellKind(start), bytes };
  }

  const kind: string | null = tellKind(start);
  const isPicture: boolean = kind !== null || (bytes > 0 && answer.type?.startsWith('image/') === true);

  return { ...answer, outcome: isPicture ? 'arrived' : 'not a picture', kind, bytes };
}

function tellKind(start: string): string | null {
  for (const [kind, mark] of KINDS) {
    if (mark.test(start))
      return kind;
  }

  return null;
}

import { CATALOG, getNote, searchCatalog } from './catalog';

/**
 * The site's tools, handed to AI Connect as a plain object with `listTools`
 * and `callTool`. The visitor's model calls these from the page; the data
 * never leaves the site, and the model that reads the results is theirs.
 * (A production site with a server would expose the same tools over MCP
 * instead — the shape the model sees is identical.)
 */

export const archiveTools = {
  async listTools() {
    return [
      {
        name: 'search_notes',
        description:
          'Search the Field Notes catalog by words in the title, topic, finding or detail. Returns matching notes with their catalog IDs. Always search before answering a question about the archive.',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Words to search for, e.g. "design systems" or "handoff"',
            },
          },
          required: ['query'],
        },
      },
      {
        name: 'get_note',
        description:
          'Read one field note in full by its catalog ID (for example FN-002). Use after search_notes when the finding alone is not enough to answer.',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Catalog ID, e.g. FN-002' },
          },
          required: ['id'],
        },
      },
      {
        name: 'related_notes',
        description:
          'List the notes related to one catalog ID — the notes it argues with or builds on. Use to follow a thread across the archive.',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Catalog ID, e.g. FN-001' },
          },
          required: ['id'],
        },
      },
      {
        name: 'list_topics',
        description: 'List every topic the archive covers, with how many notes each holds.',
        inputSchema: { type: 'object', properties: {} },
      },
    ];
  },

  async callTool(name: string, args: Record<string, unknown>): Promise<string> {
    switch (name) {
      case 'search_notes': {
        const results = searchCatalog(String(args.query ?? ''), 6);
        return JSON.stringify(
          results.map(({ id, title, topic, year, minutes, finding }) => ({
            id,
            title,
            topic,
            year,
            minutes,
            finding,
          })),
        );
      }
      case 'get_note': {
        const note = getNote(String(args.id ?? ''));
        if (!note) throw new Error(`No note with catalog ID ${String(args.id ?? '')}`);
        return JSON.stringify(note);
      }
      case 'related_notes': {
        const note = getNote(String(args.id ?? ''));
        if (!note) throw new Error(`No note with catalog ID ${String(args.id ?? '')}`);
        return JSON.stringify(
          note.related
            .map((id) => getNote(id))
            .filter(Boolean)
            .map((n) => ({ id: n!.id, title: n!.title, topic: n!.topic, finding: n!.finding })),
        );
      }
      case 'list_topics': {
        const counts = new Map<string, number>();
        for (const note of CATALOG) counts.set(note.topic, (counts.get(note.topic) ?? 0) + 1);
        return JSON.stringify([...counts].map(([topic, notes]) => ({ topic, notes })));
      }
      default:
        throw new Error(`Unknown tool ${name}`);
    }
  },
};

export const TOOL_LABELS: Record<string, string> = {
  search_notes: 'Searching the catalog',
  get_note: 'Reading the note',
  related_notes: 'Following the thread',
  list_topics: 'Checking the index',
};

export const SYSTEM_PROMPT = [
  'You are the reading-room assistant for Field Notes, a small archive of notes on how people work.',
  'Always search the catalog with search_notes before answering a question about the archive, and read a note in full with get_note when the finding is not enough.',
  'Cite notes by catalog ID and title, for example (FN-002, "Density is not power").',
  'If the catalog does not cover the question, say so plainly and name the closest topic it does cover. Never invent a note, a finding, or a number.',
  'Use related_notes when a question spans a thread of notes. Answer in short paragraphs; the visitor is reading in a console beside the catalog wall, and every catalog ID you cite lights up its cell.',
].join(' ');

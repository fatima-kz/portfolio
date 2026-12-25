import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createIssue, listIssues } from '../../../lib/developer/github';
import {
  FACTORY_LABELS,
  SESSION_COOKIE,
  isFactoryMode,
  isValidSession,
  issueFromMessage,
} from '../../../lib/developer/issue';

const MESSAGE_MAX = 8000;

async function authorised() {
  const jar = await cookies();
  return isValidSession(jar.get(SESSION_COOKIE)?.value, process.env.DEVELOPER_PASSWORD);
}

export async function GET() {
  if (!(await authorised())) return NextResponse.json({ error: 'Log in first.' }, { status: 401 });
  try {
    return NextResponse.json({ issues: await listIssues() });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}

// POST { message, mode }: files the message as an issue, labelled for the factory.
export async function POST(req: Request) {
  if (!(await authorised())) return NextResponse.json({ error: 'Log in first.' }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { message?: unknown; mode?: unknown };
  const message = typeof body.message === 'string' ? body.message : '';
  const mode = isFactoryMode(body.mode) ? body.mode : 'explore';

  if (!message.trim()) return NextResponse.json({ error: 'Write something first.' }, { status: 400 });
  if (message.length > MESSAGE_MAX) {
    return NextResponse.json({ error: `Keep it under ${MESSAGE_MAX} characters.` }, { status: 400 });
  }

  try {
    const issue = await createIssue({ ...issueFromMessage(message), labels: FACTORY_LABELS[mode] });
    return NextResponse.json({ issue });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}

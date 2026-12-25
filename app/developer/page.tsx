import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, isValidSession } from '../lib/developer/issue';
import DeveloperConsole from './DeveloperConsole';

export const metadata: Metadata = {
  title: 'Developer',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function DeveloperPage() {
  const jar = await cookies();
  const loggedIn = isValidSession(jar.get(SESSION_COOKIE)?.value, process.env.DEVELOPER_PASSWORD);
  const repo = process.env.GITHUB_REPO || 'fatima-kz/portfolio';

  return <DeveloperConsole loggedIn={loggedIn} repo={repo} />;
}

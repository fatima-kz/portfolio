/** A GitHub issue as the developer page shows it. */
export type DevIssue = {
  number: number;
  title: string;
  body: string;
  url: string;
  state: 'open' | 'closed';
  labels: string[];
  createdAt: string;
  comments: number;
};

type GitHubIssue = {
  number: number;
  title: string;
  body: string | null;
  html_url: string;
  state: 'open' | 'closed';
  labels: { name: string }[];
  created_at: string;
  comments: number;
  pull_request?: unknown;
};

function config() {
  const token = process.env.GITHUB_ISSUES_TOKEN;
  const repo = process.env.GITHUB_REPO || 'fatima-kz/portfolio';
  if (!token) throw new Error('GITHUB_ISSUES_TOKEN is not set.');
  return { token, repo };
}

async function github<T>(path: string, init?: RequestInit): Promise<T> {
  const { token, repo } = config();
  const res = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`GitHub answered ${res.status} for ${path}.`);
  }
  return res.json() as Promise<T>;
}

const toDevIssue = (i: GitHubIssue): DevIssue => ({
  number: i.number,
  title: i.title,
  body: i.body ?? '',
  url: i.html_url,
  state: i.state,
  labels: i.labels.map((l) => l.name),
  createdAt: i.created_at,
  comments: i.comments,
});

export async function createIssue(input: {
  title: string;
  body: string;
  labels: string[];
}): Promise<DevIssue> {
  return toDevIssue(
    await github<GitHubIssue>('/issues', { method: 'POST', body: JSON.stringify(input) }),
  );
}

/** The newest issues sent from the developer page (pull requests left out). */
export async function listIssues(): Promise<DevIssue[]> {
  const issues = await github<GitHubIssue[]>('/issues?state=all&per_page=30&sort=created');
  return issues
    .filter((i) => !i.pull_request && (i.body ?? '').includes('Sent from the developer page.'))
    .map(toDevIssue);
}

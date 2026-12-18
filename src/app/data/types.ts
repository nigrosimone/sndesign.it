export interface Project {
  name: string;
  description: string;
  language: 'TypeScript' | 'PHP' | 'JavaScript';
  stars: number;
  monthlyDownloads?: number;
  repoUrl: string;
  packageUrl?: string;
  siteUrl?: string;
}

export interface NpmPackage {
  name: string;
  description: string;
  version: string;
  monthlyDownloads: number;
  url: string;
}

export interface Article {
  title: string;
  url: string;
  date: string;
  readingMinutes: number;
  tags: string[];
  reactions: number;
}

export interface OpenSourceStats {
  monthlyDownloads: number;
  packagistMonthlyDownloads: number;
  packages: number;
  githubStars: number;
  githubRepos: number;
  updatedAt: string;
}

export interface Contribution {
  repo: string;
  repoUrl: string;
  stars: number;
  number: number;
  title: string;
  url: string;
  date: string;
}

export interface ContributionStats {
  mergedPullRequests: number;
  repos: number;
  searchUrl: string;
  /** GitRanks Contributor Rank, updated by hand. */
  gitranks: { worldRank: number; countryRank: number; url: string };
}

/** GitHub contribution calendar of the last year, one entry per day starting from `from`. */
export interface ContributionCalendar {
  from: string;
  total: number;
  /** GitHub level (0-4) per day, one digit each. */
  levels: string;
  counts: number[];
}

export interface Experience {
  id: string;
  company: string;
  from: number;
  to?: number;
}

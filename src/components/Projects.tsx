import { useEffect, useState } from 'react';
import { motion, type Variants } from 'motion/react';
import en from '../lang/en-us.json';
import { EASE, GITHUB_ORG, PROJECTS } from '../sections';
import { fetchGitHub, isAbort, readGitHubCache } from '../lib/github';

interface Repo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  /** The repository's "Website" field on GitHub. */
  homepage?: string | null;
  language: string | null;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
}

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; repos: Repo[] };

const CACHE_KEY = 'plainforge:repos';
const MAX_SHOWN = 6;
/** Repos not shown as projects: this site and the org profile repo. */
const HIDDEN = new Set(['landingpage', '.github']);

function pick(repos: Repo[]): Repo[] {
  return repos
    .filter((r) => !r.fork && !r.archived && !HIDDEN.has(r.name.toLowerCase()))
    .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    .slice(0, MAX_SHOWN)
    // Keep only what the cards use; GitHub sends ~80 fields per repo.
    .map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      html_url: r.html_url,
      homepage: r.homepage,
      language: r.language,
      pushed_at: r.pushed_at,
      fork: r.fork,
      archived: r.archived,
    }));
}

const INFO = new Map(
  Object.entries(PROJECTS).map(([name, info]) => [name.toLowerCase(), info]),
);
const infoFor = (repo: Repo) => INFO.get(repo.name.toLowerCase());

/** Summary from the PROJECTS list, else the GitHub description. */
function descriptionOf(repo: Repo): string | undefined {
  return infoFor(repo)?.description?.trim() || repo.description?.trim() || undefined;
}

/** The project's link, if it has one. Only http(s) links are used. */
function siteUrl(repo: Repo): string | undefined {
  const raw = (infoFor(repo)?.site ?? repo.homepage ?? '').trim();
  if (!raw) return undefined;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function readCache(): State {
  const repos = readGitHubCache<Repo[]>(CACHE_KEY);
  return repos ? { status: 'ready', repos } : { status: 'loading' };
}

const dateFmt = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' });

const list: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

function Projects() {
  const [state, setState] = useState<State>(readCache);

  useEffect(() => {
    if (state.status !== 'loading') return;
    const ctrl = new AbortController();
    fetchGitHub(
      `/orgs/${GITHUB_ORG}/repos?per_page=100&sort=pushed`,
      CACHE_KEY,
      pick,
      ctrl.signal,
    )
      .then((repos) => setState({ status: 'ready', repos }))
      .catch((err: unknown) => {
        if (!isAbort(err)) setState({ status: 'error' });
      });
    return () => ctrl.abort();
  }, [state.status]);

  const orgUrl = en.socials.github_url;

  return (
    <div className="projects">
      {state.status === 'loading' && (
        <p className="projects-note" role="status">
          {en.projects.loading}
        </p>
      )}
      {state.status === 'error' && <p className="projects-note">{en.projects.error}</p>}
      {state.status === 'ready' && state.repos.length === 0 && (
        <p className="projects-note">{en.projects.empty}</p>
      )}

      {state.status === 'ready' && state.repos.length > 0 && (
        <motion.ul
          className="project-grid"
          variants={list}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.1 }}
        >
          {state.repos.map((repo) => {
            const site = siteUrl(repo);
            const description = descriptionOf(repo);
            return (
              <motion.li key={repo.id} variants={item}>
                <article className="project-card" aria-labelledby={`project-${repo.id}`}>
                  <h3 id={`project-${repo.id}`} className="project-name">
                    {repo.name}
                  </h3>
                  <p className={`project-desc${description ? '' : ' is-empty'}`}>
                    {description ?? en.projects.no_description}
                  </p>
                  <p className="project-meta">
                    {repo.language && <span>{repo.language}</span>}
                    <span>
                      {en.projects.updated} {dateFmt.format(new Date(repo.pushed_at))}
                    </span>
                  </p>
                  <div className="project-links">
                    <a
                      className="project-link"
                      href={repo.html_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${repo.name} ${en.projects.repo_link}`}
                    >
                      {en.projects.repo_link} <span aria-hidden="true">↗</span>
                    </a>
                    {site ? (
                      <a
                        className="project-link"
                        href={site}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${repo.name} ${en.projects.site_link}`}
                      >
                        {en.projects.site_link} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span className="project-link is-disabled">{en.projects.no_site}</span>
                    )}
                  </div>
                </article>
              </motion.li>
            );
          })}
        </motion.ul>
      )}

      <a className="text-link" href={orgUrl} target="_blank" rel="noreferrer">
        {en.projects.view_all} <span aria-hidden="true">→</span>
      </a>
    </div>
  );
}

export default Projects;

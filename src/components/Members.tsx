import { useEffect, useState } from 'react';
import { motion, type Variants } from 'motion/react';
import { EASE, GITHUB_ORG, MEMBERS, type Member } from '../sections';
import { fetchGitHub, isAbort, readGitHubCache } from '../lib/github';

const CACHE_KEY = 'plainforge:members';

/** Configured members first, then public org members not already listed. */
function merge(extra: string[]): Member[] {
  const seen = new Set(MEMBERS.map((m) => m.login.toLowerCase()));
  const added = extra
    .filter((login) => !seen.has(login.toLowerCase()))
    .map((login) => ({ login }));
  return [...MEMBERS, ...added];
}

const list: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

function Members() {
  const [publicLogins, setPublicLogins] = useState<string[] | undefined>(() =>
    readGitHubCache<string[]>(CACHE_KEY),
  );

  useEffect(() => {
    if (publicLogins) return;
    const ctrl = new AbortController();
    fetchGitHub<{ login: string }[], string[]>(
      `/orgs/${GITHUB_ORG}/public_members?per_page=100`,
      CACHE_KEY,
      (raw) => raw.map((m) => m.login),
      ctrl.signal,
    )
      .then(setPublicLogins)
      .catch((err: unknown) => {
        // Configured members still show if GitHub can't be reached.
        if (!isAbort(err)) setPublicLogins([]);
      });
    return () => ctrl.abort();
  }, [publicLogins]);

  const members = merge(publicLogins ?? []);

  return (
    <motion.ul
      className="member-grid"
      variants={list}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.1 }}
    >
      {members.map((m) => (
        <motion.li key={m.login} variants={item}>
          <a
            className="member-card"
            href={`https://github.com/${m.login}`}
            target="_blank"
            rel="noreferrer"
          >
            <img
              className="member-avatar"
              src={`https://github.com/${m.login}.png?size=160`}
              alt=""
              width={56}
              height={56}
              loading="lazy"
            />
            <span className="member-text">
              <span className="member-name">{m.name ?? m.login}</span>
              {(m.role || m.name) && (
                <span className="member-sub">{m.role ?? `@${m.login}`}</span>
              )}
            </span>
          </a>
        </motion.li>
      ))}
    </motion.ul>
  );
}

export default Members;

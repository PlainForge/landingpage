import { AnimatePresence, motion, type Variants } from 'motion/react';
import en from '../lang/en-us.json';
import { EASE, SECTIONS, SECTION_IDS } from '../sections';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useScrollSpy } from '../hooks/useScrollSpy';
import Logo from './Logo';

const scrollToTop = (e: React.MouseEvent) => {
  e.preventDefault();
  window.scrollTo({ top: 0 });
};

/**
 * Top bar while on the hero (and always on small screens). On wide screens,
 * once the first section is reached, it turns into a table of contents on the right.
 */
function TopNav() {
  const wide = useMediaQuery('(min-width: 1024px)');
  const { reached, active, scrolled } = useScrollSpy(SECTION_IDS);
  const showToc = wide && reached;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.9, duration: 0.8 }}
    >
      <AnimatePresence initial={false}>
        {showToc ? (
          <TableOfContents key="toc" active={active} />
        ) : (
          <TopBar key="bar" active={active} solid={scrolled} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function TopBar({ active, solid }: { active: string | null; solid: boolean }) {
  return (
    <motion.header
      className={`topbar${solid ? ' is-solid' : ''}`}
      initial={{ y: '-100%', opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: '-100%', opacity: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <div className="topbar-inner">
        <a href="#" className="brand" aria-label={en.back_to_top} onClick={scrollToTop}>
          <Logo className="brand-logo" />
          <span className="brand-name">{en.title}</span>
        </a>
        <nav aria-label={en.nav_label}>
          <ul className="topbar-links">
            {SECTIONS.map((s) => {
              const isActive = active === s.id;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className={isActive ? 'is-active' : undefined}
                    aria-current={isActive ? 'location' : undefined}
                  >
                    {s.nav}
                    {isActive && (
                      <motion.span
                        layoutId="topbar-underline"
                        className="topbar-underline"
                        transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <AnvilButton />
      </div>
    </motion.header>
  );
}

function AnvilButton() {
  return (
    <a
      className="anvil-button"
      href={en.anvil.url}
      target="_blank"
      rel="noreferrer"
      title={en.anvil.title}
    >
      {en.anvil.label}
      <span aria-hidden="true">↗</span>
    </a>
  );
}

const tocList: Variants = {
  hidden: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
  shown: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const tocItem: Variants = {
  hidden: { opacity: 0, x: 24 },
  shown: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE } },
};

function TableOfContents({ active }: { active: string | null }) {
  return (
    <motion.nav
      className="toc"
      aria-label={en.toc_label}
      variants={tocList}
      initial="hidden"
      animate="shown"
      exit="hidden"
    >
      <motion.a
        href="#"
        className="toc-top"
        variants={tocItem}
        aria-label={en.back_to_top}
        title={en.back_to_top}
        onClick={scrollToTop}
      >
        <Logo className="toc-logo" />
      </motion.a>
      <motion.p className="toc-caption" variants={tocItem}>
        {en.toc_label}
      </motion.p>
      <ul className="toc-list">
        {SECTIONS.map((s, i) => {
          const isActive = active === s.id;
          return (
            <motion.li key={s.id} variants={tocItem}>
              <a
                href={`#${s.id}`}
                className={`toc-link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
              >
                <motion.span
                  className="toc-line"
                  initial={false}
                  animate={{ width: isActive ? 32 : 14 }}
                  transition={{ duration: 0.4, ease: EASE }}
                />
                <span className="toc-index">{String(i + 1).padStart(2, '0')}</span>
                <span className="toc-label">{s.title}</span>
              </a>
            </motion.li>
          );
        })}
      </ul>
      <motion.div className="toc-anvil" variants={tocItem}>
        <AnvilButton />
      </motion.div>
    </motion.nav>
  );
}

export default TopNav;

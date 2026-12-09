import { MotionConfig } from 'motion/react';
import en from './lang/en-us.json';
import './App.css';
import DotField from './components/DotField';
import TopNav from './components/TopNav';
import Hero from './components/Hero';
import Section from './components/Section';
import Projects from './components/Projects';
import Members from './components/Members';
import { SECTIONS } from './sections';

const [about, projects, members, socials] = SECTIONS;

function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" width="28" height="28" aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="28"
      height="28"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </svg>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <DotField />
      <TopNav />

      <main>
        <Hero />

        <div className="content">
          <Section id={about.id} index={1} title={about.title} lead={en.about.lead}>
            <p className="section-body">{en.about.body}</p>
            <p className="principles-title">{en.about.values_title}</p>
            <ul className="principles">
              {en.about.principles.map((p) => (
                <li key={p.title}>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id={projects.id} index={2} title={projects.title} lead={en.projects.lead}>
            <Projects />
          </Section>

          <Section id={members.id} index={3} title={members.title} lead={en.members.lead}>
            <Members />
          </Section>

          <Section id={socials.id} index={4}title={socials.title} lead={en.socials.lead}>
            <ul className="social-list">
              <li>
                <a
                  className="social-card"
                  href={en.socials.github_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <GitHubIcon />
                  <span className="social-text">
                    <span className="social-label">{en.socials.github_label}</span>
                    <span className="social-handle">{en.socials.github_handle}</span>
                  </span>
                  <span className="social-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
              <li>
                <a className="social-card" href={`mailto:${en.socials.email}`}>
                  <MailIcon />
                  <span className="social-text">
                    <span className="social-label">{en.socials.email_label}</span>
                    <span className="social-handle">{en.socials.email}</span>
                  </span>
                  <span className="social-arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            </ul>
          </Section>

          <footer className="footer">
            <span>
              © {new Date().getFullYear()} {en.title}
            </span>
            <span>{en.footer}</span>
          </footer>
        </div>
      </main>
    </MotionConfig>
  );
}

export default App;

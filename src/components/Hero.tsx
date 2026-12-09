import { motion, useScroll, useTransform } from 'motion/react';
import en from '../lang/en-us.json';
import { EASE } from '../sections';
import Logo from './Logo';

function Hero() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 700], [0, -140]);
  const opacity = useTransform(scrollY, [0, 520], [1, 0]);
  const scale = useTransform(scrollY, [0, 700], [1, 0.94]);
  const cueOpacity = useTransform(scrollY, [0, 160], [1, 0]);

  const letters = Array.from(en.title);

  return (
    <section className="hero" id="top">
      <motion.div className="hero-inner" style={{ y, opacity, scale }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8, filter: 'blur(14px)' }}
          animate={{
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            // Drop the filter once done so the logo isn't kept on its own GPU layer.
            transitionEnd: { filter: 'none' },
          }}
          transition={{ duration: 1.2, ease: EASE }}
        >
          <Logo className="hero-logo" label={`${en.title} logo`} />
        </motion.div>

        <h1 className="hero-title" aria-label={en.title}>
          {letters.map((ch, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={{ y: '110%' }}
              animate={{ y: 0 }}
              transition={{ delay: 0.3 + i * 0.045, duration: 0.9, ease: EASE }}
            >
              {ch}
            </motion.span>
          ))}
        </h1>

        <motion.p
          className="hero-tagline"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.9, ease: EASE }}
        >
          {en.tagline}
        </motion.p>
      </motion.div>

      <motion.div style={{ opacity: cueOpacity }}>
        <motion.a
          href="#about"
          className="scroll-cue"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
        >
          <span>{en.scroll_cue}</span>
          <span className="scroll-cue-track" aria-hidden="true">
            <span className="scroll-cue-dot" />
          </span>
        </motion.a>
      </motion.div>
    </section>
  );
}

export default Hero;

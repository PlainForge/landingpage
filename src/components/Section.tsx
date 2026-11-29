import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { EASE } from '../sections';

interface SectionProps {
  id: string;
  index: number;
  title: string;
  lead?: string;
  children?: ReactNode;
}

function Section({ id, index, title, lead, children }: SectionProps) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <p className="section-index">{String(index).padStart(2, '0')}</p>
        <h2 id={`${id}-title`} className="section-title">
          {title}
        </h2>
        {lead && <p className="section-lead">{lead}</p>}
        {children}
      </motion.div>
    </section>
  );
}

export default Section;

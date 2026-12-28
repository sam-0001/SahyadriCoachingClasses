import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';

export const VIEWPORT = { once: true, amount: 0.18 } as const;
export const EASE_OUT = [0.2, 0, 0, 1] as const;
export const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;

export function HeroStage({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <m.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.1, delayChildren: delay } },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function HeroItem({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <m.div
      variants={{
        hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 12, filter: 'blur(4px)' },
        visible: {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: { duration: 0.3, ease: EASE_OUT },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <m.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.32, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StaggerGroup({ children, className = '', step = 0.08 }: { children: ReactNode; className?: string; step?: number }) {
  return (
    <m.div
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: step } },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StaggerList({ children, className = '', step = 0.08, ordered = false }: { children: ReactNode; className?: string; step?: number; ordered?: boolean }) {
  const Tag = ordered ? m.ol : m.ul;
  return (
    <Tag
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: step } },
      }}
      className={className}
    >
      {children}
    </Tag>
  );
}

export function StaggerItem({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <m.div
      variants={{
        hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.3, ease: EASE_OUT },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StaggerLi({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <m.li
      variants={{
        hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.3, ease: EASE_OUT },
        },
      }}
      className={className}
    >
      {children}
    </m.li>
  );
}

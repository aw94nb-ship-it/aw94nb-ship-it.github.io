// The learning portfolios, in display order. `tagline` is the one-liner on cards; `thesis` is the full
// statement on the portfolio's own page. Essays and projects join a portfolio by listing its slug
// in their `portfolios` frontmatter, so these pages fill themselves.
export const PORTFOLIOS = [
  {
    slug: 'robotics',
    title: 'Robotics',
    tagline: 'Physical AI is at its inflection point.',
    thesis:
      'Physical AI is at its inflection point. Robot foundation models now carry skills across tasks and bodies, so the bottleneck has moved from algorithms to data and deployment: sensing, evaluation, and the gap between a demo and a robot that works on an ordinary Tuesday.',
  },
  {
    slug: 'affective-computing',
    title: 'Affective computing (Emotional AI)',
    tagline: 'How can machines understand emotion?',
    thesis:
      'How can machines understand emotion? Start by treating it as a measurement problem before a modelling one: which feeling, on what time scale, labelled by whom, and whether the words or the voice should decide.',
  },
  {
    slug: 'ai-agents',
    title: 'Agentic systems',
    tagline: 'An agent is only as good as its harness.',
    thesis:
      'An agent is only as good as its harness. The model supplies judgement; the harness decides what it can see, what it is allowed to change, and how fast it finds out it was wrong. That is where most of the real engineering lives.',
  },
  {
    slug: 'crypto',
    title: 'Crypto',
    tagline: 'The most transparent market there is, and the easiest to fool yourself in.',
    thesis:
      'Open ledgers make crypto the most transparent market there is. Every trade and incentive is visible, which makes it great to study and easy to fool yourself in.',
  },
] as const;

export type PortfolioSlug = (typeof PORTFOLIOS)[number]['slug'];
export const PORTFOLIO_SLUGS = PORTFOLIOS.map((p) => p.slug) as [PortfolioSlug, ...PortfolioSlug[]];

export function portfolioBySlug(slug: string) {
  return PORTFOLIOS.find((p) => p.slug === slug);
}

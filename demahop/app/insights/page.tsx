import type { Metadata } from 'next';
import { getAllArticles } from '../../src/db/queries.ts';
import { InsightsBrowser } from '../../components/InsightsBrowser';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Journal & Insights',
  description:
    'Architectural real estate essays, market perspectives, and buyer guides from DEMAHOP.',
  alternates: { canonical: '/insights' },
};

export default async function InsightsPage() {
  const articles = await getAllArticles();

  return <InsightsBrowser articles={articles} />;
}

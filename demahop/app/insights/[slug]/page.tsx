import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  AmbientArchitecturalOrbs,
  ArchitecturalImage,
  ClipImageFrame,
  MaskHeadline,
  ScrollCardReveal,
  SideTextReveal,
  StaggeredTextReveal,
} from '../../../components/MotionPrimitives';
import { getArticleBySlug } from '../../../src/db/queries.ts';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: 'Article Not Found' };

  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      images: [article.coverImage],
    },
    alternates: { canonical: `/insights/${article.slug}` },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  return (
    <article className="relative overflow-hidden pt-28 pb-24 bg-[#F7F6F3] min-h-screen">
      <AmbientArchitecturalOrbs variant="champagne" />
      <div className="relative z-10 max-w-[960px] mx-auto px-5 sm:px-8">
        <div className="pb-6 border-b border-black/10">
          <Link
            href="/insights"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#585A5E] hover:text-[#141516]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Journal</span>
          </Link>
        </div>

        <header className="py-10 space-y-5">
          <SideTextReveal immediate direction="left">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#585A5E]">
              <span className="text-[#A84A24] font-medium">{article.category}</span>
              <span aria-hidden="true">·</span>
              <span>{article.readTimeMinutes} min read</span>
              <span aria-hidden="true">·</span>
              <span>{article.publishedAt}</span>
            </div>
          </SideTextReveal>
          <MaskHeadline immediate direction="left">
            <h1 className="font-display text-3xl sm:text-5xl leading-[1.08] text-[#141516]">
              {article.title}
            </h1>
          </MaskHeadline>
          <StaggeredTextReveal immediate direction="right" delay={0.1}>
            <p className="text-lg text-[#585A5E] leading-relaxed">
              {article.excerpt}
            </p>
          </StaggeredTextReveal>
          <div className="text-xs text-[#585A5E] pt-1">
            By <span className="font-medium text-[#141516]">{article.authorName}</span>{' '}
            · {article.authorRole}
          </div>
        </header>

        <ClipImageFrame direction="center" className="aspect-[16/9] w-full bg-[#ECEAE4] mb-12">
          <ArchitecturalImage
            src={article.coverImage}
            alt={article.title}
            priority
            sizes="(max-width: 960px) 100vw, 960px"
          />
        </ClipImageFrame>

        <StaggeredTextReveal className="bg-white border border-black/10 rounded-[50px] p-7 sm:p-12 space-y-6 text-base sm:text-[1.0625rem] leading-[1.8] text-[#2B2D30] whitespace-pre-line">
          {article.content}
        </StaggeredTextReveal>

        {article.related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-black/10">
            <MaskHeadline direction="left" className="mb-6">
              <h2 className="font-display text-2xl text-[#141516]">
                Continue Reading
              </h2>
            </MaskHeadline>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {article.related.map((rel, idx) => (
                <ScrollCardReveal key={rel.id} direction={idx % 2 === 0 ? 'left' : 'right'} delay={idx * 0.08}>
                  <Link
                    href={`/insights/${rel.slug}`}
                    className="block bg-white border border-black/10 rounded-[50px] p-7 hover:border-black/25 transition-colors space-y-2"
                  >
                    <p className="text-xs text-[#A84A24]">
                      {rel.category} · {rel.publishedAt}
                    </p>
                    <h3 className="font-display text-xl text-[#141516]">
                      {rel.title}
                    </h3>
                  </Link>
                </ScrollCardReveal>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}

'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import {
  AmbientArchitecturalOrbs,
  ArchitecturalImage,
  MaskHeadline,
  MotionActionButton,
  ScrollCardReveal,
  ScrollZoomImageFrame,
  SideTextReveal,
  StaggeredTextReveal,
  SubtleRainAtmosphere,
} from './MotionPrimitives';

export interface ArticleSummary {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  coverImage: string;
  authorName: string;
  readTimeMinutes: number;
  publishedAt: string;
}

export function InsightsBrowser({ articles }: { articles: ArticleSummary[] }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(articles.map((a) => a.category)));
    return ['All', ...unique];
  }, [articles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((art) => {
      if (category !== 'All' && art.category !== category) return false;
      if (q) {
        return (
          art.title.toLowerCase().includes(q) ||
          art.excerpt.toLowerCase().includes(q) ||
          art.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [articles, category, search]);

  return (
    <div className="relative overflow-hidden pt-28 pb-24 bg-[#F7F6F3] min-h-screen">
      <AmbientArchitecturalOrbs variant="champagne" />
      <SubtleRainAtmosphere tone="warm" />
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
        <div className="pb-12 border-b border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <SideTextReveal immediate direction="left">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A84A24]">
                Editorial &amp; Research
              </p>
            </SideTextReveal>
            <MaskHeadline immediate direction="left">
              <h1 className="font-display text-[2rem] sm:text-5xl lg:text-6xl text-[#141516]">
                Journal &amp; Insights
              </h1>
            </MaskHeadline>
          </div>
          <StaggeredTextReveal immediate direction="right" delay={0.12} className="lg:col-span-5">
            <p className="text-base text-[#585A5E] leading-relaxed">
              Perspectives on contemporary residential architecture, material
              longevity, and thoughtful real estate acquisition.
            </p>
          </StaggeredTextReveal>
        </div>

        <div className="py-7 border-b border-black/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <MotionActionButton
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-[50px] text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-[#141516] text-white border-[#141516]'
                    : 'bg-white text-[#585A5E] border-black/15 hover:text-[#141516]'
                }`}
              >
                {cat}
              </MotionActionButton>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[#585A5E] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="insights-search" className="sr-only">
              Search journal articles
            </label>
            <input
              id="insights-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search essays & guides..."
              className="w-full bg-white border border-black/15 rounded-[50px] pl-9 pr-4 py-2 text-sm text-[#141516] focus:outline-none focus:border-[#141516] transition-colors"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <p className="font-display text-2xl text-[#141516]">
              No matching articles found
            </p>
            <MotionActionButton
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
              className="px-6 py-2.5 rounded-[50px] bg-[#141516] text-white text-xs uppercase tracking-[0.1em]"
            >
              Reset Filter
            </MotionActionButton>
          </div>
        ) : (
          <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((article, idx) => {
              const cardDir = idx % 3 === 0 ? 'left' : idx % 3 === 2 ? 'right' : 'up';
              return (
              <ScrollCardReveal
                key={article.id}
                direction={cardDir}
                delay={Math.min((idx % 3) * 0.08, 0.24)}
                className="flex"
              >
                <Link
                  href={`/insights/${article.slug}`}
                  className="group bg-white border border-black/10 hover:border-[#A84A24]/40 rounded-[50px] p-4 hover:shadow-[0_18px_40px_rgba(20,21,22,0.08)] transition-all duration-300 flex flex-col justify-between w-full"
                >
                  <div>
                    <ScrollZoomImageFrame direction={cardDir} className="aspect-[16/10] bg-[#ECEAE4]">
                      <ArchitecturalImage
                        src={article.coverImage}
                        alt={article.title}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                      />
                    </ScrollZoomImageFrame>
                    <div className="p-4 pt-5 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-[#585A5E]">
                        <span className="px-3 py-1 rounded-[50px] bg-[#F7F6F3] text-[#A84A24] font-medium">
                          {article.category}
                        </span>
                        <span>{article.readTimeMinutes} min read</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.publishedAt}</span>
                      </div>
                      <h2 className="font-display text-2xl text-[#141516] group-hover:text-[#A84A24] transition-colors">
                        {article.title}
                      </h2>
                      <p className="text-sm text-[#585A5E] leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 py-4 border-t border-black/10 flex items-center justify-between text-xs text-[#585A5E]">
                    <span>{article.authorName}</span>
                    <span className="w-8 h-8 rounded-[50px] bg-[#F7F6F3] group-hover:bg-[#141516] group-hover:text-white inline-flex items-center justify-center transition-colors">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </ScrollCardReveal>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

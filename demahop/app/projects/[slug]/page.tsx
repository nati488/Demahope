import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import {
  AmbientArchitecturalOrbs,
  ArchitecturalImage,
  ArchitecturalPatternLayer,
  ClipImageFrame,
  MaskHeadline,
  MotionActionLink,
  ScrollCardReveal,
  ScrollZoomImageFrame,
  SideTextReveal,
  StaggeredTextReveal,
} from '../../../components/MotionPrimitives';
import { getProjectBySlug } from '../../../src/db/queries.ts';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: 'Project Not Found' };

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      images: [project.heroImage],
    },
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const detailEntries = Object.entries(project.details ?? {});

  return (
    <div className="relative overflow-hidden pt-28 pb-24 bg-[#F7F6F3] min-h-screen">
      <ArchitecturalPatternLayer variant="grid" className="opacity-[0.03]" />
      <AmbientArchitecturalOrbs variant="stone" />
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
        <div className="pb-6 border-b border-black/10 flex items-center justify-between">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#585A5E] hover:text-[#141516]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All Developments</span>
          </Link>
          <span className="text-xs text-[#585A5E]">
            {project.category} · {project.completionStatus}
          </span>
        </div>

        <div className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-3">
            <MaskHeadline immediate direction="left">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#141516]">
                {project.title}
              </h1>
            </MaskHeadline>
            <SideTextReveal immediate direction="left" delay={0.08}>
              <p className="text-base text-[#585A5E]">{project.location}</p>
            </SideTextReveal>
          </div>
          <SideTextReveal immediate direction="right" delay={0.12} className="lg:col-span-4 lg:text-right">
            <MotionActionLink
              href={`/contact?type=Property%20Inquiry&property=${encodeURIComponent(
                project.title
              )}`}
              className="inline-flex items-center gap-2 bg-[#141516] hover:bg-[#A84A24] text-white px-7 py-3.5 rounded-[50px] text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
            >
              <span>Request Project Dossier</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </MotionActionLink>
          </SideTextReveal>
        </div>

        <ClipImageFrame direction="left" className="aspect-[16/9] w-full bg-[#ECEAE4]">
          <ArchitecturalImage
            src={project.heroImage}
            alt={project.title}
            priority
            sizes="100vw"
          />
        </ClipImageFrame>

        <div className="py-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <StaggeredTextReveal direction="left" className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl text-[#141516]">
              Development Overview
            </h2>
            <p className="text-base text-[#36383B] leading-relaxed whitespace-pre-line">
              {project.description}
            </p>
          </StaggeredTextReveal>

          <StaggeredTextReveal direction="right" delay={0.1} className="lg:col-span-5 bg-white border border-black/10 rounded-[40px] p-7 space-y-4">
            <h2 className="font-display text-2xl text-[#141516]">
              Specifications
            </h2>
            <dl className="divide-y divide-black/10 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#585A5E]">Architect / Partner</dt>
                <dd className="font-medium text-[#141516] text-right">
                  {project.architect}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#585A5E]">Total Residences</dt>
                <dd className="font-mono-tabular font-medium text-[#141516]">
                  {project.totalUnits}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#585A5E]">Target Completion</dt>
                <dd className="font-mono-tabular font-medium text-[#141516]">
                  {project.completionYear}
                </dd>
              </div>
              {detailEntries.map(([key, val]) => (
                <div key={key} className="py-3 flex justify-between gap-4">
                  <dt className="text-[#585A5E]">{key}</dt>
                  <dd className="font-medium text-[#141516] text-right">{val}</dd>
                </div>
              ))}
            </dl>
          </StaggeredTextReveal>
        </div>

        {project.related.length > 0 && (
          <section className="pt-14 border-t border-black/10">
            <MaskHeadline direction="left" className="mb-8">
              <h2 className="font-display text-3xl text-[#141516]">
                Related Developments
              </h2>
            </MaskHeadline>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {project.related.map((rel, idx) => {
                const dir = idx % 2 === 0 ? 'left' : 'right';
                return (
                <ScrollCardReveal key={rel.id} direction={dir} delay={idx * 0.08}>
                  <Link
                    href={`/projects/${rel.slug}`}
                    className="group bg-white border border-black/10 rounded-[50px] p-4 block"
                  >
                    <ScrollZoomImageFrame direction={dir} className="aspect-[16/9] bg-[#ECEAE4]">
                      <ArchitecturalImage
                        src={rel.heroImage}
                        alt={rel.title}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </ScrollZoomImageFrame>
                    <div className="p-4 pt-5 space-y-2">
                      <p className="text-xs text-[#585A5E]">
                        {rel.location} · {rel.completionStatus}
                      </p>
                      <h3 className="font-display text-2xl text-[#141516] group-hover:text-[#A84A24] transition-colors">
                        {rel.title}
                      </h3>
                    </div>
                  </Link>
                </ScrollCardReveal>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

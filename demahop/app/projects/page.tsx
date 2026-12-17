import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import {
  AmbientArchitecturalOrbs,
  ArchitecturalImage,
  ArchitecturalPatternLayer,
  ArchitecturalRule,
  ClipImageFrame,
  MaskHeadline,
  ScrollCardReveal,
  ScrollTextDrift,
  SideTextReveal,
  StaggeredTextReveal,
} from '../../components/MotionPrimitives';
import { getAllProjects } from '../../src/db/queries.ts';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Developments & Projects',
  description:
    'Explore completed, in-development, and upcoming residential developments represented by DEMAHOP.',
  alternates: { canonical: '/projects' },
};

export default async function ProjectsPage() {
  const projects = await getAllProjects();

  return (
    <div className="relative overflow-hidden pt-28 pb-24 bg-[#F7F6F3] min-h-screen">
      <ArchitecturalPatternLayer variant="dots" className="opacity-[0.15]" />
      <AmbientArchitecturalOrbs variant="champagne" />
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
        <div className="pb-14 border-b border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <SideTextReveal immediate direction="left">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A84A24]">
                Development Portfolio
              </p>
            </SideTextReveal>
            <MaskHeadline immediate direction="left" delay={0.05}>
              <h1 className="font-display text-[2rem] sm:text-5xl lg:text-6xl text-[#141516]">
                Projects &amp; Developments
              </h1>
            </MaskHeadline>
          </div>
          <StaggeredTextReveal immediate direction="right" delay={0.12} className="lg:col-span-5">
            <p className="text-base text-[#585A5E] leading-relaxed">
              Low-density residential enclaves and boutique architectural buildings
              designed around permanence, landscape integration, and natural light.
            </p>
          </StaggeredTextReveal>
        </div>

        <div className="py-12 space-y-14">
          {projects.map((project, idx) => {
            const isFlipped = idx % 2 === 1;
            const imageDir = isFlipped ? 'right' : 'left';
            const textDir = isFlipped ? 'left' : 'right';

            return (
              <ScrollCardReveal
                key={project.id}
                direction={imageDir}
                delay={0.05}
              >
                <Link
                  href={`/projects/${project.slug}`}
                  prefetch={true}
                  className="group grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-black/10 hover:border-[#A84A24]/40 rounded-[50px] p-4 sm:p-5 transition-all duration-300 hover:shadow-[0_18px_40px_rgba(20,21,22,0.08)]"
                >
                  <div
                    className={`lg:col-span-7 ${isFlipped ? 'lg:order-2' : ''}`}
                  >
                    <ClipImageFrame
                      direction={imageDir}
                      className="aspect-[16/10] w-full bg-[#ECEAE4]"
                    >
                      <ArchitecturalImage
                        src={project.heroImage}
                        alt={project.title}
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </ClipImageFrame>
                  </div>

                  <ScrollTextDrift
                    distance={10}
                    className={`lg:col-span-5 p-4 sm:p-8 space-y-5 ${
                      isFlipped ? 'lg:order-1' : ''
                    }`}
                  >
                    <SideTextReveal direction={textDir}>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#585A5E]">
                        <span className="px-3.5 py-1 rounded-[50px] bg-[#F7F6F3] text-[#A84A24] font-semibold">
                          {project.completionStatus}
                        </span>
                        <span>{project.category}</span>
                      </div>
                    </SideTextReveal>

                    <MaskHeadline direction={textDir} delay={0.06}>
                      <h2 className="font-display text-3xl sm:text-4xl text-[#141516] group-hover:text-[#A84A24] transition-colors">
                        {project.title}
                      </h2>
                    </MaskHeadline>

                    <StaggeredTextReveal direction={textDir} delay={0.12}>
                      <p className="text-sm text-[#585A5E] leading-relaxed">
                        {project.summary}
                      </p>
                    </StaggeredTextReveal>

                    <ArchitecturalRule />

                    <StaggeredTextReveal direction={textDir} delay={0.16}>
                      <div className="grid grid-cols-3 gap-4 text-xs">
                        <div>
                          <p className="text-[#76787D]">Location</p>
                          <p className="font-medium text-[#141516] mt-0.5">
                            {project.location.split('·')[0].trim()}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#76787D]">Residences</p>
                          <p className="font-mono-tabular font-medium text-[#141516] mt-0.5">
                            {project.totalUnits} Units
                          </p>
                        </div>
                        <div>
                          <p className="text-[#76787D]">Delivery</p>
                          <p className="font-mono-tabular font-medium text-[#141516] mt-0.5">
                            {project.completionYear}
                          </p>
                        </div>
                      </div>
                    </StaggeredTextReveal>

                    <div className="pt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-[50px] bg-[#F7F6F3] group-hover:bg-[#141516] group-hover:text-white text-xs font-semibold uppercase tracking-[0.1em] text-[#141516] transition-colors">
                      <span>Inspect Development Dossier</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </ScrollTextDrift>
                </Link>
              </ScrollCardReveal>
            );
          })}
        </div>
      </div>
    </div>
  );
}

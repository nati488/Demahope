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
  MotionActionLink,
  ScrollCardReveal,
  ScrollTextDrift,
  ScrollTimelineRail,
  SideTextReveal,
  StaggeredTextReveal,
} from '../../components/MotionPrimitives';
import { getAllTeamMembers } from '../../src/db/queries.ts';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'About DEMAHOP',
  description:
    'Learn about DEMAHOP’s architectural philosophy, acquisition approach, and leadership practice.',
  alternates: { canonical: '/about' },
};

const CORE_VALUES = [
  {
    num: '01',
    title: 'Architectural Integrity',
    text: 'We prioritize structural clarity, natural light calibration, and enduring material assemblies over short-lived surface trends.',
  },
  {
    num: '02',
    title: 'Unvarnished Counsel',
    text: 'Every acquisition or disposition is grounded in rigorous site, zoning, and long-term capital preservation analysis.',
  },
  {
    num: '03',
    title: 'Discreet Stewardship',
    text: 'Client privacy and calm execution govern every negotiation, private viewing, and off-market placement.',
  },
];

export default async function AboutPage() {
  const team = await getAllTeamMembers();

  return (
    <div className="relative overflow-hidden pt-28 pb-24 bg-[#F7F6F3]">
      <ArchitecturalPatternLayer variant="grid" />
      <AmbientArchitecturalOrbs variant="stone" />
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
        {/* Intro */}
        <section className="pb-16 border-b border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-7 space-y-4">
            <SideTextReveal immediate direction="left">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A84A24]">
                About the Practice
              </p>
            </SideTextReveal>
            <MaskHeadline immediate direction="left" delay={0.05}>
              <h1 className="font-display text-[2rem] sm:text-5xl lg:text-6xl leading-[1.06] text-[#141516]">
                Curating Architecture with Quiet Precision
              </h1>
            </MaskHeadline>
          </div>
          <StaggeredTextReveal immediate direction="right" delay={0.12} className="lg:col-span-5">
            <p className="text-base text-[#585A5E] leading-relaxed">
              DEMAHOP is an architectural real estate advisory and residential
              curation practice. Note: Specific company founding milestones,
              regional office addresses, and executive biographies below serve as
              editable placeholders ready for official brand details.
            </p>
          </StaggeredTextReveal>
        </section>

        {/* Story Split */}
        <section className="py-20 border-b border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <ClipImageFrame direction="left" className="aspect-[16/10] w-full bg-[#ECEAE4]">
              <ArchitecturalImage
                src="/images/villa_courtyard_exterior_1795982612093.jpg"
                alt="Minimalist white villa with blackened steel glass walls at twilight"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
            </ClipImageFrame>
          </div>
          <ScrollTextDrift distance={14} className="lg:col-span-5 space-y-6">
            <SideTextReveal direction="right">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#A84A24]">
                Mission &amp; Vision
              </p>
            </SideTextReveal>
            <MaskHeadline direction="right" delay={0.05}>
              <h2 className="font-display text-3xl sm:text-4xl text-[#141516]">
                Connecting discerning buyers with spaces built to endure.
              </h2>
            </MaskHeadline>
            <StaggeredTextReveal direction="right" delay={0.1}>
              <p className="text-sm sm:text-base text-[#585A5E] leading-relaxed">
                Most real estate portals treat architecture as commodity inventory.
                DEMAHOP was conceived to elevate how contemporary homes and boutique
                developments are evaluated, presented, and placed—honoring the
                architects, craftspeople, and landscapes behind every address.
              </p>
            </StaggeredTextReveal>
            <StaggeredTextReveal direction="right" delay={0.16}>
              <p className="text-sm sm:text-base text-[#585A5E] leading-relaxed">
                Our vision is a calmer, more transparent standard for high-value
                residential transactions—backed by architectural literacy rather than
                volume brokerage tactics.
              </p>
            </StaggeredTextReveal>
          </ScrollTextDrift>
        </section>

        {/* Core Values */}
        <section className="py-20 border-b border-black/10 space-y-12">
          <div className="max-w-xl space-y-3">
            <SideTextReveal direction="left">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#A84A24]">
                Guiding Principles
              </p>
            </SideTextReveal>
            <MaskHeadline direction="left" delay={0.05}>
              <h2 className="font-display text-3xl sm:text-4xl text-[#141516]">
                Practice Values
              </h2>
            </MaskHeadline>
          </div>
          <ArchitecturalRule />
          <div className="flex gap-6">
            <ScrollTimelineRail className="hidden sm:block shrink-0 my-2" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 flex-1">
              {CORE_VALUES.map((val, idx) => (
                <ScrollCardReveal
                  key={val.num}
                  direction={idx === 0 ? 'left' : idx === 2 ? 'right' : 'up'}
                  delay={idx * 0.08}
                  className="space-y-3 bg-white border border-black/10 rounded-[40px] p-7"
                >
                  <span className="inline-flex px-3.5 py-1 rounded-[50px] bg-[#F7F6F3] font-mono-tabular text-xs font-semibold text-[#A84A24]">
                    {val.num}
                  </span>
                  <h3 className="font-display text-2xl text-[#141516]">{val.title}</h3>
                  <p className="text-sm text-[#585A5E] leading-relaxed">{val.text}</p>
                </ScrollCardReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Leadership Preview */}
        <section className="py-20 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <SideTextReveal direction="left">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#A84A24]">
                  Advisory Team
                </p>
              </SideTextReveal>
              <MaskHeadline direction="left" delay={0.05}>
                <h2 className="font-display text-3xl sm:text-4xl text-[#141516]">
                  Leadership &amp; Specialists
                </h2>
              </MaskHeadline>
            </div>
            <Link
              href="/team"
              prefetch={true}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#141516] hover:text-[#A84A24]"
            >
              <span>Full Team Directory</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.slice(0, 3).map((member, idx) => (
              <ScrollCardReveal
                key={member.id}
                direction={idx === 0 ? 'left' : idx === 2 ? 'right' : 'up'}
                delay={idx * 0.08}
                className="bg-white border border-black/10 rounded-[50px] p-8 space-y-4"
              >
                <div className="text-xs text-[#A84A24] font-medium">
                  {member.department}
                </div>
                <h3 className="font-display text-2xl text-[#141516]">
                  {member.name}
                </h3>
                <p className="text-xs text-[#585A5E]">{member.role}</p>
                <p className="text-sm text-[#585A5E] leading-relaxed">
                  {member.bio}
                </p>
              </ScrollCardReveal>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-[#141516] text-white rounded-[50px] p-10 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <StaggeredTextReveal direction="left" className="space-y-2 max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl">
              Speak with a DEMAHOP Advisor
            </h2>
            <p className="text-sm text-[#B4B6BA]">
              Discuss private representation, off-market acquisitions, or upcoming
              development partnerships.
            </p>
          </StaggeredTextReveal>
          <MotionActionLink
            href="/contact"
            className="inline-flex items-center gap-2 bg-[#A84A24] hover:bg-[#8C3B1A] text-white px-7 py-4 rounded-[50px] text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Initiate Conversation</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </MotionActionLink>
        </section>
      </div>
    </div>
  );
}

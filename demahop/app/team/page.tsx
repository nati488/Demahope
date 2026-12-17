import type { Metadata } from 'next';
import { ArrowUpRight, Mail } from 'lucide-react';
import {
  AmbientArchitecturalOrbs,
  ArchitecturalImage,
  ArchitecturalPatternLayer,
  MaskHeadline,
  MotionActionLink,
  ScrollCardReveal,
  ScrollZoomImageFrame,
  SideTextReveal,
  StaggeredTextReveal,
} from '../../components/MotionPrimitives';
import { getAllTeamMembers } from '../../src/db/queries.ts';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Leadership & Team',
  description:
    'Meet the architectural advisors, development strategists, and brokerage specialists at DEMAHOP.',
  alternates: { canonical: '/team' },
};

export default async function TeamPage() {
  const members = await getAllTeamMembers();

  return (
    <div className="relative overflow-hidden pt-28 pb-24 bg-[#F7F6F3] min-h-screen">
      <ArchitecturalPatternLayer variant="elevation" />
      <AmbientArchitecturalOrbs variant="stone" />
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
        <div className="pb-14 border-b border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <SideTextReveal immediate direction="left">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A84A24]">
                Advisory Practice
              </p>
            </SideTextReveal>
            <MaskHeadline immediate direction="left" delay={0.05}>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#141516]">
                Our Team
              </h1>
            </MaskHeadline>
          </div>
          <StaggeredTextReveal immediate direction="right" delay={0.12} className="lg:col-span-5">
            <p className="text-base text-[#585A5E] leading-relaxed">
              Senior specialists across private brokerage, residential development,
              and architectural investment. Note: Placeholder profiles below can be
              replaced directly inside the Admin Dashboard.
            </p>
          </StaggeredTextReveal>
        </div>

        <div className="py-14 grid grid-cols-1 md:grid-cols-3 gap-8">
          {members.map((member, idx) => {
            const initials = member.name
              .replace(/\(.*\)/, '')
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() ?? '')
              .join('');

            const dir = idx % 3 === 0 ? 'left' : idx % 3 === 2 ? 'right' : 'up';

            return (
              <ScrollCardReveal
                key={member.id}
                direction={dir}
                delay={(idx % 3) * 0.08}
                className="bg-white border border-black/10 hover:border-[#A84A24]/40 rounded-[50px] p-4 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_18px_40px_rgba(20,21,22,0.08)]"
              >
                <div>
                  <ScrollZoomImageFrame direction={dir} className="aspect-square w-full bg-[#ECEAE4]">
                    {member.portraitUrl ? (
                      <ArchitecturalImage
                        src={member.portraitUrl}
                        alt={member.name}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full rounded-[50px] flex flex-col items-center justify-center bg-gradient-to-br from-[#ECEAE4] to-[#DCD8CE] text-[#141516]">
                        <span className="font-display text-5xl tracking-[0.12em]">
                          {initials}
                        </span>
                        <span className="mt-2 text-xs text-[#585A5E]">
                          {member.department}
                        </span>
                      </div>
                    )}
                  </ScrollZoomImageFrame>

                  <div className="p-4 pt-5 space-y-3">
                    <p className="inline-flex px-3 py-1 rounded-[50px] bg-[#F7F6F3] text-xs font-medium text-[#A84A24]">
                      {member.department}
                    </p>
                    <h2 className="font-display text-2xl text-[#141516]">
                      {member.name}
                    </h2>
                    <p className="text-xs text-[#585A5E] font-medium">
                      {member.role}
                    </p>
                    <p className="text-sm text-[#585A5E] leading-relaxed pt-1">
                      {member.bio}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-4 border-t border-black/10 flex items-center justify-between text-xs">
                  {member.email ? (
                    <a
                      href={`mailto:${member.email}`}
                      className="inline-flex items-center gap-1.5 text-[#141516] hover:text-[#A84A24] transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{member.email}</span>
                    </a>
                  ) : (
                    <span className="text-[#76787D]">Advisory Desk</span>
                  )}

                  <MotionActionLink
                    href="/contact"
                    className="inline-flex items-center gap-1 px-4 py-2 bg-[#F7F6F3] hover:bg-[#141516] hover:text-white font-semibold uppercase tracking-[0.08em] text-[#141516] transition-colors"
                  >
                    <span>Consult</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </MotionActionLink>
                </div>
              </ScrollCardReveal>
            );
          })}
        </div>
      </div>
    </div>
  );
}

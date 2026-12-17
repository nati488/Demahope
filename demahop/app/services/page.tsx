import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import {
  AmbientArchitecturalOrbs,
  ArchitecturalImage,
  ArchitecturalMarquee,
  ArchitecturalPatternLayer,
  ClipImageFrame,
  MaskHeadline,
  MotionActionLink,
  ScrollTextDrift,
  ScrollTimelineRail,
  SideTextReveal,
  StaggeredTextReveal,
  SubtleRainAtmosphere,
} from '../../components/MotionPrimitives';

export const metadata: Metadata = {
  title: 'Real Estate Services',
  description:
    'Private property sales, buyer acquisition, architectural marketing, development consulting, and investment advisory by DEMAHOP.',
  alternates: { canonical: '/services' },
};

const SERVICES = [
  {
    index: '01',
    title: 'Private Property Sales',
    image: '/images/hero_cantilever_residence_1795982612211.jpg',
    summary:
      'Tailored disposition strategies for architecturally significant residences, balancing discrete private placement with bespoke editorial presentation.',
    deliverables: [
      'Architectural photography and dossier production',
      'Qualified buyer vetting and private accompanied tours',
      'Valuation benchmarking against comparable architectural stock',
    ],
    inquiryType: 'Property Inquiry',
  },
  {
    index: '02',
    title: 'Buyer Representation & Acquisition',
    image: '/images/penthouse_living_interior_1795982612860.jpg',
    summary:
      'Dedicated search and technical due diligence for private buyers seeking off-market residences, penthouses, or land parcels.',
    deliverables: [
      'Off-market architectural sourcing across key residential enclaves',
      'Independent spatial, daylight, and material inspection',
      'Confidential negotiation through closing',
    ],
    inquiryType: 'Advisory & Acquisition',
  },
  {
    index: '03',
    title: 'Development Advisory & Positioning',
    image: '/images/architectural_development_aerial_1795982612727.jpg',
    summary:
      'Partnering with residential developers and architectural studios from early massing and floorplate programming through final sell-out.',
    deliverables: [
      'Floorplate mix and finish specification guidance',
      'Brand identity, digital showcase, and launch pacing',
      'Private pre-release buyer registration campaigns',
    ],
    inquiryType: 'General Business',
  },
  {
    index: '04',
    title: 'Investment & Portfolio Stewardship',
    image: '/images/pavilion_glass_estate_1795982612229.jpg',
    summary:
      'Long-term residential asset advisory focused on structural durability, tenant curation for architectural leases, and capital preservation.',
    deliverables: [
      'Single-asset and multi-residence portfolio reviews',
      'Turnkey architectural leasing representation',
      'Capital improvement and architectural conservation guidance',
    ],
    inquiryType: 'Advisory & Acquisition',
  },
];

export default function ServicesPage() {
  return (
    <div className="relative overflow-hidden pt-28 pb-24 bg-[#F7F6F3]">
      <ArchitecturalPatternLayer variant="elevation" />
      <AmbientArchitecturalOrbs variant="warm" />
      <SubtleRainAtmosphere tone="bronze" />
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
        <div className="pb-14 border-b border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <SideTextReveal immediate direction="left">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A84A24]">
                Advisory Capabilities
              </p>
            </SideTextReveal>
            <MaskHeadline immediate direction="left" delay={0.05}>
              <h1 className="font-display text-[2rem] sm:text-5xl lg:text-6xl text-[#141516]">
                Real Estate Services
              </h1>
            </MaskHeadline>
          </div>
          <StaggeredTextReveal immediate direction="right" delay={0.12} className="lg:col-span-5">
            <p className="text-base text-[#585A5E] leading-relaxed">
              Modular real estate advisory structured around private residential
              sales, buyer representation, and boutique architectural developments.
            </p>
          </StaggeredTextReveal>
        </div>

        <ArchitecturalMarquee
          items={[
            'Private Sales',
            'Buyer Representation',
            'Development Positioning',
            'Portfolio Stewardship',
          ]}
          className="mt-8 rounded-[50px]"
        />

        <div className="divide-y divide-black/10">
          {SERVICES.map((service, idx) => {
            const isFlipped = idx % 2 === 1;
            const imageDir = isFlipped ? 'right' : 'left';
            const textDir = isFlipped ? 'left' : 'right';

            return (
              <section
                key={service.index}
                className="py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
              >
                <div
                  className={`lg:col-span-6 ${
                    isFlipped ? 'lg:order-2' : ''
                  }`}
                >
                  <ClipImageFrame
                    direction={imageDir}
                    className="aspect-[16/10] w-full bg-[#ECEAE4]"
                  >
                    <ArchitecturalImage
                      src={service.image}
                      alt={service.title}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </ClipImageFrame>
                </div>

                <ScrollTextDrift
                  distance={14}
                  className={`lg:col-span-6 flex gap-6 ${
                    isFlipped ? 'lg:order-1' : ''
                  }`}
                >
                  <ScrollTimelineRail className="hidden sm:block shrink-0 my-2" />
                  <div className="space-y-5">
                    <SideTextReveal immediate={idx === 0} direction={textDir}>
                      <span className="inline-flex items-center px-3.5 py-1 rounded-[50px] bg-white border border-black/10 font-mono-tabular text-xs font-semibold text-[#A84A24]">
                        {service.index}
                      </span>
                    </SideTextReveal>
                    <MaskHeadline immediate={idx === 0} direction={textDir} delay={0.05}>
                      <h2 className="font-display text-3xl sm:text-4xl text-[#141516]">
                        {service.title}
                      </h2>
                    </MaskHeadline>
                    <StaggeredTextReveal immediate={idx === 0} direction={textDir} delay={0.1}>
                      <p className="text-base text-[#585A5E] leading-relaxed">
                        {service.summary}
                      </p>
                    </StaggeredTextReveal>
                    <StaggeredTextReveal immediate={idx === 0} direction={textDir} delay={0.16}>
                      <ul className="space-y-2.5 pt-2">
                        {service.deliverables.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm text-[#36383B]"
                          >
                            <Check
                              className="w-4 h-4 text-[#A84A24] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </StaggeredTextReveal>
                    <div className="pt-3">
                      <MotionActionLink
                        href={`/contact?type=${encodeURIComponent(service.inquiryType)}`}
                        className="inline-flex items-center gap-2 bg-[#141516] hover:bg-[#A84A24] text-white px-6 py-3.5 rounded-[50px] text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
                      >
                        <span>Inquire About {service.title.split(' ')[0]}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </MotionActionLink>
                    </div>
                  </div>
                </ScrollTextDrift>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

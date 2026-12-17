import { ArrowUpRight } from 'lucide-react';
import {
  MaskHeadline,
  MotionActionLink,
  MotionButtonGroup,
  StaggeredTextReveal,
} from '../components/MotionPrimitives';

export default function NotFound() {
  return (
    <div className="pt-36 pb-28 min-h-[75vh] bg-[#F7F6F3] flex items-center justify-center px-5">
      <div className="max-w-lg text-center space-y-5">
        <StaggeredTextReveal immediate>
          <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-[#A84A24]">
            404 · Page Not Found
          </p>
        </StaggeredTextReveal>
        <MaskHeadline immediate>
          <h1 className="font-display text-4xl sm:text-5xl text-[#141516]">
            This residence or page could not be located.
          </h1>
        </MaskHeadline>
        <StaggeredTextReveal immediate delay={0.1}>
          <p className="text-sm text-[#585A5E]">
            Explore our curated architectural portfolio or return to the DEMAHOP
            homepage.
          </p>
        </StaggeredTextReveal>
        <MotionButtonGroup immediate delay={0.18} className="pt-2 flex justify-center gap-4">
          <MotionActionLink
            href="/properties"
            className="inline-flex items-center gap-2 bg-[#141516] text-white px-6 py-3.5 rounded-[50px] text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#A84A24] transition-colors"
          >
            <span>Browse Properties</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </MotionActionLink>
          <MotionActionLink
            href="/"
            className="inline-flex items-center gap-2 border border-black/20 px-6 py-3.5 rounded-[50px] text-xs font-semibold uppercase tracking-[0.1em] text-[#141516] hover:border-[#141516] transition-colors"
          >
            <span>Home</span>
          </MotionActionLink>
        </MotionButtonGroup>
      </div>
    </div>
  );
}

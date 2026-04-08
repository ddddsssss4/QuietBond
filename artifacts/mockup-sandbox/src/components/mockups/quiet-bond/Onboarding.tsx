import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export function Onboarding() {
  return (
    <div className="relative flex h-[844px] w-[390px] overflow-hidden bg-[#1A1714] px-6 py-8 text-[#F7F5F2]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(167,138,127,0.18),_transparent_34%),radial-gradient(circle_at_bottom,_rgba(247,245,242,0.04),_transparent_24%)]" />
      <div className="absolute left-1/2 top-20 h-56 w-56 -translate-x-1/2 rounded-full border border-[#4A4440]/60" />
      <div className="absolute left-1/2 top-28 h-40 w-40 -translate-x-1/2 rounded-full border border-[#A78A7F]/30" />
      <div className="absolute left-1/2 top-36 h-24 w-24 -translate-x-1/2 rounded-full border border-[#4A4440]/40" />

      <div className="relative z-10 flex w-full flex-col justify-between">
        <div className="flex items-center justify-between text-xs tracking-[0.24em] text-[#9C928C]">
          <span>QUIET BOND</span>
          <Sparkles className="h-4 w-4" />
        </div>

        <div className="mt-24 space-y-6">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.3em] text-[#A78A7F]">Intentional connection</p>
            <h1 className="max-w-[280px] font-['Playfair_Display'] text-[54px] leading-[0.95] tracking-[-0.04em]">
              Meet people who match your values.
            </h1>
          </div>

          <p className="max-w-[300px] text-[17px] leading-7 text-[#EAE6E1]">
            We start with what matters. Talk to someone's AI clone first —
            no pressure, no photo-first judgment.
          </p>

          <div className="space-y-3 border-l border-[#4A4440] pl-4 text-sm leading-6 text-[#9C928C]">
            <p>Answer thoughtful questions about your life, values, and expectations.</p>
            <p>You talk to their AI clone. Real people, real intentions — just without the awkward opener.</p>
            <p>You only unlock profiles and direct chat when both sides feel it.</p>
          </div>
        </div>

        <div className="space-y-3">
          <Button className="h-12 w-full rounded-full bg-[#A78A7F] text-[#1A1714] hover:bg-[#B29287]">
            Get Started
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            className="h-12 w-full rounded-full text-[#F7F5F2] hover:bg-[#2E2A28] hover:text-[#F7F5F2]"
          >
            How it works
          </Button>
        </div>
      </div>
    </div>
  );
}

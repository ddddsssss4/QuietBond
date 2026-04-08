import { Button } from "@/components/ui/button";

export function Onboarding() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col justify-end p-8 relative overflow-hidden font-sans">
      {/* Abstract motif */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full border-[1px] border-[#4A4440] opacity-50 flex items-center justify-center">
        <div className="w-48 h-48 rounded-full border-[1px] border-[#A78A7F] opacity-30 flex items-center justify-center">
          <div className="w-32 h-32 rounded-full border-[1px] border-[#4A4440] opacity-20"></div>
        </div>
      </div>

      <div className="relative z-10 space-y-6">
        <h1 className="font-['Playfair_Display'] text-5xl leading-tight">Quiet<br/>Bond</h1>
        <p className="text-[#F7F5F2] text-xl font-light">Meet people who match your values, not just your photos.</p>
        
        <div className="space-y-2 text-[#9C928C] text-sm leading-relaxed mb-8">
          <p>1. Answer deep questions about what matters to you.</p>
          <p>2. Your AI persona talks to other AI personas.</p>
          <p>3. You only meet when there's a genuine connection.</p>
        </div>

        <div className="flex flex-col gap-3">
          <Button className="w-full h-12 rounded-full bg-[#A78A7F] hover:bg-[#8A6A5F] text-[#1A1714] font-medium text-base">
            Get Started
          </Button>
          <Button variant="ghost" className="w-full h-12 rounded-full text-[#F7F5F2] hover:bg-[#2E2A28] hover:text-[#F7F5F2] text-base">
            How it works
          </Button>
        </div>
      </div>
    </div>
  );
}
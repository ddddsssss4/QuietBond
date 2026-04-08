import { Button } from "@/components/ui/button";
import { Mic, Check, Loader2, CircleDashed } from "lucide-react";

export function AIPersonaCreation() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col items-center justify-center p-8 relative overflow-hidden font-sans">
      
      {/* Animated subtle background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#A78A7F] rounded-full blur-[100px] opacity-10 animate-pulse"></div>

      <div className="relative z-10 flex flex-col items-center w-full max-w-sm flex-1 justify-center">
        
        {/* Central visual */}
        <div className="relative w-32 h-32 mb-12 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-[#4A4440] animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
          <div className="absolute inset-4 rounded-full border border-[#A78A7F] opacity-50 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#A78A7F] to-[#2E2A28] flex items-center justify-center shadow-[0_0_30px_rgba(167,138,127,0.3)]">
            <Mic className="w-6 h-6 text-[#1A1714]" />
          </div>
        </div>

        <h1 className="font-['Playfair_Display'] text-3xl mb-12 text-center leading-tight">
          Creating your<br/>AI persona...
        </h1>

        <div className="w-full space-y-6 mb-16">
          <div className="flex items-center gap-4 text-[#F7F5F2]">
            <div className="w-6 h-6 rounded-full bg-[#7A9E87] flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-[#1A1714]" />
            </div>
            <span className="text-sm">Analyzing your personality</span>
          </div>
          
          <div className="flex items-center gap-4 text-[#F7F5F2]">
            <Loader2 className="w-6 h-6 text-[#A78A7F] animate-spin" />
            <span className="text-sm">Mapping communication style</span>
          </div>

          <div className="flex items-center gap-4 text-[#9C928C]">
            <CircleDashed className="w-6 h-6 text-[#4A4440]" />
            <span className="text-sm">Generating voice clone</span>
          </div>
        </div>

        <p className="text-[#9C928C] text-sm text-center mb-8">
          Your clone will speak for you, in your voice.
        </p>

        <Button className="w-full h-14 rounded-full bg-[#2E2A28] hover:bg-[#3D3733] text-[#F7F5F2] font-medium text-base gap-2 group">
          <Mic className="w-5 h-5 group-hover:text-[#A78A7F] transition-colors" />
          Record your voice
        </Button>
      </div>
    </div>
  );
}
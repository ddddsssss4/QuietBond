import { Button } from "@/components/ui/button";
import { Sparkles, MessageSquare, Check, X } from "lucide-react";

export function InterestNotification() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col relative overflow-hidden font-sans items-center justify-center p-6">
      
      {/* Background elements */}
      <div className="absolute top-1/4 -right-12 w-64 h-64 bg-[#A78A7F]/10 rounded-full blur-[80px]"></div>
      <div className="absolute bottom-1/4 -left-12 w-64 h-64 bg-[#7A9E87]/10 rounded-full blur-[80px]"></div>

      <div className="bg-[#2E2A28]/80 backdrop-blur-xl border border-[#4A4440]/50 rounded-[32px] p-8 w-full max-w-sm flex flex-col items-center text-center shadow-2xl relative z-10">
        
        <div className="relative w-24 h-24 mb-6">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#A78A7F]/40 to-[#2E2A28] blur-md animate-pulse"></div>
          <div className="w-full h-full rounded-full border-2 border-[#4A4440] flex items-center justify-center bg-[#1A1714] relative z-10 overflow-hidden">
            <div className="absolute inset-0 bg-[#A78A7F]/20 backdrop-blur-xl"></div>
            <Sparkles className="w-8 h-8 text-[#A78A7F] relative z-20 opacity-80" />
          </div>
          
          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-[#1A1714] flex items-center justify-center z-20">
            <div className="w-6 h-6 rounded-full bg-[#7A9E87] flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-[#1A1714]" />
            </div>
          </div>
        </div>

        <h1 className="font-['Playfair_Display'] text-2xl font-semibold mb-3">
          Someone liked your vibe
        </h1>
        
        <p className="text-[#9C928C] text-sm leading-relaxed mb-8">
          They listened to your AI persona and felt a connection. They'd like to get to know you better.
        </p>

        <div className="w-full space-y-3">
          <Button className="w-full h-12 rounded-full bg-[#A78A7F] hover:bg-[#8A6A5F] text-[#1A1714] font-medium text-sm gap-2">
            <MessageSquare className="w-4 h-4" />
            Talk to their AI
          </Button>
          
          <Button variant="outline" className="w-full h-12 rounded-full bg-[#3D3733] border-none text-[#F7F5F2] hover:bg-[#4A4440] hover:text-[#F7F5F2] gap-2">
            <Check className="w-4 h-4 text-[#7A9E87]" />
            Accept Match
          </Button>
          
          <Button variant="ghost" className="w-full h-12 rounded-full text-[#9C928C] hover:bg-[#1A1714] hover:text-[#9C928C] gap-2 mt-2">
            <X className="w-4 h-4" />
            Ignore
          </Button>
        </div>
      </div>
    </div>
  );
}
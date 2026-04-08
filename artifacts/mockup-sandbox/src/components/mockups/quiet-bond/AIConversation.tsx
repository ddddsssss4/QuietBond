import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Play, Pause, FastForward, SkipForward, Info, SlidersHorizontal, Settings2 } from "lucide-react";

export function AIConversation() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col relative overflow-hidden font-sans">
      
      {/* Top Header */}
      <div className="pt-14 pb-6 px-6 flex flex-col items-center justify-center relative">
        <div className="absolute top-14 left-6">
          <Button variant="ghost" size="icon" className="text-[#9C928C] hover:text-[#F7F5F2]">
            <span className="sr-only">Back</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </Button>
        </div>
        <h1 className="text-sm font-medium tracking-wide uppercase text-[#9C928C] mb-8">AI Conversation</h1>
        
        {/* Avatars & Waveform */}
        <div className="flex items-center justify-center gap-6 mb-4 w-full">
          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              <Avatar className="w-16 h-16 border-2 border-[#4A4440]">
                <AvatarImage src="https://i.pravatar.cc/150?u=me" />
                <AvatarFallback>ME</AvatarFallback>
              </Avatar>
            </div>
            <span className="text-xs text-[#9C928C]">Your AI</span>
          </div>

          <div className="flex items-center gap-1 h-8">
            <div className="w-1 h-3 bg-[#A78A7F] rounded-full animate-[pulse_1s_ease-in-out_infinite]"></div>
            <div className="w-1 h-6 bg-[#A78A7F] rounded-full animate-[pulse_1.2s_ease-in-out_infinite_0.1s]"></div>
            <div className="w-1 h-4 bg-[#A78A7F] rounded-full animate-[pulse_0.8s_ease-in-out_infinite_0.2s]"></div>
            <div className="w-1 h-8 bg-[#A78A7F] rounded-full animate-[pulse_1.5s_ease-in-out_infinite_0.3s]"></div>
            <div className="w-1 h-5 bg-[#A78A7F] rounded-full animate-[pulse_1.1s_ease-in-out_infinite_0.4s]"></div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              <Avatar className="w-16 h-16 border-2 border-[#A78A7F] ring-4 ring-[#A78A7F]/20">
                <AvatarImage src="https://i.pravatar.cc/150?u=match" />
                <AvatarFallback>M</AvatarFallback>
              </Avatar>
            </div>
            <span className="text-xs text-[#A78A7F] font-medium">Match #21</span>
          </div>
        </div>
      </div>

      {/* Transcript Area */}
      <div className="flex-1 px-6 pb-32 overflow-y-auto hide-scrollbar flex flex-col gap-6">
        
        <div className="flex justify-center mb-2">
          <div className="bg-[#2E2A28] border border-[#4A4440] rounded-full px-4 py-1.5 flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-[#A78A7F]" />
            <span className="text-[11px] text-[#F7F5F2]">They value stability in relationships</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex flex-col gap-8">
          <div className="bg-[#2E2A28]/50 p-5 rounded-2xl rounded-tr-sm self-end max-w-[85%] border border-[#4A4440]/30">
            <p className="text-[#F7F5F2] text-[15px] leading-relaxed">
              I noticed you mentioned hiking earlier. What's the most memorable place you've traveled to recently?
            </p>
          </div>

          <div className="bg-[#3D3733] p-5 rounded-2xl rounded-tl-sm self-start max-w-[85%] shadow-lg border border-[#4A4440]/50 relative">
            <div className="absolute -left-2 -top-2 w-4 h-4 rounded-full bg-[#A78A7F] flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-[#1A1714]"></div>
            </div>
            <p className="text-[#F7F5F2] text-[15px] leading-relaxed">
              Definitely Patagonia. The silence there is incredible. I'm drawn to places that make you feel small. How about you? Do you prefer the mountains or the city?
            </p>
          </div>
          
          <div className="bg-[#2E2A28]/50 p-5 rounded-2xl rounded-tr-sm self-end max-w-[85%] border border-[#4A4440]/30">
            <p className="text-[#9C928C] text-[15px] leading-relaxed italic">
              Typing...
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 w-full bg-gradient-to-t from-[#1A1714] via-[#1A1714]/95 to-transparent pt-12 pb-8 px-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="text-xs text-[#9C928C] w-12 text-center">01:24</div>
          <div className="flex-1 h-1 bg-[#2E2A28] rounded-full overflow-hidden relative">
            <div className="absolute left-0 top-0 bottom-0 w-1/3 bg-[#A78A7F]"></div>
          </div>
          <div className="text-xs text-[#9C928C] w-12 text-center">04:30</div>
        </div>

        <div className="flex items-center justify-between px-4">
          <Button variant="ghost" size="icon" className="text-[#9C928C] hover:text-[#F7F5F2] hover:bg-[#2E2A28] rounded-full w-12 h-12">
            <SlidersHorizontal className="w-5 h-5" />
          </Button>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="text-[#F7F5F2] hover:bg-[#2E2A28] rounded-full w-14 h-14 bg-[#2E2A28] border border-[#4A4440]">
              <Pause className="w-6 h-6 fill-current" />
            </Button>
            <Button variant="ghost" size="icon" className="text-[#9C928C] hover:text-[#F7F5F2] hover:bg-[#2E2A28] rounded-full w-12 h-12">
              <FastForward className="w-5 h-5" />
            </Button>
          </div>
          
          <Button variant="ghost" size="icon" className="text-[#9C928C] hover:text-[#F7F5F2] hover:bg-[#2E2A28] rounded-full w-12 h-12">
            <SkipForward className="w-5 h-5" />
          </Button>
        </div>
      </div>
      
    </div>
  );
}
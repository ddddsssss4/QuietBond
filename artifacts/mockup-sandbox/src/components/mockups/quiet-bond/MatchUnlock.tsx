import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageCircle } from "lucide-react";

export function MatchUnlock() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col relative overflow-hidden font-sans">
      
      {/* Ambient Glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[150%] h-[50%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#A78A7F]/20 via-[#1A1714]/0 to-[#1A1714]/0 blur-2xl"></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10 pb-20">
        
        <div className="flex items-center justify-center -space-x-6 mb-12 relative">
          <div className="absolute inset-0 bg-[#A78A7F]/20 rounded-full blur-[50px] animate-pulse"></div>
          
          <Avatar className="w-28 h-28 border-4 border-[#1A1714] z-10 shadow-2xl relative transition-transform duration-1000 ease-out hover:scale-105">
            <AvatarImage src="https://i.pravatar.cc/150?u=me" className="opacity-90" />
            <AvatarFallback>ME</AvatarFallback>
            <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(26,23,20,0.5)] rounded-full"></div>
          </Avatar>
          
          <Avatar className="w-28 h-28 border-4 border-[#1A1714] z-20 shadow-2xl relative transition-transform duration-1000 ease-out hover:scale-105">
            <AvatarImage src="https://i.pravatar.cc/150?u=match" className="opacity-90" />
            <AvatarFallback>EL</AvatarFallback>
            <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(26,23,20,0.5)] rounded-full"></div>
          </Avatar>
        </div>

        <h1 className="font-['Playfair_Display'] text-4xl font-medium mb-4 text-center">
          There's something<br/>here.
        </h1>
        
        <p className="text-[#9C928C] text-center mb-12 max-w-[280px]">
          It's a mutual match. Your AIs connected, and you both felt it. Now meet the real person.
        </p>

        {/* Profile Reveal Card */}
        <div className="w-full bg-[#2E2A28]/80 backdrop-blur-md rounded-2xl p-6 border border-[#4A4440]/50 shadow-xl mb-8 text-left animate-in fade-in slide-in-from-bottom-8 duration-1000 fill-mode-both">
          <h2 className="text-xl font-medium text-[#F7F5F2] mb-1">Elena, 28</h2>
          <p className="text-sm text-[#A78A7F] mb-4">Architect & occasional poet</p>
          <p className="text-sm text-[#9C928C] leading-relaxed mb-5">
            "I'm looking for someone who appreciates quiet Sunday mornings as much as deep conversations over wine."
          </p>
          <div className="flex gap-2">
            <span className="text-[11px] px-3 py-1.5 rounded-full bg-[#1A1714] text-[#9C928C]">Values Peace</span>
            <span className="text-[11px] px-3 py-1.5 rounded-full bg-[#1A1714] text-[#9C928C]">Creative</span>
          </div>
        </div>

      </div>

      <div className="absolute bottom-0 w-full p-6 pb-10 bg-gradient-to-t from-[#1A1714] via-[#1A1714] to-transparent z-20">
        <Button className="w-full h-14 rounded-full bg-[#A78A7F] hover:bg-[#8A6A5F] text-[#1A1714] font-medium text-base gap-2 shadow-[0_0_20px_rgba(167,138,127,0.2)]">
          <MessageCircle className="w-5 h-5" />
          Start chatting
        </Button>
      </div>
    </div>
  );
}
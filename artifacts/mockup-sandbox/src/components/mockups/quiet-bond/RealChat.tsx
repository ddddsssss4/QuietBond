import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Mic, Send, MoreVertical, Lightbulb } from "lucide-react";
import { Input } from "@/components/ui/input";

export function RealChat() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col relative overflow-hidden font-sans">
      {/* Header */}
      <div className="pt-12 pb-4 px-4 flex items-center justify-between border-b border-[#4A4440]/30 bg-[#1A1714]/80 backdrop-blur-md z-10 sticky top-0">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="text-[#9C928C] hover:text-[#F7F5F2] -ml-2 w-10 h-10">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className="w-10 h-10 border border-[#4A4440]">
                <AvatarImage src="https://i.pravatar.cc/150?u=elena" />
                <AvatarFallback>EL</AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#7A9E87] rounded-full border-2 border-[#1A1714]"></div>
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-[15px] leading-none">Elena</span>
              <span className="text-[11px] text-[#7A9E87] mt-1">Online now</span>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="text-[#9C928C] hover:text-[#F7F5F2]">
          <MoreVertical className="w-5 h-5" />
        </Button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-6">
        
        <div className="text-center">
          <span className="text-[10px] text-[#9C928C] uppercase tracking-wider font-medium">Today, 9:41 AM</span>
        </div>

        {/* Icebreaker */}
        <div className="bg-[#2E2A28]/50 border border-[#4A4440]/30 rounded-2xl p-4 flex gap-3 mx-4 my-2">
          <Lightbulb className="w-4 h-4 text-[#A78A7F] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-[#9C928C] mb-1">You talked to her AI clone about morning routines.</p>
            <p className="text-sm text-[#F7F5F2]">"Ask her about how she makes her coffee on quiet Sundays."</p>
          </div>
        </div>

        <div className="flex flex-col gap-1 max-w-[85%] self-end">
          <div className="bg-[#3D3733] p-4 rounded-2xl rounded-tr-sm text-[15px] leading-relaxed">
            Hi Elena. I loved talking to your AI clone — especially what you shared about finding peace in small moments.
          </div>
        </div>

        <div className="flex flex-col gap-1 max-w-[85%] self-start">
          <div className="flex items-end gap-2 mb-1">
            <Avatar className="w-6 h-6 border border-[#4A4440]">
              <AvatarImage src="https://i.pravatar.cc/150?u=elena" />
              <AvatarFallback>EL</AvatarFallback>
            </Avatar>
            <span className="text-[11px] text-[#9C928C]">Elena</span>
          </div>
          <div className="bg-[#2E2A28] p-4 rounded-2xl rounded-tl-sm text-[15px] leading-relaxed border border-[#4A4440]/30">
            Hi! Yes, I was actually just reading the summary. It's so strange but wonderful to see myself reflected back like that.
          </div>
        </div>
        
        <div className="flex flex-col gap-1 max-w-[85%] self-start">
          <div className="bg-[#2E2A28] p-4 rounded-2xl rounded-tl-sm text-[15px] leading-relaxed border border-[#4A4440]/30">
            I see you're an architect. Do you find that creeps into how you view the world outside of work?
          </div>
          <span className="text-[10px] text-[#9C928C] mt-1 ml-1">9:45 AM</span>
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[#1A1714] border-t border-[#4A4440]/30 pb-8">
        <div className="flex items-end gap-2">
          <div className="flex-1 bg-[#2E2A28] rounded-2xl flex items-center pr-1 border border-[#4A4440]/50 focus-within:border-[#A78A7F]/50 transition-colors">
            <Input 
              className="flex-1 border-none bg-transparent shadow-none focus-visible:ring-0 text-[#F7F5F2] placeholder:text-[#9C928C] min-h-[48px]" 
              placeholder="Write something thoughtful..."
            />
            <Button variant="ghost" size="icon" className="text-[#9C928C] hover:text-[#F7F5F2] shrink-0 w-10 h-10 rounded-full">
              <Mic className="w-5 h-5" />
            </Button>
          </div>
          <Button className="w-12 h-12 rounded-full bg-[#A78A7F] hover:bg-[#8A6A5F] text-[#1A1714] shrink-0 p-0 flex items-center justify-center">
            <Send className="w-5 h-5 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}
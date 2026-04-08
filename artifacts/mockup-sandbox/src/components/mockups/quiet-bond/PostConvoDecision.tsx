import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, RefreshCw, X, ArrowLeft } from "lucide-react";

export function PostConvoDecision() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col relative overflow-hidden font-sans">
      <div className="p-6 pt-14 pb-0 flex items-center justify-between">
        <Button variant="ghost" size="icon" className="text-[#9C928C] hover:text-[#F7F5F2] -ml-2">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <span className="text-xs font-medium tracking-wide uppercase text-[#9C928C]">Conversation Ended</span>
        <div className="w-9"></div>
      </div>

      <div className="flex-1 flex flex-col px-6 pt-8 pb-8">
        <div className="flex flex-col items-center mb-10">
          <div className="relative mb-6">
            <div className="absolute inset-0 rounded-full border-2 border-[#A78A7F]/30 animate-pulse"></div>
            <Avatar className="w-24 h-24 border-4 border-[#1A1714] relative z-10">
              <AvatarImage src="https://i.pravatar.cc/150?u=match21" />
              <AvatarFallback>M</AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-2 -right-2 bg-[#2E2A28] border border-[#4A4440] text-[#A78A7F] text-xs font-bold px-2 py-1 rounded-full z-20 shadow-lg">
              92%
            </div>
          </div>
          
          <h2 className="font-['Playfair_Display'] text-3xl mb-2">Match #21</h2>
          <p className="text-[#9C928C] text-sm text-center px-4">
            "We had a great conversation about finding balance between ambition and inner peace."
          </p>
        </div>

        {/* Compatibility Breakdown */}
        <div className="bg-[#2E2A28] rounded-2xl p-6 mb-8 border border-[#4A4440]/30 shadow-lg">
          <h3 className="text-sm font-medium text-[#F7F5F2] mb-5 uppercase tracking-wider">Alignment</h3>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-[#9C928C]">Values Alignment</span>
                <span className="text-[#F7F5F2] font-medium">95%</span>
              </div>
              <div className="h-1.5 w-full bg-[#1A1714] rounded-full overflow-hidden">
                <div className="h-full bg-[#A78A7F] rounded-full" style={{ width: '95%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-[#9C928C]">Emotional Match</span>
                <span className="text-[#F7F5F2] font-medium">88%</span>
              </div>
              <div className="h-1.5 w-full bg-[#1A1714] rounded-full overflow-hidden">
                <div className="h-full bg-[#7A9E87] rounded-full" style={{ width: '88%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-[#9C928C]">Lifestyle Fit</span>
                <span className="text-[#F7F5F2] font-medium">82%</span>
              </div>
              <div className="h-1.5 w-full bg-[#1A1714] rounded-full overflow-hidden">
                <div className="h-full bg-[#4A4440] rounded-full" style={{ width: '82%' }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto space-y-3">
          <Button className="w-full h-14 rounded-full bg-[#A78A7F] hover:bg-[#8A6A5F] text-[#1A1714] font-medium text-base gap-3">
            <Heart className="w-5 h-5 fill-[#1A1714]" />
            I'm interested
          </Button>
          
          <Button variant="outline" className="w-full h-14 rounded-full bg-[#2E2A28] border-none text-[#F7F5F2] hover:bg-[#3D3733] hover:text-[#F7F5F2] gap-3">
            <RefreshCw className="w-5 h-5 text-[#9C928C]" />
            Let them talk more
          </Button>
          
          <Button variant="ghost" className="w-full h-14 rounded-full text-[#9C928C] hover:bg-[#1A1714] hover:text-[#9C928C] gap-3">
            <X className="w-5 h-5" />
            Pass
          </Button>
        </div>
      </div>
    </div>
  );
}
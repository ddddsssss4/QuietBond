import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles } from "lucide-react";

export function PersonalityQuiz() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col p-6 relative overflow-hidden font-sans">
      <div className="flex items-center gap-4 mb-6 pt-4">
        <button className="p-2 hover:bg-[#2E2A28] rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5 text-[#9C928C]" />
        </button>
        <div className="flex-1 flex flex-col gap-1">
          <div className="text-xs text-[#9C928C] font-medium uppercase tracking-wider">Section 2 of 5: Values</div>
          <div className="h-1 bg-[#2E2A28] rounded-full overflow-hidden">
            <div className="w-2/5 h-full bg-[#A78A7F]"></div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-full bg-[#2E2A28] flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-[#A78A7F]" />
        </div>
        <h2 className="font-['Playfair_Display'] text-2xl">Core Values</h2>
      </div>

      <div className="flex-1 flex flex-col gap-6">
        {/* Chat bubble */}
        <div className="bg-[#2E2A28] p-5 rounded-2xl rounded-tl-sm self-start max-w-[85%] shadow-lg">
          <p className="text-[#F7F5F2] text-base leading-relaxed">
            What matters most to you when thinking about building a life with someone?
          </p>
        </div>

        {/* Options */}
        <div className="space-y-3 mt-4 flex flex-col">
          <Button variant="outline" className="justify-start h-auto py-4 px-5 rounded-2xl bg-[#3D3733] border-[#A78A7F] text-[#F7F5F2] text-left hover:bg-[#3D3733] hover:text-[#F7F5F2]">
            <span className="leading-tight">Emotional stability and consistent support</span>
          </Button>
          <Button variant="outline" className="justify-start h-auto py-4 px-5 rounded-2xl bg-[#2E2A28] border-none text-[#9C928C] text-left hover:bg-[#3D3733] hover:text-[#F7F5F2]">
            <span className="leading-tight">Shared ambition and pushing each other to grow</span>
          </Button>
          <Button variant="outline" className="justify-start h-auto py-4 px-5 rounded-2xl bg-[#2E2A28] border-none text-[#9C928C] text-left hover:bg-[#3D3733] hover:text-[#F7F5F2]">
            <span className="leading-tight">Deep intellectual connection and curiosity</span>
          </Button>
          <Button variant="outline" className="justify-start h-auto py-4 px-5 rounded-2xl bg-[#2E2A28] border-none text-[#9C928C] text-left hover:bg-[#3D3733] hover:text-[#F7F5F2]">
            <span className="leading-tight">Freedom, adventure, and avoiding routine</span>
          </Button>
        </div>
      </div>

      <div className="pt-4 mt-auto mb-4">
        <Button className="w-full h-12 rounded-full bg-[#A78A7F] hover:bg-[#8A6A5F] text-[#1A1714] font-medium text-base">
          Next
        </Button>
      </div>
    </div>
  );
}
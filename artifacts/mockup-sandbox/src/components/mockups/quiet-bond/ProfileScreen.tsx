import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Edit2, Play, Settings, Sparkles, Volume2 } from "lucide-react";

export function ProfileScreen() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col relative overflow-hidden font-sans pb-20">
      {/* Header */}
      <div className="pt-12 pb-4 px-6 flex justify-between items-center z-10 relative">
        <Button variant="ghost" size="icon" className="text-[#9C928C] hover:text-[#F7F5F2] -ml-2">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" className="text-[#9C928C] hover:text-[#F7F5F2] -mr-2">
          <Edit2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-6">
        
        {/* Main Profile Info */}
        <div className="flex flex-col items-center mb-8">
          <Avatar className="w-28 h-28 border-4 border-[#2E2A28] mb-4">
            <AvatarImage src="https://i.pravatar.cc/150?u=me" />
            <AvatarFallback>ME</AvatarFallback>
          </Avatar>
          <h1 className="font-['Playfair_Display'] text-3xl font-medium mb-1">Marcus, 31</h1>
          <p className="text-[#A78A7F] text-sm mb-4">Designer & weekend hiker</p>
          <p className="text-[#9C928C] text-sm text-center max-w-[280px] leading-relaxed">
            Looking for someone who appreciates quiet moments as much as shared adventures.
          </p>
        </div>

        {/* AI Persona Section */}
        <div className="bg-[#2E2A28] rounded-2xl p-5 mb-4 border border-[#4A4440]/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#A78A7F]/5 rounded-bl-[100px]"></div>
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#A78A7F]" />
              <h2 className="text-sm font-medium uppercase tracking-wider">Your AI Persona</h2>
            </div>
            <Button variant="ghost" size="sm" className="h-8 text-xs text-[#9C928C] hover:text-[#F7F5F2]">
              <Settings className="w-3.5 h-3.5 mr-1" /> Config
            </Button>
          </div>
          
          <p className="text-sm text-[#F7F5F2] leading-relaxed mb-4">
            Your AI represents you as thoughtful, deliberate, and slightly introverted. It prioritizes deep topics over small talk.
          </p>

          <div className="flex items-center gap-3 p-3 bg-[#1A1714]/50 rounded-xl">
            <Button variant="ghost" size="icon" className="w-8 h-8 rounded-full bg-[#3D3733] text-[#F7F5F2] hover:bg-[#4A4440] shrink-0">
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            </Button>
            <div className="flex-1 flex items-center gap-1 opacity-70">
              {Array.from({length: 20}).map((_, i) => (
                <div key={i} className="flex-1 bg-[#A78A7F]" style={{height: `${Math.random() * 16 + 4}px`, borderRadius: '4px'}}></div>
              ))}
            </div>
            <Volume2 className="w-4 h-4 text-[#9C928C] shrink-0" />
          </div>
        </div>

        {/* Traits & Values */}
        <div className="space-y-4">
          <div className="bg-[#2E2A28] rounded-2xl p-5 border border-[#4A4440]/30">
            <h3 className="text-xs font-medium text-[#9C928C] uppercase tracking-wider mb-3">Personality</h3>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs px-3 py-1.5 rounded-full bg-[#3D3733] text-[#F7F5F2]">Introvert</span>
              <span className="text-xs px-3 py-1.5 rounded-full bg-[#3D3733] text-[#F7F5F2]">Analytical</span>
              <span className="text-xs px-3 py-1.5 rounded-full bg-[#3D3733] text-[#F7F5F2]">Patient</span>
              <span className="text-xs px-3 py-1.5 rounded-full bg-[#3D3733] text-[#F7F5F2]">Creative</span>
            </div>
          </div>

          <div className="bg-[#2E2A28] rounded-2xl p-5 border border-[#4A4440]/30">
            <h3 className="text-xs font-medium text-[#9C928C] uppercase tracking-wider mb-3">Core Values</h3>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs px-3 py-1.5 rounded-full bg-[#1A1714] border border-[#A78A7F]/30 text-[#A78A7F]">Authenticity</span>
              <span className="text-xs px-3 py-1.5 rounded-full bg-[#1A1714] border border-[#A78A7F]/30 text-[#A78A7F]">Growth</span>
              <span className="text-xs px-3 py-1.5 rounded-full bg-[#1A1714] border border-[#A78A7F]/30 text-[#A78A7F]">Kindness</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
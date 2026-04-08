import { Compass, Home, MessageSquare, User, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function MatchDashboard() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col relative overflow-hidden font-sans pb-24">
      <div className="px-6 pt-14 pb-4 flex items-center justify-between">
        <h1 className="font-['Playfair_Display'] text-2xl font-semibold italic">Quiet Bond</h1>
        <Avatar className="w-10 h-10 border border-[#4A4440]">
          <AvatarImage src="https://i.pravatar.cc/150?u=a042581f4e29026704d" />
          <AvatarFallback>ME</AvatarFallback>
        </Avatar>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-[#F7F5F2]">Talk to Their AI Clone</h2>
            <span className="text-xs text-[#A78A7F] font-medium">View all</span>
          </div>
          
          {/* Horizontal scroll cards */}
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory hide-scrollbar -mx-6 px-6">
            
            <div className="min-w-[260px] bg-[#2E2A28] rounded-2xl p-5 shadow-lg snap-center flex flex-col border border-[#4A4440]/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#A78A7F]/10 rounded-bl-[100px] blur-xl"></div>
              
              <div className="flex items-center justify-between mb-4 relative z-10">
                <span className="text-sm font-medium text-[#9C928C]">Match #21</span>
                <div className="flex items-center gap-1 bg-[#1A1714]/50 px-2 py-1 rounded-full">
                  <Sparkles className="w-3 h-3 text-[#A78A7F]" />
                  <span className="text-xs text-[#A78A7F] font-semibold">92% Match</span>
                </div>
              </div>
              
              <div className="flex items-center gap-4 mb-5 relative z-10">
                <div className="w-14 h-14 rounded-full bg-[#3D3733] border border-[#4A4440] flex items-center justify-center p-1">
                  <div className="w-full h-full rounded-full bg-gradient-to-tr from-[#A78A7F]/20 to-[#2E2A28] flex items-center justify-center backdrop-blur-sm relative overflow-hidden">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxMDAlJyBoZWlnaHQ9JzEwMCUnPjxmaWx0ZXIgaWQ9J24nPjxmZVR1cmJ1bGVuY2UgdHlwZT0nZnJhY3RhbE5vaXNlJyBiYXNlRnJlcXVlbmN5PScwLjg1JyB0eXBlPSdmcmFjdGFsTm9pc2UnLz48L2ZpbHRlcj48cmVjdCB3aWR0aD0nMTAwJScgaGVpZ2h0PScxMDAlJyBmaWx0ZXI9J3VybCgjbiknIG9wYWNpdHk9JzAuMScvPjwvc3ZnPg==')] opacity-50 mix-blend-overlay"></div>
                  </div>
                </div>
                <div>
                  <h3 className="font-['Playfair_Display'] text-xl mb-1">You're chatting now</h3>
                  <p className="text-xs text-[#9C928C]">You're talking to their AI clone</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 mt-auto relative z-10">
                <span className="text-[11px] px-3 py-1.5 rounded-full bg-[#1A1714] text-[#9C928C]">Ambitious</span>
                <span className="text-[11px] px-3 py-1.5 rounded-full bg-[#1A1714] text-[#9C928C]">Family-oriented</span>
              </div>
            </div>

            <div className="min-w-[260px] bg-[#2E2A28] rounded-2xl p-5 shadow-lg snap-center flex flex-col border border-[#4A4440]/30 opacity-70">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-[#9C928C]">Match #18</span>
                <div className="flex items-center gap-1 bg-[#1A1714]/50 px-2 py-1 rounded-full">
                  <span className="text-xs text-[#9C928C] font-semibold">86% Match</span>
                </div>
              </div>
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-full bg-[#3D3733] border border-[#4A4440] flex items-center justify-center p-1">
                  <div className="w-full h-full rounded-full bg-gradient-to-tr from-[#9C928C]/20 to-[#2E2A28]"></div>
                </div>
                <div>
                  <h3 className="font-['Playfair_Display'] text-xl mb-1 text-[#9C928C]">Ended</h3>
                  <p className="text-xs text-[#9C928C]">Review conversation</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-auto">
                <span className="text-[11px] px-3 py-1.5 rounded-full bg-[#1A1714] text-[#9C928C]">Creative</span>
                <span className="text-[11px] px-3 py-1.5 rounded-full bg-[#1A1714] text-[#9C928C]">Introvert</span>
              </div>
            </div>

          </div>
        </div>

        <div className="px-6 py-2">
          <h2 className="text-lg font-medium text-[#F7F5F2] mb-4">New Interactions</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#1A1714] border border-[#2E2A28]">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-[#2E2A28] border border-[#4A4440] flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-[#A78A7F]" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#A78A7F] rounded-full border-2 border-[#1A1714]"></div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[#F7F5F2]">Someone liked your vibe</h4>
                  <p className="text-xs text-[#9C928C]">They talked to your AI clone and felt a connection</p>
                </div>
              </div>
              <span className="text-xs text-[#9C928C]">2h</span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#1A1714] border border-[#2E2A28]">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Avatar className="w-12 h-12 opacity-80 blur-[2px]">
                    <AvatarImage src="https://i.pravatar.cc/150?u=fake3" />
                    <AvatarFallback>M</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#7A9E87] rounded-full border-2 border-[#1A1714]"></div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[#F7F5F2]">Mutual Match!</h4>
                  <p className="text-xs text-[#9C928C]">It's time to meet</p>
                </div>
              </div>
              <span className="text-xs text-[#9C928C]">5h</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Bottom Nav */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[90%] h-16 rounded-full bg-[#2E2A28]/80 backdrop-blur-xl border border-[#4A4440]/50 shadow-2xl flex items-center justify-around px-6 z-50">
        <button className="p-2 text-[#F7F5F2] flex flex-col items-center gap-1">
          <Home className="w-5 h-5" />
          <div className="w-1 h-1 rounded-full bg-[#A78A7F]"></div>
        </button>
        <button className="p-2 text-[#9C928C] hover:text-[#F7F5F2] transition-colors">
          <Compass className="w-5 h-5" />
        </button>
        <button className="p-2 text-[#9C928C] hover:text-[#F7F5F2] transition-colors relative">
          <MessageSquare className="w-5 h-5" />
          <div className="absolute top-1.5 right-1 w-2 h-2 rounded-full bg-[#A78A7F]"></div>
        </button>
        <button className="p-2 text-[#9C928C] hover:text-[#F7F5F2] transition-colors">
          <User className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
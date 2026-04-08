import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronRight, Mic, Shield, Bell, Database, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export function AISettings() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col relative overflow-hidden font-sans">
      {/* Header */}
      <div className="pt-14 pb-6 px-4 flex items-center border-b border-[#4A4440]/30">
        <Button variant="ghost" size="icon" className="text-[#9C928C] hover:text-[#F7F5F2]">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="flex-1 text-center font-medium pr-10">AI Control</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        
        <div className="mb-8 px-2">
          <p className="text-[#9C928C] text-sm leading-relaxed">
            Manage how your AI persona represents you in conversations and what data it uses to make decisions.
          </p>
        </div>

        {/* Persona Section */}
        <div className="mb-8">
          <h2 className="text-[11px] font-medium text-[#9C928C] uppercase tracking-wider mb-3 px-2">Your Persona</h2>
          <div className="bg-[#2E2A28] rounded-2xl border border-[#4A4440]/30 overflow-hidden divide-y divide-[#4A4440]/30">
            <button className="w-full flex items-center justify-between p-4 hover:bg-[#3D3733] transition-colors text-left">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1A1714] flex items-center justify-center">
                  <Database className="w-4 h-4 text-[#A78A7F]" />
                </div>
                <span className="text-[15px] text-[#F7F5F2]">Edit personality inputs</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9C928C]" />
            </button>
            <button className="w-full flex items-center justify-between p-4 hover:bg-[#3D3733] transition-colors text-left">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1A1714] flex items-center justify-center">
                  <Mic className="w-4 h-4 text-[#A78A7F]" />
                </div>
                <span className="text-[15px] text-[#F7F5F2]">Retrain voice clone</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9C928C]" />
            </button>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="mb-8">
          <h2 className="text-[11px] font-medium text-[#9C928C] uppercase tracking-wider mb-3 px-2">Preferences</h2>
          <div className="bg-[#2E2A28] rounded-2xl border border-[#4A4440]/30 overflow-hidden divide-y divide-[#4A4440]/30">
            <div className="w-full flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1A1714] flex items-center justify-center">
                  <Shield className="w-4 h-4 text-[#A78A7F]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[15px] text-[#F7F5F2]">Strict matching</span>
                  <span className="text-[11px] text-[#9C928C]">Only connect with &gt;90% match</span>
                </div>
              </div>
              <Switch className="data-[state=checked]:bg-[#A78A7F]" />
            </div>
            <div className="w-full flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1A1714] flex items-center justify-center">
                  <Bell className="w-4 h-4 text-[#A78A7F]" />
                </div>
                <span className="text-[15px] text-[#F7F5F2]">Conversation alerts</span>
              </div>
              <Switch defaultChecked className="data-[state=checked]:bg-[#A78A7F]" />
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="mb-8">
          <h2 className="text-[11px] font-medium text-[#ef4444] uppercase tracking-wider mb-3 px-2">Danger Zone</h2>
          <div className="bg-[#2E2A28] rounded-2xl border border-[#4A4440]/30 overflow-hidden">
            <button className="w-full flex items-center justify-between p-4 hover:bg-[#3D3733] transition-colors text-left group">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1A1714] flex items-center justify-center group-hover:bg-[#ef4444]/10 transition-colors">
                  <Trash2 className="w-4 h-4 text-[#ef4444]" />
                </div>
                <span className="text-[15px] text-[#ef4444]">Delete voice clone</span>
              </div>
            </button>
          </div>
        </div>

      </div>

      <div className="p-6 text-center border-t border-[#4A4440]/30 bg-[#1A1714]">
        <a href="#" className="text-sm text-[#A78A7F] font-medium hover:underline">
          View your AI conversations
        </a>
      </div>
    </div>
  );
}
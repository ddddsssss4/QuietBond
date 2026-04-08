import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function AccountSetup() {
  return (
    <div className="w-[390px] h-[844px] bg-[#1A1714] text-[#F7F5F2] flex flex-col p-6 relative overflow-hidden font-sans">
      <div className="flex items-center gap-4 mb-8 pt-4">
        <button className="p-2 hover:bg-[#2E2A28] rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5 text-[#9C928C]" />
        </button>
        <div className="flex-1 h-1 bg-[#2E2A28] rounded-full overflow-hidden">
          <div className="w-1/4 h-full bg-[#A78A7F]"></div>
        </div>
      </div>

      <div className="space-y-2 mb-8">
        <h1 className="font-['Playfair_Display'] text-3xl">Who are you?</h1>
        <p className="text-[#9C928C] text-sm">Let's start with the basics.</p>
      </div>

      <div className="space-y-6 flex-1">
        <div className="space-y-3">
          <Label className="text-[#F7F5F2] text-sm font-medium">First Name</Label>
          <Input 
            className="bg-[#3D3733] border-none text-[#F7F5F2] h-14 rounded-2xl px-4 placeholder:text-[#9C928C]" 
            placeholder="Your name"
          />
        </div>

        <div className="space-y-3">
          <Label className="text-[#F7F5F2] text-sm font-medium">Age</Label>
          <Input 
            className="bg-[#3D3733] border-none text-[#F7F5F2] h-14 rounded-2xl px-4 placeholder:text-[#9C928C]" 
            placeholder="Your age"
            type="number"
          />
        </div>

        <div className="space-y-3">
          <Label className="text-[#F7F5F2] text-sm font-medium">Gender</Label>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 h-12 rounded-full bg-[#3D3733] border-[#A78A7F] text-[#F7F5F2] hover:bg-[#3D3733] hover:text-[#F7F5F2]">Woman</Button>
            <Button variant="outline" className="flex-1 h-12 rounded-full bg-[#2E2A28] border-none text-[#9C928C] hover:bg-[#3D3733] hover:text-[#F7F5F2]">Man</Button>
            <Button variant="outline" className="flex-1 h-12 rounded-full bg-[#2E2A28] border-none text-[#9C928C] hover:bg-[#3D3733] hover:text-[#F7F5F2]">Other</Button>
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-[#F7F5F2] text-sm font-medium">Looking for</Label>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 h-12 rounded-full bg-[#2E2A28] border-none text-[#9C928C] hover:bg-[#3D3733] hover:text-[#F7F5F2]">Women</Button>
            <Button variant="outline" className="flex-1 h-12 rounded-full bg-[#3D3733] border-[#A78A7F] text-[#F7F5F2] hover:bg-[#3D3733] hover:text-[#F7F5F2]">Men</Button>
            <Button variant="outline" className="flex-1 h-12 rounded-full bg-[#2E2A28] border-none text-[#9C928C] hover:bg-[#3D3733] hover:text-[#F7F5F2]">Everyone</Button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4">
          <Label className="text-[#F7F5F2] text-sm font-medium">Show location on profile</Label>
          <Switch className="data-[state=checked]:bg-[#7A9E87]" />
        </div>
      </div>

      <Button className="w-full h-12 rounded-full bg-[#A78A7F] hover:bg-[#8A6A5F] text-[#1A1714] font-medium text-base mb-4">
        Continue
      </Button>
    </div>
  );
}
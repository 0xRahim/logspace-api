import ColorPaletteWidget from "@/components/ColorPaletteWidget";
import TwoFactorWidget from "@/components/TwoFactorWidget";
import EnvVarWidget from "@/components/EnvVarWidget";
import TrafficChart from "@/components/TrafficChart";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function BentoDashboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 max-w-[1400px] mx-auto">
      {/* Column 1 */}
      <div className="md:col-span-3 space-y-6">
        <div className="bento-card">
          <ColorPaletteWidget />
        </div>
        <div className="bento-card">
          <div className="space-y-4">
            <p className="text-[10px] text-muted-foreground uppercase font-medium">INHERIT - INTER</p>
            <h2 className="text-xl font-bold leading-tight">Designing with rhythm and hierarchy.</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              A strong body style keeps long-form content readable and balances the visual weight of headings.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Thoughtful spacing and cadence help paragraphs scan quickly without feeling dense.
            </p>
            <Button variant="outline" className="w-full text-xs h-9">Share Feedback</Button>
          </div>
        </div>
        <div className="bento-card">
           <div className="flex bg-secondary/50 p-1 rounded-md mb-4">
              <button className="flex-1 text-[10px] py-1 bg-secondary rounded text-white font-medium">Codespaces</button>
              <button className="flex-1 text-[10px] py-1 text-muted-foreground font-medium">Local</button>
           </div>
           <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold">Codespaces</h4>
                <p className="text-[10px] text-muted-foreground">Your workspaces in the cloud</p>
              </div>
              <div className="flex space-x-2 text-muted-foreground">
                <span>+</span>
                <span>...</span>
              </div>
           </div>
        </div>
      </div>

      {/* Column 2 */}
      <div className="md:col-span-3 space-y-6">
        <div className="bento-card bg-secondary/20 border-none p-4 grid grid-cols-4 gap-2">
           {[...Array(16)].map((_, i) => (
             <div key={i} className="aspect-square bg-secondary/50 rounded flex items-center justify-center text-xs text-muted-foreground">
                {i === 11 ? '...' : '•'}
             </div>
           ))}
        </div>
        <div className="bento-card">
          <TwoFactorWidget />
        </div>
        <div className="bento-card h-48 bg-gradient-to-br from-primary/20 via-primary/5 to-transparent overflow-hidden relative">
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] opacity-50" />
        </div>
      </div>

      {/* Column 3 */}
      <div className="md:col-span-3 space-y-6">
        <div className="bento-card">
          <EnvVarWidget />
        </div>
        <div className="bento-card">
          <TrafficChart />
        </div>
      </div>

      {/* Column 4 */}
      <div className="md:col-span-3 space-y-6">
        <div className="bento-card bg-secondary/10 border-dashed border-2 h-40 flex flex-col justify-center px-4 space-y-2 opacity-50">
           <div className="w-8 h-8 rounded-full bg-secondary" />
           <div className="h-2 bg-secondary rounded w-full" />
           <div className="h-2 bg-secondary rounded w-2/3" />
           <div className="flex space-x-2 pt-2">
              <div className="h-6 w-12 bg-secondary rounded" />
              <div className="h-6 w-12 bg-secondary rounded" />
           </div>
        </div>

        <div className="bento-card">
           <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-sm font-bold">Browser Share</h3>
                <p className="text-[10px] text-muted-foreground">January - June 2026</p>
              </div>
              <span className="text-[10px] text-muted-foreground">F..</span>
           </div>

           <div className="relative w-32 h-32 mx-auto mb-6">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="50" fill="transparent" stroke="currentColor" strokeWidth="12" className="text-secondary" />
                <circle cx="64" cy="64" r="50" fill="transparent" stroke="currentColor" strokeWidth="12" strokeDasharray="314" strokeDashoffset="100" className="text-foreground" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold">935</span>
                <span className="text-[10px] text-muted-foreground">Visitors</span>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-y-2">
              {['Chrome', 'Edge', 'Firefox', 'Safari'].map(b => (
                <div key={b} className="flex items-center space-x-1.5">
                  <div className={`w-1.5 h-1.5 rounded-sm ${b === 'Chrome' ? 'bg-foreground' : 'bg-muted'}`} />
                  <span className="text-[9px] text-muted-foreground">{b}</span>
                </div>
              ))}
           </div>

           <div className="mt-6">
              <div className="flex justify-between text-[9px] mb-1">
                <span className="font-medium">Firefox</span>
              </div>
              <div className="h-1 bg-secondary rounded-full">
                 <div className="h-1 bg-muted-foreground rounded-full w-1/4" />
              </div>
           </div>
        </div>

        <div className="bento-card text-center py-10 space-y-4">
           <div className="flex justify-center -space-x-2">
              <div className="w-8 h-8 rounded-full border-2 border-card bg-secondary overflow-hidden">
                 <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=1" alt="avatar" />
              </div>
              <div className="w-8 h-8 rounded-full border-2 border-card bg-secondary overflow-hidden">
                 <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=2" alt="avatar" />
              </div>
              <div className="w-8 h-8 rounded-full border-2 border-card bg-secondary flex items-center justify-center bg-foreground text-card">
                 <span className="text-[10px] font-bold">W</span>
              </div>
           </div>
           <h3 className="text-sm font-bold">No Team Members</h3>
           <p className="text-[10px] text-muted-foreground">Invite your tea collaborate on this project.</p>
           <div className="flex justify-center space-x-2">
              <Badge variant="secondary" className="px-2">01</Badge>
              <Badge variant="secondary" className="px-2">02</Badge>
           </div>
        </div>
      </div>
    </div>
  );
}

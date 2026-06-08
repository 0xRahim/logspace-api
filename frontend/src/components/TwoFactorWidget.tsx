import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

export default function TwoFactorWidget() {
  return (
    <div className="space-y-4">
      <div className="flex space-x-2">
        <Button size="sm">Button</Button>
        <Button variant="secondary" size="sm">Secondary</Button>
        <Button variant="outline" size="sm">Outline</Button>
        <Button variant="ghost" size="sm">Ghost</Button>
      </div>

      <div className="bento-card bg-secondary/30">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold">Two-factor authentication</h3>
          <Button size="sm" variant="secondary" className="h-7 text-xs">Enable</Button>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Verify via email or phone number.
        </p>
      </div>

      <div className="relative pt-4">
        <div className="h-1 bg-secondary rounded-full w-full">
           <div className="h-1 bg-primary rounded-full w-2/3 relative">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full border-2 border-primary" />
           </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <input
            className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-muted-foreground"
            defaultValue="Name"
          />
          <span className="absolute right-3 top-2.5 text-muted-foreground">🔍</span>
        </div>
        <textarea
          className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-muted-foreground min-h-[80px]"
          defaultValue="Message"
        />
      </div>

      <div className="flex items-center space-x-2">
        <Badge>Badge</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <div className="flex items-center space-x-1 ml-auto">
           <div className="w-2 h-2 rounded-full bg-primary" />
           <div className="w-2 h-2 rounded-full bg-secondary" />
           <div className="w-3 h-3 border border-primary rounded flex items-center justify-center text-[8px]">✓</div>
           <div className="w-3 h-3 border border-border rounded" />
        </div>
      </div>
    </div>
  );
}

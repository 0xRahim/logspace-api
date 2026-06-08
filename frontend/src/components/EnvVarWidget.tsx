import { Button } from "./ui/Button";

export default function EnvVarWidget() {
  const vars = [
    { key: 'DATABASE_URL', value: '••••••••', type: 'masked' },
    { key: 'NEXT_PUBLIC_API', value: 'https://api.example.com', type: 'text' },
    { key: 'STRIPE_SECRET', value: '••••••••', type: 'masked' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold">Environment Variables</h3>
        <p className="text-xs text-muted-foreground mt-1">Production · 8 variables</p>
      </div>

      <div className="space-y-2">
        {vars.map((v) => (
          <div key={v.key} className="flex items-center justify-between p-3 bg-secondary/30 rounded-md border border-border">
            <span className="text-[10px] font-mono font-bold tracking-tight">{v.key}</span>
            <span className="text-[10px] font-mono text-muted-foreground overflow-hidden text-ellipsis whitespace-nowrap ml-4">
              {v.value}
            </span>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center pt-2">
        <Button variant="secondary" size="sm" className="h-8 text-xs px-4">Edit</Button>
        <Button size="sm" className="h-8 text-xs px-4">Deploy</Button>
      </div>
    </div>
  );
}

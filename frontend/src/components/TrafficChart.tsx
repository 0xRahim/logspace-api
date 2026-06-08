export default function TrafficChart() {
  const data = [
    { month: 'Jan', desktop: 60, mobile: 40 },
    { month: 'Feb', desktop: 80, mobile: 50 },
    { month: 'Mar', desktop: 45, mobile: 70 },
    { month: 'Apr', desktop: 75, mobile: 35 },
    { month: 'May', desktop: 90, mobile: 60 },
    { month: 'Jun', desktop: 65, mobile: 85 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold">Traffic channels</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Monthly desktop and mobile traffic for the last six months—compare volume and mix across...
        </p>
      </div>

      <div className="h-32 flex items-end justify-between px-2">
        {data.map((d) => (
          <div key={d.month} className="flex flex-col items-center space-y-2 group">
            <div className="flex space-x-1">
              <div
                className="w-3 bg-foreground/90 rounded-t-sm"
                style={{ height: `${d.desktop}px` }}
              />
              <div
                className="w-3 bg-foreground/30 rounded-t-sm"
                style={{ height: `${d.mobile}px` }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground uppercase">{d.month}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-center space-x-4">
        <div className="flex items-center space-x-1.5">
          <div className="w-2 h-2 rounded-full bg-foreground" />
          <span className="text-[10px] font-medium">Desktop</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <div className="w-2 h-2 rounded-full bg-foreground/30" />
          <span className="text-[10px] font-medium">Mobile</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 border-t border-border pt-4">
        <div className="text-center">
          <p className="text-[10px] text-muted-foreground uppercase">Desktop</p>
          <p className="text-lg font-bold">1,224</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-muted-foreground uppercase">Mobile</p>
          <p className="text-lg font-bold">860</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-muted-foreground uppercase">Mix Delta</p>
          <p className="text-lg font-bold text-primary">+42%</p>
        </div>
      </div>

      <button className="w-full py-2 bg-primary/20 text-primary text-xs font-semibold rounded-md hover:bg-primary/30 transition">
        View report
      </button>
    </div>
  );
}

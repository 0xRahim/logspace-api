export default function ColorPaletteWidget() {
  const colors = [
    { label: '-backgro..', color: '#09090b' },
    { label: '-foregro..', color: '#ffffff' },
    { label: '-primary', color: '#0d9488' },
    { label: '-seconda..', color: '#27272a' },
    { label: '-muted', color: '#27272a' },
    { label: '-accent', color: '#27272a' },
    { label: '-border', color: '#3f3f46' },
    { label: '-chart-1', color: '#e4e4e7' },
    { label: '-chart-2', color: '#71717a' },
    { label: '-chart-3', color: '#52525b' },
    { label: '-chart-4', color: '#3f3f46' },
    { label: '-chart-5', color: '#27272a' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold">Vega - Inter</h3>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          Designers love packing quirky glyphs into test phrases. This is a preview of the...
        </p>
      </div>

      <div className="grid grid-cols-6 gap-2">
        {colors.map((c, i) => (
          <div key={i} className="space-y-2">
            <div
              className="aspect-square rounded-md border border-white/10"
              style={{ backgroundColor: c.color }}
            />
            <p className="text-[8px] text-muted-foreground truncate">{c.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

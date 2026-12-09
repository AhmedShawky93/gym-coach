interface Point {
  label: string
  value: number
}

interface Props {
  data: Point[]
  height?: number
  unit?: string
  emptyText?: string
}

export function LineChart({ data, height = 180, unit = '', emptyText = 'مفيش بيانات كفاية للرسم' }: Props) {
  if (data.length === 0) {
    return <div className="chart-empty">{emptyText}</div>
  }
  const W = 320
  const H = height
  const padX = 14
  const padY = 22
  const values = data.map((d) => d.value)
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (max - min < 0.5) {
    min = min - 1
    max = max + 1
  }
  const span = max - min
  const x = (i: number) => (data.length === 1 ? W / 2 : padX + (i * (W - padX * 2)) / (data.length - 1))
  const y = (v: number) => padY + (1 - (v - min) / span) * (H - padY * 2)
  const line = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ')
  const area = `${line} L${x(data.length - 1).toFixed(1)},${H - padY} L${x(0).toFixed(1)},${H - padY} Z`
  const last = data[data.length - 1]

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label={`رسم بياني، آخر قيمة ${last.value}${unit}`}>
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((f) => (
          <line
            key={f}
            x1={padX}
            x2={W - padX}
            y1={padY + f * (H - padY * 2)}
            y2={padY + f * (H - padY * 2)}
            stroke="var(--line)"
            strokeWidth="1"
            strokeDasharray={f === 0.5 ? '3 4' : undefined}
          />
        ))}
        <path d={area} fill="url(#areaFill)" />
        <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {data.map((d, i) => (
          <circle key={i} cx={x(i)} cy={y(d.value)} r={i === data.length - 1 ? 4.5 : 2.6} fill={i === data.length - 1 ? 'var(--accent)' : 'var(--accent-soft)'} />
        ))}
        <text x={W - padX} y={padY - 8} textAnchor="end" className="chart-txt">
          {Math.round(max * 10) / 10}{unit}
        </text>
        <text x={W - padX} y={H - 6} textAnchor="end" className="chart-txt">
          {Math.round(min * 10) / 10}{unit}
        </text>
        <text x={padX} y={H - 6} className="chart-txt">{data[0].label}</text>
        {data.length > 1 && (
          <text x={padX + 30} y={H - 6} className="chart-txt">{last.label}</text>
        )}
      </svg>
    </div>
  )
}

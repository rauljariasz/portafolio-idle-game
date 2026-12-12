interface BarProps {
  label: string
  value: number
  max: number
  color: string
  low?: boolean
}

export function Bar({ label, value, max, color, low = false }: BarProps) {
  const percent = Math.round((value / max) * 100)
  return (
    <div className={`bar${low ? ' bar--low' : ''}`}>
      <div className="bar__label">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div
        className="bar__track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div className="bar__fill" style={{ width: `${percent}%`, background: color }} />
      </div>
    </div>
  )
}

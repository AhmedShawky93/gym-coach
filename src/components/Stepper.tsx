import { useEffect, useState } from 'react'
import { IconMinus, IconPlus } from './Icons'

interface Props {
  value: number
  onChange: (v: number) => void
  step: number
  min?: number
  max?: number
  label?: string
  suffix?: string
  decimals?: boolean
}

export function Stepper({ value, onChange, step, min = 0, max = 9999, label, suffix, decimals }: Props) {
  const [text, setText] = useState(String(value))

  useEffect(() => {
    setText(value === 0 ? '' : String(value))
  }, [value])

  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v * 100) / 100))

  const commit = (raw: string) => {
    const n = parseFloat(raw.replace(',', '.'))
    onChange(Number.isFinite(n) ? clamp(n) : min)
  }

  return (
    <div className="stepper">
      {label && <span className="stepper-label">{label}</span>}
      <div className="stepper-row">
        <button
          type="button"
          className="stepper-btn"
          aria-label={`ناقص ${step}`}
          onClick={() => onChange(clamp(value - step))}
        >
          <IconMinus width={18} height={18} />
        </button>
        <input
          className="stepper-input"
          type="text"
          inputMode={decimals ? 'decimal' : 'numeric'}
          value={text}
          placeholder="0"
          onChange={(e) => setText(e.target.value)}
          onBlur={() => commit(text)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          }}
          aria-label={label || 'قيمة'}
        />
        {suffix && <span className="stepper-suffix">{suffix}</span>}
        <button
          type="button"
          className="stepper-btn"
          aria-label={`زايد ${step}`}
          onClick={() => onChange(clamp(value + step))}
        >
          <IconPlus width={18} height={18} />
        </button>
      </div>
    </div>
  )
}

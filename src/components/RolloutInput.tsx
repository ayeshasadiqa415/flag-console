import { useId } from 'react'

interface Props {
  label: string
  value: number
  onChange: (value: number) => void
}

export function RolloutInput({ label, value, onChange }: Props) {
  const id = useId()
  return (
    <div className="rollout">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={value}
        aria-valuetext={`${value}%`}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
      <output htmlFor={id}>{value}%</output>
    </div>
  )
}

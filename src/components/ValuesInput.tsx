import { useState } from 'react'

const parse = (text: string) =>
  text
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

interface Props {
  values: string[]
  onChange: (values: string[]) => void
}

/** Edits a list as comma-separated text. */
export function ValuesInput({ values, onChange }: Props) {
  // The raw text is kept while typing, otherwise a trailing comma would vanish as soon as it is entered.
  const [text, setText] = useState(values.join(', '))
  const shown = parse(text).join() === values.join() ? text : values.join(', ')

  return (
    <input
      className="values"
      aria-label="Values, separated by commas"
      placeholder="Values, separated by commas"
      value={shown}
      onChange={(event) => {
        setText(event.target.value)
        onChange(parse(event.target.value))
      }}
    />
  )
}

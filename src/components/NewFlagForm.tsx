import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAppDispatch, useAppSelector } from '../store'
import { flagCreated } from '../store/flagsSlice'

export const toKey = (name: string) =>
  name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export function NewFlagForm({ onClose }: { onClose: () => void }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const flags = useAppSelector((state) => state.flags.flags)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const key = toKey(name)
  const taken = flags.some((flag) => flag.key === key)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!key || taken) return
    dispatch(flagCreated({ key, name: name.trim(), description: description.trim() }))
    navigate(`/flags/${key}?env=development`)
  }

  return (
    <form className="panel new-flag" onSubmit={submit}>
      <label>
        Name
        <input autoFocus value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label>
        Description
        <input value={description} onChange={(event) => setDescription(event.target.value)} />
      </label>
      <p className={taken ? 'error' : 'muted'} role={taken ? 'alert' : undefined}>
        {taken ? (
          <>
            The key <code>{key}</code> is already used. Choose another name.
          </>
        ) : (
          <>
            Your code will ask for the key {key ? <code>{key}</code> : 'made from the name'}. New flags start switched
            off.
          </>
        )}
      </p>
      <div className="actions">
        <button type="submit" className="primary" disabled={!key || taken}>
          Create flag
        </button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  )
}

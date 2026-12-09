'use client'

import { useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'

type IconName = 'info' | 'copy' | 'trash' | 'pin' | 'locate' | 'reset' | 'check' | 'image'
const paths: Record<IconName, ReactNode> = {
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4m0-4h.01" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
  trash: <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6" />,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
  locate: <><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3" /></>,
  reset: <path d="M3 12a9 9 0 1 1 4 7.5M3 4v8h8" />,
  check: <path d="m5 12 4 4L19 6" />,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
}

function Icon({ name, className = 'size-4 shrink-0' }: { name: IconName; className?: string }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

export type BuildingDetails = {
  name: string; description: string; city: string; neighborhood: string; streetAddress: string;
  buildingNumber: string; postalCode: string; latitude: string; longitude: string; cover: string
}
const sample: BuildingDetails = {
  name: 'مبنى سكني',
  description: 'مبنى سكني يضم فناءً مشتركاً ومكاناً مغطى للدراجات.',
  city: 'Khouribga',
  neighborhood: 'Hay Al Qods',
  streetAddress: 'Njma sidi moumen',
  buildingNumber: '134',
  postalCode: '22500',
  latitude: '32.880000',
  longitude: '-6.900000',
  cover: '/images/residential-hero.webp',
}
const addressFields = [
  { key: 'city', label: 'City', required: true },
  { key: 'neighborhood', label: 'Neighborhood', required: true },
  { key: 'streetAddress', label: 'Street address', required: true, className: 'sm:col-span-2' },
  { key: 'buildingNumber', label: 'Building number' },
  { key: 'postalCode', label: 'Postal code' },
] as const
const surface = 'min-w-0 rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-6'
const control = 'min-h-11 rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-sm text-[#1f2925] disabled:bg-[#f7f8f4] disabled:text-[#5b6961]'
const action = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-center text-sm font-bold disabled:cursor-not-allowed disabled:text-[#5b6961] disabled:bg-[#f7f8f4]'
const outline = `${action} border border-[#7b8c81] text-[#183d35] hover:bg-[#f7f8f4]`
const primary = `${action} bg-[#183d35] text-white hover:bg-[#245f51]`
const muted = 'text-sm leading-relaxed text-[#5b6961]'
const danger = 'text-[#873d2d]'

function Heading({ title, description, id }: { title: string; description: string; id?: string }) {
  return <div><h2 id={id} className="text-lg font-extrabold">{title}</h2><p className={`mt-1 ${muted}`}>{description}</p></div>
}

type FieldProps = {
  id: string; label: string; value: string; onChange: (value: string) => void;
  required?: boolean; optional?: boolean; multiline?: boolean; decimal?: boolean;
  className?: string; hint?: string; error?: string;
}
function Field({ id, label, value, onChange, required, optional, multiline, decimal, className, hint, error }: FieldProps) {
  const props = {
    id, value, required, dir: 'auto' as const,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(event.target.value),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
    className: `${control} mt-2 block w-full min-w-0 ${error ? 'border-[#873d2d]' : ''}`,
  }
  return <div className={className}>
    <label htmlFor={id} className="block text-sm font-bold">{label}{(required || optional) && <span className="font-normal text-[#5b6961]"> ({required ? 'required' : 'optional'})</span>}</label>
    {multiline ? <textarea {...props} rows={3} maxLength={500} className={`${props.className} resize-y`} /> : <input {...props} inputMode={decimal ? 'decimal' : undefined} />}
    {hint && <p id={`${id}-hint`} className={`mt-2 ${muted}`}>{hint}</p>}
    {error && <p id={`${id}-error`} className={`mt-2 text-sm font-semibold ${danger}`}>{error}</p>}
  </div>
}

type Role = 'owner' | 'syndic' | 'resident'
type FieldKey = keyof BuildingDetails

export default function BuildingSettings({
  initialDetails = sample,
  buildingCode = 'SL-KHO-001',
}: { initialDetails?: BuildingDetails; buildingCode?: string } = {}) {
  const prefix = useId()
  const id = (name: string) => `${prefix}-${name}`
  const [saved, setSaved] = useState(initialDetails)
  const [draft, setDraft] = useState(initialDetails)
  const [role, setRole] = useState<Role>('owner')
  const [creator, setCreator] = useState(true)
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({})
  const [status, setStatus] = useState('')
  const [locationError, setLocationError] = useState('')
  const [locating, setLocating] = useState(false)
  const [brokenCover, setBrokenCover] = useState('')
  const [fileName, setFileName] = useState('')
  const [readingCover, setReadingCover] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const fileRequest = useRef(0)
  const codeInput = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const editable = role !== 'resident'
  const dirty = (Object.keys(draft) as FieldKey[]).some((key) => draft[key] !== saved[key])

  function update(key: FieldKey, value: string) {
    setDraft((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => ({ ...previous, [key]: undefined }))
    setStatus('')
  }

  function field(key: FieldKey) {
    return { id: id(key), value: draft[key], onChange: (value: string) => update(key, value), error: errors[key] }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(buildingCode)
      setStatus('Building code copied.')
    } catch {
      codeInput.current?.focus()
      codeInput.current?.select()
      setStatus('Building code selected. Use your keyboard to copy it.')
    }
  }

  function resetFile() {
    fileRequest.current += 1
    setReadingCover(false)
    setFileName('')
    if (fileInput.current) fileInput.current.value = ''
  }

  function chooseCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const request = ++fileRequest.current
    event.target.value = ''
    setReadingCover(false)
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setErrors((previous) => ({ ...previous, cover: 'Choose a JPEG, PNG, or WebP image up to 5 MB.' }))
      return
    }
    const reader = new FileReader()
    setReadingCover(true)
    setErrors((previous) => ({ ...previous, cover: undefined }))
    reader.onload = () => {
      if (request !== fileRequest.current) return
      setReadingCover(false)
      setBrokenCover('')
      setFileName(file.name)
      update('cover', String(reader.result))
    }
    reader.onerror = () => {
      if (request !== fileRequest.current) return
      setReadingCover(false)
      setErrors((previous) => ({ ...previous, cover: 'This image could not be opened.' }))
    }
    reader.readAsDataURL(file)
  }

  function setCoordinates(latitude: string, longitude: string) {
    setDraft((previous) => ({ ...previous, latitude, longitude }))
    setErrors((previous) => ({ ...previous, latitude: undefined, longitude: undefined }))
    setLocationError('')
    setStatus('')
  }

  function locate() {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is unavailable. Enter the coordinates manually.')
      return
    }
    setLocating(true)
    setLocationError('')
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setCoordinates(coords.latitude.toFixed(6), coords.longitude.toFixed(6))
      setLocating(false)
      setStatus('Current coordinates added to the form.')
    }, () => {
      setLocationError('Could not get your location. Check your permissions or enter the coordinates manually.')
      setLocating(false)
    }, { timeout: 10000 })
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editable || readingCover || locating) return
    const next = { ...draft }
    const nextErrors: Partial<Record<FieldKey, string>> = {}
    for (const key of Object.keys(next) as FieldKey[]) next[key] = next[key].trim()
    for (const item of [{ key: 'name' as const, label: 'Building name', required: true }, ...addressFields]) {
      if ('required' in item && !next[item.key]) nextErrors[item.key] = `${item.label} is required.`
    }
    for (const [key, bound, other] of [['latitude', 90, 'longitude'], ['longitude', 180, 'latitude']] as const) {
      if (!next[key] && next[other]) nextErrors[key] = 'Enter both coordinates or leave both empty.'
      if (next[key] && (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(next[key]) || Math.abs(Number(next[key])) > bound)) {
        nextErrors[key] = `Enter a number between −${bound} and ${bound}.`
      }
    }
    setErrors(nextErrors)
    const first = Object.keys(nextErrors)[0]
    if (first) {
      setStatus('')
      document.getElementById(id(first))?.focus()
      return
    }
    setSaved(next)
    setDraft(next)
    setStatus('Changes saved in this preview.')
  }

  function discard() {
    setDraft(saved)
    setErrors({})
    setLocationError('')
    resetFile()
    setStatus('Unsaved changes discarded.')
  }

  return (
    <section aria-labelledby={id('title')} className="min-w-0 bg-[#f7f8f4] px-4 py-6 text-[#183d35] [font-family:Manrope,'Noto_Sans_Arabic',sans-serif] sm:px-6 sm:py-8 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-[#245f51]">
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 id={id('title')} className="text-2xl leading-snug font-extrabold sm:text-3xl">Building settings</h1>
            <p className={`mt-2 ${muted}`}>Manage your building&apos;s details and address.</p>
          </div>
          <div>
            <label htmlFor={id('role')} className="block text-sm font-semibold text-[#5b6961]">Preview role</label>
            <select id={id('role')} value={role} onChange={(event) => { setRole(event.target.value as Role); setStatus('') }} className={`${control} mt-2 w-40 cursor-pointer font-bold`}>
              <option value="owner">Owner</option><option value="syndic">Syndic</option><option value="resident">Resident</option>
            </select>
            <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={creator} onChange={(event) => setCreator(event.target.checked)} className="size-4 accent-[#183d35]" /> I created this building
            </label>
          </div>
        </div>
        <p className={`flex items-start gap-2 ${muted}`}><Icon name="info" className="mt-0.5 size-4 shrink-0" /> UI prototype with mock roles and local changes. Real permissions must be enforced by the backend.</p>
        {!editable && <p className={`text-sm font-semibold ${danger}`}>Residents can view these settings but cannot edit them.</p>}
        <form className="space-y-5" onSubmit={save} noValidate>
          <section aria-labelledby={id('general')} className={surface}>
            <div className="flex flex-wrap items-start justify-between gap-5">
              <Heading id={id('general')} title="General information" description="The details that help people recognize your building." />
              <div className="w-full sm:w-auto">
                <label htmlFor={id('code')} className="block text-sm font-semibold text-[#5b6961]">Building code</label>
                <div className="mt-1 flex items-center gap-2">
                  <input ref={codeInput} id={id('code')} readOnly value={buildingCode} className="min-h-11 w-36 max-w-full rounded-lg border border-[#dce5dd] bg-[#f7f8f4] px-3 font-mono text-sm" />
                  <button type="button" onClick={copyCode} aria-label="Copy building code" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-[#7b8c81] text-[#245f51] hover:bg-[#f7f8f4]"><Icon name="copy" /></button>
                </div>
              </div>
            </div>
            <fieldset disabled={!editable} className="min-w-0">
              <legend className="sr-only">Building details</legend>
              <div className="mt-6 grid items-center gap-5 border-y border-[#dce5dd] py-5 md:grid-cols-2">
                <div className="overflow-hidden rounded-xl border border-[#dce5dd] bg-[#f7f8f4]">
                  {draft.cover && brokenCover !== draft.cover
                    ? <img src={draft.cover} alt={`Cover of ${draft.name || saved.name}`} onError={() => setBrokenCover(draft.cover)} className="aspect-video w-full object-cover" />
                    : <div className={`flex aspect-video flex-col items-center justify-center gap-2 ${muted}`}><Icon name="image" className="size-6" />{draft.cover ? 'Cover image unavailable' : 'No cover image'}</div>}
                </div>
                <div className="min-w-0">
                  <label htmlFor={id('cover')} className="text-sm font-bold">Cover image <span className="font-normal text-[#5b6961]">(optional)</span></label>
                  <p id={id('cover-hint')} className={`mt-2 ${muted}`}>Choose a JPEG, PNG, or WebP image up to 5 MB. Selecting another image replaces the current cover. Nothing is uploaded.</p>
                  <input id={id('cover')} ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseCover} aria-invalid={!!errors.cover} aria-describedby={`${id('cover-hint')}${errors.cover ? ` ${id('cover-error')}` : ''}`} className="mt-3 block min-h-11 w-full min-w-0 rounded-lg text-sm text-[#5b6961] file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-xl file:border file:border-[#7b8c81] file:bg-white file:px-3 file:text-sm file:font-bold file:text-[#183d35] disabled:file:cursor-not-allowed" />
                  {errors.cover && <p id={id('cover-error')} role="alert" className={`mt-2 text-sm font-semibold ${danger}`}>{errors.cover}</p>}
                  {fileName && <p className={`mt-2 wrap-anywhere ${muted}`}>Selected: {fileName}</p>}
                  {draft.cover && editable && <button type="button" onClick={() => { resetFile(); update('cover', '') }} className={`mt-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-1 text-sm font-bold hover:underline ${danger}`}><Icon name="trash" />Remove cover</button>}
                </div>
              </div>
              <Field {...field('name')} label="Building name" required className="mt-5" />
              <Field {...field('description')} label="Description" optional multiline className="mt-5" hint="A short introduction to your building. Up to 500 characters." />
            </fieldset>
          </section>
          <fieldset disabled={!editable} className={surface}>
            <legend className="sr-only">Building address</legend>
            <Heading title="Building address" description="Keep your building's address clear and up to date." />
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {addressFields.map(({ key, label, ...item }) => <Field key={key} {...field(key)} label={label} className={'className' in item ? item.className : undefined} required={'required' in item} optional={!('required' in item)} />)}
            </div>
          </fieldset>
          <fieldset disabled={!editable} className={surface}>
            <legend className="sr-only">Geographic location</legend>
            <div className="flex items-start justify-between gap-3">
              <Heading title="Geographic location" description="Optional coordinates to help locate your building." />
              <Icon name="pin" className="mt-1 size-5 shrink-0 text-[#245f51]" />
            </div>
            <p className={`mt-4 rounded-xl bg-[#f7f8f4] px-4 py-3 ${muted}`}>Be physically at the building before using your current location. You can also enter the coordinates manually. Add both coordinates, or leave both empty.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" disabled={locating} onClick={locate} className={outline}><Icon name="locate" />{locating ? 'Getting location…' : 'Use my current location'}</button>
              <button type="button" disabled={locating || (!draft.latitude && !draft.longitude)} onClick={() => setCoordinates('', '')} className={`${action} text-[#245f51] hover:bg-[#f7f8f4]`}>Clear coordinates</button>
            </div>
            {locationError && <p role="alert" className={`mt-2 text-sm font-semibold ${danger}`}>{locationError}</p>}
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Field {...field('latitude')} label="Latitude" decimal />
              <Field {...field('longitude')} label="Longitude" decimal />
            </div>
          </fieldset>
          <div className={`${surface} flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between`}>
            <p className={muted}>You can update these details again later.<br />Changes stay in this preview until you refresh.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" disabled={!editable || locating || (!dirty && !readingCover && !Object.values(errors).some(Boolean))} onClick={discard} className={outline}><Icon name="reset" />Discard changes</button>
              <button type="submit" disabled={!editable || locating || readingCover} className={primary}><Icon name="check" />Save changes</button>
            </div>
          </div>
        </form>
        <section aria-labelledby={id('danger-title')} className="rounded-2xl border border-[#d9b6aa] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl">
              <h2 id={id('danger-title')} className={`text-lg font-extrabold ${danger}`}>Danger zone</h2>
              <p className={`mt-2 ${muted}`}>Deleting a building would permanently remove its workspace and associated records. Only the person who created this building can delete it.</p>
            </div>
            {creator && <button type="button" onClick={() => dialog.current?.showModal()} className={`${action} border border-[#873d2d] ${danger} hover:bg-[#fbf1ed]`}><Icon name="trash" />Delete building</button>}
          </div>
        </section>
        <div role="status" className={status ? 'pointer-events-none fixed right-4 bottom-4 left-4 z-30 rounded-xl border border-[#dce5dd] bg-white p-4 text-sm font-semibold shadow-lg sm:left-auto sm:max-w-sm' : 'sr-only'}>{status}</div>
      </div>
      <dialog ref={dialog} aria-labelledby={id('delete-title')} aria-describedby={id('delete-description')} className="m-auto max-h-[85dvh] w-11/12 max-w-lg overflow-y-auto rounded-2xl border border-[#dce5dd] bg-white p-5 text-[#183d35] shadow-xl backdrop:bg-[#1f2925]/45 sm:p-6">
        <div className={`mb-4 grid size-11 place-items-center rounded-xl bg-[#fbf1ed] ${danger}`}><Icon name="trash" className="size-5" /></div>
        <h2 id={id('delete-title')} className="text-xl font-extrabold">Delete this building?</h2>
        <p id={id('delete-description')} className={`mt-3 ${muted}`}>In the final app, this would permanently delete <bdi className="font-bold text-[#1f2925]">{saved.name}</bdi> and its associated records. This prototype will not delete anything.</p>
        <form method="dialog" className="mt-6 flex flex-col-reverse gap-3 border-t border-[#dce5dd] pt-4 sm:flex-row sm:justify-end">
          <button autoFocus className={outline}>Cancel</button>
          <button type="button" className={`${action} bg-[#873d2d] text-white hover:bg-[#6f3024]`} onClick={() => { dialog.current?.close(); setStatus('Prototype action confirmed. Nothing was deleted.') }}>Confirm prototype action</button>
        </form>
      </dialog>
    </section>
  )
}

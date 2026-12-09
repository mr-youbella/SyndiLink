'use client';

import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Building2, House, ChevronRight, MapPin, Layers, Wallet, ImagePlus, LocateFixed, Plus, Trash2, DoorOpen, ClipboardList, Check } from 'lucide-react';

const card = 'rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-7';
const input = 'mt-2 min-h-12 w-full rounded-xl border border-[#7b8c81] bg-white px-3.5 py-3 text-sm placeholder:text-[#68766e]';
const button = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#7b8c81] bg-white px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#eef4ee] disabled:cursor-not-allowed disabled:opacity-60';
const muted = 'text-sm text-[#5b6961]';
const sections = [
  { id: 'details', nav: 'Building details', title: 'Building details', note: 'Give your building a name your community will recognize.', Icon: Building2 },
  { id: 'location', nav: 'Location', title: 'Building location', note: 'Help your community find the right address.', Icon: MapPin },
  { id: 'structure', nav: 'Floors & apartments', title: 'Building structure', note: 'Map out the floors and apartments in your building.', Icon: Layers },
  { id: 'contribution', nav: 'Monthly contribution', title: 'Monthly contribution', note: 'Set the monthly contribution for each apartment.', Icon: Wallet },
];
const initial = { name: '', description: '', city: '', neighborhood: '', street: '', number: '', postal: '', lat: '', lng: '', fee: '' };
const ground = [{ id: 0, units: ['01', '02'] }];
const floorName = (i: number) => i === 0 ? 'Ground floor' : `Floor ${i}`;
const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'MAD', currencyDisplay: 'code' });

function Field({ label, suffix, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; suffix?: string }) {
  return <label className="block min-w-0 text-sm font-bold">{label} {props.required ? <span className="text-[#873d2d]">*</span> : <span className="ml-1 font-medium text-[#5b6961]">Optional</span>}
    <span className="relative block"><input {...props} className={`${input} ${suffix ? 'pr-16' : ''}`} />{suffix && <span className="pointer-events-none absolute right-4 top-6 text-[#5b6961]">{suffix}</span>}</span>
  </label>;
}

function Section({ index, children }: { index: number; children: ReactNode }) {
  const { id, title, note, Icon } = sections[index];
  return <section id={id} aria-labelledby={`${id}-title`} className={card}>
    <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eaf0e8] text-[#183d35]"><Icon size={20} aria-hidden /></span>
      <div><h2 id={`${id}-title`} className="text-lg font-extrabold text-[#183d35]">{title}</h2><p className={muted}>{note}</p></div>
      {index === 2 && <span className="ml-auto hidden rounded-full bg-[#eef4ee] px-3 py-1 text-xs font-bold sm:block">Required</span>}
    </div>
    <div className="mt-6">{children}</div>
  </section>;
}

export default function CreateBuildingForm() {
  const [data, setData] = useState(initial);
  const [role, setRole] = useState('Owner');
  const [floors, setFloors] = useState(ground);
  const [active, setActive] = useState('details');
  const [photo, setPhoto] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [imageError, setImageError] = useState('');
  const [gps, setGps] = useState('');
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const nextId = useRef(1);
  useEffect(() => {
    if (!photo) { setUrl(''); return; }
    const preview = URL.createObjectURL(photo);
    setUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [photo]);

  const bind = (key: keyof typeof initial) => ({ value: data[key], onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setData(previous => ({ ...previous, [key]: event.target.value })); setMessage('');
  } });
  const count = floors.reduce((sum, floor) => sum + floor.units.length, 0);
  const total = data.fee !== '' && Number(data.fee) >= 0 ? money.format(Number(data.fee) * count) : '—';
  const updateUnits = (id: number, units: string[]) => { setMessage(''); setFloors(items => items.map(f => f.id === id ? { ...f, units } : f)); };
  const resize = (index: number, units: string[], size: number) => {
    const taken = new Set(floors.flatMap(f => f.units).map(unit => unit.trim().toLowerCase()));
    const result = units.slice(0, size);
    let cursor = 1;
    while (result.length < size) {
      const candidate = `${index || ''}${String(cursor++).padStart(2, '0')}`;
      if (!taken.has(candidate)) result.push(candidate);
    }
    return result;
  };
  function locate() {
    if (!navigator.geolocation) { setGps('Location detection is unavailable. Enter the coordinates manually.'); return; }
    setLocating(true); setGps('Finding your location…');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setData(previous => ({ ...previous, lat: coords.latitude.toFixed(6), lng: coords.longitude.toFixed(6) }));
      setLocating(false); setGps('Coordinates added.');
    }, () => { setLocating(false); setGps('Could not detect your location. Enter the coordinates manually.'); }, { timeout: 10000 });
  }


  return <>
    <a
      href="#main-content"
      className="absolute top-0 left-4 z-50 -translate-y-full rounded-lg bg-[#183d35] px-4 py-3 text-white focus:translate-y-2"
    >
      Skip to building setup
    </a>

    {/* Header */}
    <header className="border-b border-[#dce5dd] bg-white">
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        <div className="flex items-center gap-1 text-2xl font-extrabold tracking-tighter text-[#183d35]">
          <span className="relative grid size-[42px] place-items-center">
            <Building2 size={26} aria-hidden />
            <img
              src="/images/syndilink-logo.svg"
              width={42}
              height={42}
              alt=""
              className="absolute inset-0 bg-white"
              onError={e => {
                e.currentTarget.hidden = true;
              }}
            />
          </span>

          <span>
            Syndi<span className="text-[#245f51]">Link</span>
          </span>
        </div>

        <span className={`hidden font-semibold sm:block ${muted}`}>
          Residential building management
        </span>
      </div>
    </header>

    {/* Main */}
    <main
      id="main-content"
      className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-8 sm:pt-9"
    >
      {/* Breadcrumb */}
      <p className={`flex items-center gap-2 font-semibold ${muted}`}>
        <House size={14} aria-hidden />
        Building setup
        <ChevronRight size={14} aria-hidden />
        <span className="text-[#183d35]">Create building</span>
      </p>

      {/* Page title */}
      <div className="mt-6 flex items-start gap-4">
        <span className="hidden size-14 shrink-0 place-items-center rounded-2xl bg-[#183d35] text-white sm:grid">
          <Building2 size={27} aria-hidden />
        </span>

        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#183d35] sm:text-4xl">
            Create your building
          </h1>

          <p className={`mt-2 ${muted}`}>
            Add the essentials, organize your floors, and review your building before finishing.
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Building setup sections"
        className="mt-7 flex flex-wrap gap-2"
      >
        {sections.map(({ id, nav }, index) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id ? 'location' : undefined}
            onClick={() => setActive(id)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm font-bold ${
              active === id
                ? 'border-[#183d35] bg-[#183d35] text-white'
                : 'border-[#dce5dd] bg-white text-[#183d35] hover:bg-[#eaf0e8]'
            }`}
          >
            <span
              className={`grid size-6 place-items-center rounded-full text-xs ${
                active === id ? 'bg-white/15' : 'bg-[#eaf0e8]'
              }`}
            >
              0{index + 1}
            </span>

            {nav}
          </a>
        ))}
      </nav>

      {/* Content layout */}
      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_350px]">

        {/* Form */}
        <form
          className="min-w-0 space-y-6"
          onSubmit={e => {
            e.preventDefault();

            const units = floors.flatMap(f =>
              f.units.map(u => u.trim().toLowerCase())
            );

            if (![data.name, data.city, data.neighborhood, data.street].every(v => v.trim())) {
              setMessage('Enter a name, city, neighborhood, and street address.');
              return;
            }

            if (!units.length || units.some(u => !u) || new Set(units).size !== units.length) {
              setMessage('Add at least one apartment and give each apartment a unique number.');
              return;
            }

            if (Boolean(data.lat) !== Boolean(data.lng)) {
              setMessage('Enter both GPS coordinates or leave both blank.');
              return;
            }

            setMessage('Building details validated for this session. Nothing was saved to a server.');
          }}
        >

          {/* Section 1: Building details */}
          <Section index={0}>
            <div className="space-y-5">

              <Field
                label="Building name"
                required
                maxLength={120}
                autoComplete="organization"
                placeholder="e.g. Résidence Les Oliviers"
                {...bind('name')}
              />

              {/* Role */}
              <fieldset>
                <legend className="text-sm font-bold">
                  Your role <span className="text-[#873d2d]">*</span>
                </legend>

                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {[
                    ['Owner', 'I own and manage this building.'],
                    ['Syndic', 'I manage it for the community.']
                  ].map(([title, note]) => (
                    <label
                      key={title}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                        role === title
                          ? 'border-[#245f51] bg-[#eef4ee]'
                          : 'border-[#dce5dd]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={title}
                        checked={role === title}
                        onChange={() => {
                          setRole(title);
                          setMessage('');
                        }}
                        className="mt-0.5 size-5 shrink-0 accent-[#183d35]"
                      />

                      <span>
                        <strong className="block text-sm text-[#183d35]">
                          {title}
                        </strong>
                        <span className={muted}>{note}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Description */}
              <label className="block text-sm font-bold">
                Description
                <span className={`ml-1 font-medium ${muted}`}>Optional</span>

                <textarea
                  rows={3}
                  maxLength={1500}
                  placeholder="A few words about the building or its community."
                  className={input}
                  {...bind('description')}
                />
              </label>

              {/* Building cover */}
              <div>
                <p className="text-sm font-bold">
                  Building cover
                  <span className={`ml-1 font-medium ${muted}`}>Optional</span>
                </p>

                <input
                  ref={fileRef}
                  type="file"
                  hidden
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Choose building cover image"
                  onChange={e => {
                    const file = e.currentTarget.files?.[0];
                    e.currentTarget.value = '';

                    if (!file) return;

                    if (
                      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
                      file.size > 5 * 1024 * 1024
                    ) {
                      setImageError('Choose a JPEG, PNG, or WebP image up to 5 MB.');
                      return;
                    }

                    setImageError('');
                    setPhoto(file);
                  }}
                />

                <div className="mt-2 flex flex-col items-center gap-3 rounded-xl border border-dashed border-[#9caf9f] bg-[#f7f8f4] px-4 py-6 text-center">

                  {url ? (
                    <img
                      src={url}
                      alt="Building cover preview"
                      className="max-h-48 rounded-lg object-contain"
                      onError={() => {
                        setPhoto(null);
                        setImageError('This image could not be displayed.');
                      }}
                    />
                  ) : (
                    <span className="grid size-11 place-items-center rounded-xl bg-[#eaf0e8] text-[#183d35]">
                      <ImagePlus size={22} aria-hidden />
                    </span>
                  )}

                  <div className="min-w-0">
                    <p className="break-all text-sm font-bold">
                      {photo?.name || 'A familiar view of your building'}
                    </p>

                    <p className={muted}>
                      JPEG, PNG, or WebP · up to 5 MB
                    </p>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      className={button}
                      onClick={() => fileRef.current?.click()}
                    >
                      <ImagePlus size={16} aria-hidden />
                      {photo ? 'Replace image' : 'Choose image'}
                    </button>

                    {photo && (
                      <button
                        type="button"
                        className={button}
                        onClick={() => {
                          setPhoto(null);
                          setImageError('');
                        }}
                      >
                        Remove image
                      </button>
                    )}
                  </div>

                  {imageError && (
                    <p role="alert" className="text-sm text-[#873d2d]">
                      {imageError}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Section>

          {/* Section 2: Location */}
          <Section index={1}>
            <div className="grid gap-5 sm:grid-cols-2">

              <Field
                label="City"
                required
                list="cities"
                autoComplete="address-level2"
                placeholder="Select or enter a city"
                {...bind('city')}
              />

              <datalist id="cities">
                {[
                  'Casablanca', 'Rabat', 'Marrakech', 'Tanger',
                  'Fès', 'Agadir', 'Khouribga', 'Meknès',
                  'Oujda', 'Salé', 'Tétouan'
                ].map(city => (
                  <option key={city} value={city} />
                ))}
              </datalist>

              <Field
                label="Neighborhood"
                required
                maxLength={120}
                autoComplete="address-level3"
                placeholder="e.g. Hay Al Qods"
                {...bind('neighborhood')}
              />

              <div className="sm:col-span-2">
                <Field
                  label="Street address"
                  required
                  maxLength={200}
                  autoComplete="street-address"
                  placeholder="e.g. Avenue Mohammed VI"
                  {...bind('street')}
                />
              </div>

              <Field
                label="Building number"
                maxLength={30}
                placeholder="e.g. 24B"
                {...bind('number')}
              />

              <Field
                label="Postal code"
                maxLength={20}
                autoComplete="postal-code"
                placeholder="e.g. 25000"
                {...bind('postal')}
              />

              {/* GPS */}
              <div className="rounded-xl border border-[#dce5dd] bg-[#f7f8f4] p-4 sm:col-span-2">
                <p className="text-sm font-bold">
                  GPS coordinates
                  <span className={`ml-1 font-medium ${muted}`}>Optional</span>
                </p>

                <p className={`mt-1 ${muted}`}>
                  Use location detection while you’re physically at the building, or enter its coordinates manually.
                </p>

                <button
                  type="button"
                  className={`mt-4 ${button}`}
                  disabled={locating}
                  onClick={locate}
                >
                  <LocateFixed size={16} aria-hidden />
                  Use my current location
                </button>

                <p role="status" className={muted}>{gps}</p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Latitude"
                    type="number"
                    min={-90}
                    max={90}
                    step="any"
                    placeholder="33.573110"
                    {...bind('lat')}
                  />

                  <Field
                    label="Longitude"
                    type="number"
                    min={-180}
                    max={180}
                    step="any"
                    placeholder="-7.589843"
                    {...bind('lng')}
                  />
                </div>
              </div>
            </div>
          </Section>

          {/* Section 3: Floors and apartments */}
          <Section index={2}>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7f8f4] px-4 py-3 text-sm">
              <strong>
                {floors.length} {floors.length === 1 ? 'floor' : 'floors'}
                {' · '}
                {count} {count === 1 ? 'apartment' : 'apartments'}
              </strong>

              <span className={muted}>Ground floor included</span>
            </div>

            <div className="mt-5 space-y-5">
              {floors.map((floor, index) => (
                <fieldset
                  key={floor.id}
                  className="min-w-0 rounded-xl border border-[#dce5dd] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">

                    <div>
                      <h3 className="mb-3 font-extrabold text-[#183d35]">
                        {floorName(index)}
                      </h3>

                      <label className="text-sm font-bold">
                        Apartment count
                        <span className="sr-only">
                          {' '}on {floorName(index)}
                        </span>

                        <select
                          className="mt-2 block min-h-11 w-28 rounded-lg border border-[#7b8c81] bg-white px-3 text-sm"
                          value={floor.units.length}
                          onChange={e =>
                            updateUnits(
                              floor.id,
                              resize(index, floor.units, Number(e.target.value))
                            )
                          }
                        >
                          {Array.from({ length: 31 }, (_, n) => (
                            <option key={n}>{n}</option>
                          ))}
                        </select>
                      </label>
                    </div>

                    {index > 0 && (
                      <button
                        type="button"
                        className={button}
                        onClick={() => {
                          setFloors(items =>
                            items.filter(f => f.id !== floor.id)
                          );
                          setMessage('');
                        }}
                      >
                        <Trash2 size={16} aria-hidden />
                        Remove floor
                      </button>
                    )}
                  </div>

                  {/* Apartments */}
                  {floor.units.length > 0 && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {floor.units.map((unit, j) => (
                        <div
                          key={j}
                          className="flex min-w-0 items-center gap-1"
                        >
                          <label className="relative min-w-0 flex-1">
                            <span className="sr-only">
                              Apartment {j + 1} on {floorName(index)}
                            </span>

                            <DoorOpen
                              size={16}
                              aria-hidden
                              className="pointer-events-none absolute top-3.5 left-3 text-[#5b6961]"
                            />

                            <input
                              required
                              maxLength={20}
                              className="min-h-11 w-full rounded-lg border border-[#7b8c81] py-2 pr-2 pl-9 text-sm font-semibold"
                              value={unit}
                              onChange={e =>
                                updateUnits(
                                  floor.id,
                                  floor.units.map((u, n) =>
                                    n === j ? e.target.value : u
                                  )
                                )
                              }
                            />
                          </label>

                          <button
                            type="button"
                            aria-label={`Remove apartment ${unit || j + 1} from ${floorName(index)}`}
                            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-[#873d2d] hover:bg-[#fff3ef]"
                            onClick={() =>
                              updateUnits(
                                floor.id,
                                floor.units.filter((_, n) => j !== n)
                              )
                            }
                          >
                            <Trash2 size={16} aria-hidden />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </fieldset>
              ))}
            </div>

            {/* Add floor */}
            <button
              type="button"
              className={`mt-5 w-full border-dashed ${button}`}
              disabled={floors.length >= 20}
              onClick={() => {
                const id = nextId.current++;
                setFloors([
                  ...floors,
                  { id, units: resize(floors.length, [], 2) }
                ]);
                setMessage('');
              }}
            >
              <Plus size={18} aria-hidden />
              Add another floor
            </button>

            <p className={`mt-3 ${muted}`}>
              Up to 20 floors, including the ground floor, and 30 apartments per floor. All apartment numbers must be unique.
            </p>
          </Section>

          {/* Section 4: Monthly contribution */}
          <Section index={3}>
            <div className="grid items-start gap-5 sm:grid-cols-2">

              <Field
                label="Monthly fee per apartment"
                type="number"
                min={0}
                step="0.01"
                placeholder="e.g. 250"
                suffix="MAD"
                required
                {...bind('fee')}
              />

              <div className="rounded-xl border border-[#c2d3c5] bg-[#eef4ee] p-4">
                <p className="text-sm font-bold">
                  Expected monthly collection
                </p>

                <output className="block text-2xl font-extrabold text-[#183d35]">
                  {total}
                </output>

                <p className={muted}>
                  {total === '—'
                    ? 'Enter the monthly fee to see the expected collection.'
                    : `Monthly fee × ${count} ${count === 1 ? 'apartment' : 'apartments'}.`}
                </p>
              </div>
            </div>
          </Section>

          {/* Form actions */}
          <div className={card}>
            {message && (
              <p
                role="status"
                className="mb-4 rounded-xl bg-[#eef4ee] p-3 text-sm font-semibold"
              >
                {message}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className={muted}>
                This frontend demo does not save your details.
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={button}
                  onClick={() => dialog.current?.showModal()}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-[#183d35] px-5 text-sm font-bold text-white hover:bg-[#245f51]"
                >
                  <Check size={17} aria-hidden />
                  Create Building
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Sidebar */}
        <aside
          aria-label="Building summary and structure"
          className="min-w-0 space-y-5 lg:sticky lg:top-6"
        >

          {/* Building summary */}
          <section className="overflow-hidden rounded-2xl border border-[#dce5dd] bg-white">
            <div className="bg-[#183d35] p-5 text-white sm:p-6">

              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-extrabold">
                  Building summary
                </h2>
                <ClipboardList size={18} aria-hidden />
              </div>

              <p className="mt-4 break-words text-xl font-extrabold">
                {data.name.trim() || 'Your new building'}
              </p>

              <p className="mt-1 flex items-start gap-1.5 text-sm text-[#e1eee5]">
                <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden />

                <span className="min-w-0 break-words">
                  {[
                    data.street,
                    data.neighborhood,
                    data.city
                  ].filter(v => v.trim()).join(', ') || 'Add your building’s location'}
                </span>
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <span className="rounded-full bg-[#eef4ee] px-3 py-1 text-xs font-bold text-[#183d35]">
                {role}
              </span>

              <dl className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <dt className={muted}>Total floors</dt>
                  <dd className="text-lg font-extrabold">
                    {floors.length}
                  </dd>
                </div>

                <div className="border-l border-[#dce5dd] pl-5">
                  <dt className={muted}>Apartments</dt>
                  <dd className="text-lg font-extrabold">
                    {count}
                  </dd>
                </div>

                <div className="col-span-2 mt-2 border-t border-[#dce5dd] pt-4">
                  <dt className={muted}>Monthly collection</dt>
                  <dd className="break-words text-xl font-extrabold text-[#183d35]">
                    {total}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Building structure */}
          <section className="rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-6">

            <div className="flex items-center justify-between gap-3 text-[#183d35]">
              <h2 className="text-sm font-extrabold">
                Your building, at a glance
              </h2>
              <Layers size={18} aria-hidden />
            </div>

            <p className={`mt-1 ${muted}`}>
              Apartment numbers update as you edit.
            </p>

            <div
              tabIndex={0}
              role="region"
              aria-label="Building layout"
              className="mt-5 max-h-96 overflow-y-auto rounded-xl border border-[#dce5dd]"
            >
              {floors.slice().reverse().map((floor, index) => (
                <div
                  key={floor.id}
                  className="border-b border-[#dce5dd] last:border-b-0"
                >
                  <div className="flex items-center justify-between gap-3 bg-[#f7f8f4] px-3 py-2">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#183d35]">
                      <Layers size={14} aria-hidden />
                      {floorName(floors.length - 1 - index)}
                    </h3>

                    <span className="text-xs font-bold">
                      {floor.units.length} apts
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 p-3">
                    {floor.units.length ? (
                      floor.units.map((unit, j) => (
                        <span
                          key={j}
                          className="max-w-full break-all rounded-lg border border-[#dce5dd] bg-[#eef4ee] px-2.5 py-1 text-xs font-bold"
                        >
                          {unit.trim() || '—'}
                        </span>
                      ))
                    ) : (
                      <span className={muted}>No apartments</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </main>

    {/* Footer */}
    <footer className={`border-t border-[#dce5dd] px-4 py-6 text-center ${muted}`}>
      SyndiLink · Residential building management
    </footer>

    {/* Discard confirmation dialog */}
    <dialog
      ref={dialog}
      aria-labelledby="discard-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#dce5dd] bg-white p-6 backdrop:bg-[#183d35]/50"
    >
      <h2
        id="discard-title"
        className="text-lg font-extrabold text-[#183d35]"
      >
        Discard building details?
      </h2>

      <p className={`mt-2 ${muted}`}>
        This will clear the form and reset the building layout.
      </p>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          autoFocus
          className={button}
          onClick={() => dialog.current?.close()}
        >
          Keep editing
        </button>

        <button
          type="button"
          className={button}
          onClick={() => {
            setData(initial);
            setRole('Owner');
            setFloors(ground);
            setPhoto(null);
            setImageError('');
            setGps('');
            setMessage('');
            setActive('details');
            dialog.current?.close();
          }}
        >
          Discard details
        </button>
      </div>
    </dialog>
  </>;
}

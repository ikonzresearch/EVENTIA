'use client'

import { useActionState } from 'react'
import { saveOrganizerEventAction, type EventFormState } from '@/app/organizer/events/actions'
import { cameroonRegions, categories, cities } from '@/lib/catalog-data'

export type OrganizerEventFormData = {
  id: string
  slug: string
  organizationId: string
  organizationName: string
  title: string
  summary: string
  description: string
  category: string
  city: string
  region: string
  venue: string
  startsAt: string
  endsAt: string | null
  capacity: number | null
  coverImagePath: string | null
  coverImageUrl: string | null
  ticketTiers: {
    name: string
    description: string
    price: number
    capacity: number
  }[]
}

function localDateTime(value: string | null | undefined) {
  if (!value) return ''
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Africa/Douala',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(value))
  return parts.replace(' ', 'T')
}

export function EventEditorForm({
  organizations,
  initialEvent,
}: {
  organizations: { id: string, name: string }[]
  initialEvent?: OrganizerEventFormData
}) {
  const [state, formAction, pending] = useActionState<EventFormState, FormData>(saveOrganizerEventAction, {})
  const tiers = initialEvent?.ticketTiers ?? []
  const initialRegion = initialEvent?.region ?? ''
  const regionIsListed = cameroonRegions.some((region) => region.name === initialRegion)
  const defaultTiers = [
    { name: 'General admission', description: '', price: '', capacity: '100' },
    { name: 'VIP', description: '', price: '', capacity: '' },
    { name: 'Early access', description: '', price: '', capacity: '' },
  ]

  return <form className="portal-form organizer-event-form" action={formAction}>
    {initialEvent && <>
      <input type="hidden" name="eventId" value={initialEvent.id} />
      <input type="hidden" name="eventSlug" value={initialEvent.slug} />
    </>}
    {organizations.length === 1 || initialEvent
      ? <><input type="hidden" name="organizationId" value={initialEvent?.organizationId ?? organizations[0].id} /><label>Organizer account<input value={initialEvent?.organizationName ?? organizations[0].name} readOnly /></label></>
      : <label htmlFor="event-organization">Organizer account<select id="event-organization" name="organizationId" required defaultValue=""><option value="" disabled>Choose an organizer</option>{organizations.map((organization) => <option key={organization.id} value={organization.id}>{organization.name}</option>)}</select></label>}

    <label htmlFor="event-title">Event title<input id="event-title" name="title" minLength={3} maxLength={160} defaultValue={initialEvent?.title} required /></label>
    <label htmlFor="event-summary">Short summary <span className="event-form-help">(optional, up to 300 characters)</span><input id="event-summary" name="summary" maxLength={300} defaultValue={initialEvent?.summary} /></label>
    <label htmlFor="event-description">Event description<textarea id="event-description" name="description" rows={6} minLength={20} maxLength={10000} defaultValue={initialEvent?.description} required /></label>

    <div className="form-row">
      <label htmlFor="event-category">Category<select id="event-category" name="category" required defaultValue={initialEvent?.category ?? ''}><option value="" disabled>Choose a category</option>{categories.map((category) => <option key={category.slug} value={category.name}>{category.name}</option>)}</select></label>
      <label htmlFor="event-region">Cameroon region<select id="event-region" name="region" required defaultValue={initialRegion ? regionIsListed ? initialRegion : 'other' : ''}><option value="" disabled>Choose a region</option>{cameroonRegions.map((region) => <option key={region.slug} value={region.name}>{region.name}</option>)}<option value="other">Other region (enter manually)</option></select></label>
    </div>
    <label htmlFor="event-custom-region">Custom region name <span className="event-form-help">(required when “Other region” is selected)</span><input id="event-custom-region" name="customRegion" maxLength={80} defaultValue={initialRegion && !regionIsListed ? initialRegion : ''} placeholder="Enter the region name" /></label>
    <label htmlFor="event-city">City, town or village<input id="event-city" name="city" list="event-city-options" minLength={2} maxLength={100} defaultValue={initialEvent?.city} placeholder="Choose a city or enter a town or village" required /><datalist id="event-city-options">{cities.map((city) => <option key={city.slug} value={city.name}>{city.region}</option>)}</datalist><span className="event-form-help">Choose a suggested city or type the place where your event will happen.</span></label>
    <label htmlFor="event-venue">Venue<input id="event-venue" name="venue" minLength={2} maxLength={200} defaultValue={initialEvent?.venue} required /></label>
    <div className="form-row">
      <label htmlFor="event-starts">Starts <span className="event-form-help">(Cameroon time, WAT)</span><input id="event-starts" name="startsAt" type="datetime-local" defaultValue={localDateTime(initialEvent?.startsAt)} required /></label>
      <label htmlFor="event-ends">Ends <span className="event-form-help">(optional, WAT)</span><input id="event-ends" name="endsAt" type="datetime-local" defaultValue={localDateTime(initialEvent?.endsAt)} /></label>
    </div>
    <label htmlFor="event-capacity">Total event capacity <span className="event-form-help">(optional; must cover all ticket tiers)</span><input id="event-capacity" name="capacity" type="number" min={1} max={10000000} step={1} defaultValue={initialEvent?.capacity ?? ''} /></label>

    <label htmlFor="event-cover">Event cover image <span className="event-form-help">(JPEG, PNG or WebP; maximum 8 MB)</span><input id="event-cover" name="coverImage" type="file" accept="image/jpeg,image/png,image/webp" /></label>
    <input type="hidden" name="coverImagePath" value={initialEvent?.coverImagePath ?? ''} />
    {initialEvent?.coverImageUrl && <img className="event-image-current" src={initialEvent.coverImageUrl} alt="Current event cover" />}

    <fieldset>
      <legend>Ticket tiers</legend>
      <p className="event-form-help">Set XAF prices and planned quantities for your event. Ticket sales, reservations and checkout remain disabled.</p>
      {defaultTiers.map((defaultTier, index) => {
        const tier = tiers[index]
        const required = index === 0
        return <div className="event-tier" key={defaultTier.name}>
          <h3>{index === 0 ? 'Required tier' : `Optional tier ${index}`}</h3>
          <label htmlFor={`tier-name-${index}`}>Name<input id={`tier-name-${index}`} name="tierName" minLength={2} maxLength={80} defaultValue={tier?.name ?? defaultTier.name} required={required} /></label>
          <label htmlFor={`tier-description-${index}`}>Description <span className="event-form-help">(optional)</span><input id={`tier-description-${index}`} name="tierDescription" maxLength={300} defaultValue={tier?.description ?? defaultTier.description} /></label>
          <div className="form-row">
            <label htmlFor={`tier-price-${index}`}>Price in XAF<input id={`tier-price-${index}`} name="tierPrice" type="number" min={0} max={1000000000} step={1} defaultValue={tier?.price ?? defaultTier.price} required={required} /></label>
            <label htmlFor={`tier-capacity-${index}`}>Quantity<input id={`tier-capacity-${index}`} name="tierCapacity" type="number" min={1} max={10000000} step={1} defaultValue={tier?.capacity ?? defaultTier.capacity} required={required} /></label>
          </div>
        </div>
      })}
    </fieldset>

    <p className="event-form-notice">Save as a private draft or submit for review. Submission does not publish your event or open ticket sales.</p>
    {state.error && <p className="portal-notice auth-error" role="alert">{state.error}</p>}
    <div className="save-event-action">
      <button className="button button-light" type="submit" name="intent" value="draft" disabled={pending}>{pending ? 'Saving…' : 'Save draft'}</button>
      <button className="button button-dark" type="submit" name="intent" value="review" disabled={pending}>{pending ? 'Submitting…' : 'Submit for review'}</button>
    </div>
  </form>
}

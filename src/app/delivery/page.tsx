'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ApiError, apiJson } from '@/lib/api'
import { formatKobo, formatDateTime, formatOrderStatus } from '@/lib/formatting'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/ui/toast'
import { ArrowLeft, Camera, CheckCircle, Clock, RefreshCw, Truck } from 'lucide-react'

interface ProviderProfile {
  id: string
  display_name: string
  phone: string
  state: string
  cities: string[]
  verification_status: 'pending' | 'approved' | 'rejected' | 'suspended'
  rejection_reason?: string | null
  is_available?: boolean
  max_active_deliveries?: number
}

interface DeliveryAssignment {
  assignment_id: string
  delivery_id: string
  assignment_status: 'offered' | 'accepted' | 'declined' | 'expired'
  delivery_status: 'awaiting_provider' | 'offered' | 'assigned' | 'picked_up' | 'in_transit' | 'delivered' | 'failed' | 'queued_next_day'
  provider_payout_kobo?: number
  currency?: string
  pickup_address?: string | Record<string, string>
  dropoff_address?: string | Record<string, string>
  package_reference?: string
}

interface ProviderEarning {
  id?: string
  delivery_id: string
  amount: number
  currency?: string
  status: string
  created_at?: string
}

function addressText(value: DeliveryAssignment['pickup_address'], fallback: string) {
  if (!value) return fallback
  if (typeof value === 'string') return value
  return [value.business_name, value.address, value.neighbourhood, value.city, value.state]
    .filter(Boolean)
    .join(', ') || fallback
}

async function readPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.')
  if (file.size > 8 * 1024 * 1024) throw new Error('The photo must be 8 MB or smaller.')
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read this photo. Please try another one.'))
    reader.onload = () => {
      if (typeof reader.result !== 'string') reject(new Error('Could not read this photo.'))
      else resolve(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

function AssignmentCard({
  assignment,
  busy,
  onRespond,
  onStatus,
}: {
  assignment: DeliveryAssignment
  busy: boolean
  onRespond: (assignment: DeliveryAssignment, decision: 'accept' | 'decline') => Promise<void>
  onStatus: (assignment: DeliveryAssignment, status: string, evidence?: Record<string, string>) => Promise<boolean>
}) {
  const [photo, setPhoto] = useState<string | null>(null)
  const [handoverCode, setHandoverCode] = useState('')
  const [failureNote, setFailureNote] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [readingPhoto, setReadingPhoto] = useState(false)
  const [showFailure, setShowFailure] = useState(false)
  const reference = assignment.package_reference || assignment.delivery_id.replace(/-/g, '').slice(0, 8).toUpperCase()

  const handlePhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setReadingPhoto(true)
    setPhotoError('')
    try {
      setPhoto(await readPhoto(file))
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'Could not read this photo.')
    } finally {
      setReadingPhoto(false)
    }
  }

  const submitPickup = async () => {
    if (!photo) {
      setPhotoError('Capture a pickup photo before confirming collection.')
      return
    }
    const completed = await onStatus(assignment, 'picked_up', {
      package_reference: reference,
      pickup_photo: photo,
    })
    if (completed) setPhoto(null)
  }

  const submitHandover = async () => {
    if (!/^\d{6}$/.test(handoverCode)) {
      setPhotoError('Enter the buyer’s current six-digit handover code.')
      return
    }
    if (!photo) {
      setPhotoError('Capture a handover photo before completing delivery.')
      return
    }
    const completed = await onStatus(assignment, 'delivered', {
      handover_code: handoverCode,
      handover_photo: photo,
    })
    if (completed) {
      setHandoverCode('')
      setPhoto(null)
    }
  }

  return (
    <Card variant="elevated">
      <CardContent className="space-y-5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-text-primary">Delivery {assignment.delivery_id.slice(0, 8).toUpperCase()}</h3>
            <p className="mt-1 text-xs text-text-secondary">Offer: {formatOrderStatus(assignment.assignment_status)} · Job: {formatOrderStatus(assignment.delivery_status)}</p>
          </div>
          <p className="font-display text-lg font-bold text-primary">{formatKobo(assignment.provider_payout_kobo || 0, assignment.currency || 'NGN')}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-surface-muted p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">Pickup</p>
            <p className="mt-1 text-sm text-text-primary">{addressText(assignment.pickup_address, 'Pickup details unavailable')}</p>
          </div>
          <div className="rounded-xl bg-surface-muted p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">Drop-off</p>
            <p className="mt-1 text-sm text-text-primary">{addressText(assignment.dropoff_address, 'Drop-off details unavailable')}</p>
          </div>
        </div>

        {assignment.assignment_status === 'offered' && (
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => void onRespond(assignment, 'accept')} disabled={busy}>Accept delivery</Button>
            <Button type="button" variant="outline" onClick={() => void onRespond(assignment, 'decline')} disabled={busy}>Decline</Button>
          </div>
        )}

        {assignment.assignment_status === 'accepted' && assignment.delivery_status === 'assigned' && (
          <div className="space-y-3 border-t border-border pt-4">
            <p className="text-sm text-text-secondary">Confirm that you have collected the correct package. The package reference must match the delivery.</p>
            <p className="font-mono text-sm font-semibold text-text-primary">Package reference: {reference}</p>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-primary">
              <Camera className="h-4 w-4" /> {photo ? 'Retake pickup photo' : 'Capture pickup photo'}
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={handlePhoto} />
            </label>
            {photo && <img src={photo} alt="Pickup evidence preview" className="max-h-48 rounded-lg border border-border object-contain" />}
            <Button type="button" onClick={() => void submitPickup()} disabled={busy || readingPhoto || !photo}>Confirm pickup</Button>
          </div>
        )}

        {assignment.assignment_status === 'accepted' && assignment.delivery_status === 'picked_up' && (
          <div className="border-t border-border pt-4">
            <p className="mb-3 text-sm text-text-secondary">Pickup evidence is recorded. Start the journey to the buyer.</p>
            <Button type="button" onClick={() => void onStatus(assignment, 'in_transit')} disabled={busy}>Start delivery</Button>
          </div>
        )}

        {assignment.assignment_status === 'accepted' && assignment.delivery_status === 'in_transit' && (
          <div className="space-y-3 border-t border-border pt-4">
            <h4 className="font-semibold text-text-primary">Buyer handover</h4>
            <p className="text-sm leading-6 text-text-secondary">Ask the buyer to generate their one-time code in Kamba. Verify the code and capture a handover photo before marking this delivery complete.</p>
            <Input label="Six-digit buyer code" inputMode="numeric" maxLength={6} value={handoverCode} onChange={(event) => setHandoverCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" />
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-primary">
              <Camera className="h-4 w-4" /> {photo ? 'Retake handover photo' : 'Capture handover photo'}
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={handlePhoto} />
            </label>
            {photo && <img src={photo} alt="Handover evidence preview" className="max-h-48 rounded-lg border border-border object-contain" />}
            <Button type="button" onClick={() => void submitHandover()} disabled={busy || readingPhoto || !photo || handoverCode.length !== 6}>Verify code and complete delivery</Button>
          </div>
        )}

        {assignment.assignment_status === 'accepted' && !['delivered', 'failed', 'cancelled'].includes(assignment.delivery_status) && (
          <div className="border-t border-border pt-3">
            {!showFailure ? (
              <button type="button" className="text-xs font-medium text-destructive underline" onClick={() => setShowFailure(true)}>Report a delivery problem</button>
            ) : (
              <div className="space-y-2">
                <Input label="What went wrong?" value={failureNote} onChange={(event) => setFailureNote(event.target.value)} placeholder="Explain why this delivery cannot continue" />
                <div className="flex gap-2">
                  <Button type="button" size="sm" variant="destructive" disabled={busy || failureNote.trim().length < 5} onClick={async () => { if (await onStatus(assignment, 'failed', { note: failureNote.trim() })) setShowFailure(false) }}>Report issue</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setShowFailure(false)}>Cancel</Button>
                </div>
              </div>
            )}
          </div>
        )}

        {photoError && <p role="alert" className="text-sm text-destructive">{photoError}</p>}
        {assignment.delivery_status === 'delivered' && <p className="flex items-center gap-2 text-sm font-medium text-success"><CheckCircle className="h-4 w-4" /> Delivery completed and handover evidence recorded.</p>}
        {assignment.delivery_status === 'failed' && <p className="text-sm text-destructive">This delivery was marked failed. Contact Kamba support for the next step.</p>}
      </CardContent>
    </Card>
  )
}

export default function DeliveryProviderPage() {
  const router = useRouter()
  const { state: authState } = useAuth()
  const { addToast } = useToast()
  const [provider, setProvider] = useState<ProviderProfile | null>(null)
  const [assignments, setAssignments] = useState<DeliveryAssignment[]>([])
  const [earnings, setEarnings] = useState<ProviderEarning[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [phone, setPhone] = useState('')
  const [stateName, setStateName] = useState('')
  const [cities, setCities] = useState('')
  const [capacityDraft, setCapacityDraft] = useState('5')

  const loadData = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true)
    setError('')
    try {
      const profileData = await apiJson<{ provider?: ProviderProfile | null }>('/delivery/providers/profile')
      const current = profileData.provider || null
      setProvider(current)
      setCapacityDraft(String(current?.max_active_deliveries ?? 5))
      if (current?.verification_status === 'approved') {
        const [assignmentData, earningsData] = await Promise.all([
          apiJson<{ assignments: DeliveryAssignment[] }>('/delivery/providers/assignments'),
          apiJson<{ earnings: ProviderEarning[] }>('/delivery/providers/earnings'),
        ])
        setAssignments(assignmentData.assignments || [])
        setEarnings(earningsData.earnings || [])
      } else {
        setAssignments([])
        setEarnings([])
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setProvider(null)
        setAssignments([])
        setEarnings([])
        setError('')
      } else {
        setError(err instanceof Error ? err.message : 'Could not load your delivery provider profile.')
      }
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    if (!authState.isLoading && !authState.isAuthenticated) {
      router.replace('/auth/login?callbackUrl=%2Fdelivery')
      return
    }
    if (!authState.isLoading && authState.isAuthenticated) void loadData()
  }, [authState.isAuthenticated, authState.isLoading, loadData, router])

  const acceptedAssignments = assignments.filter((item) =>
    item.assignment_status === 'accepted' && !['delivered', 'failed', 'cancelled'].includes(item.delivery_status)
  )
  const pendingOffers = assignments.filter((item) => item.assignment_status === 'offered')
  const capacityLimit = Number(provider?.max_active_deliveries) || 5
  const workloadCount = acceptedAssignments.length + pendingOffers.length

  const handleApply = async (event: React.FormEvent) => {
    event.preventDefault()
    const cityList = cities.split(',').map((item) => item.trim()).filter(Boolean)
    if (!displayName.trim() || !phone.trim() || !stateName.trim() || cityList.length === 0) {
      setError('Enter your display name, phone number, state and at least one city or university area.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await apiJson('/delivery/providers/profile', {
        method: 'POST',
        body: JSON.stringify({ display_name: displayName.trim(), phone: phone.trim(), state: stateName.trim(), cities: cityList }),
      })
      setNotice('Your delivery provider application was submitted for review.')
      await loadData(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit your application.')
    } finally {
      setSaving(false)
    }
  }

  const handleAvailability = async (nextValue: boolean) => {
    setSaving(true)
    setError('')
    try {
      const result = await apiJson<{ is_available?: boolean }>('/delivery/providers/availability', {
        method: 'PATCH',
        body: JSON.stringify({ is_available: nextValue }),
      })
      setProvider((current) => current ? { ...current, is_available: result.is_available ?? nextValue } : current)
      setNotice(nextValue ? 'You are now accepting new delivery offers.' : 'You will not receive new offers. Your accepted jobs remain active.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update availability.')
    } finally {
      setSaving(false)
    }
  }

  const handleCapacitySave = async () => {
    const value = Number(capacityDraft)
    if (!Number.isInteger(value) || value < 1 || value > 10) {
      setError('Choose a whole number between 1 and 10.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const result = await apiJson<{ max_active_deliveries?: number }>('/delivery/providers/capacity', {
        method: 'PATCH',
        body: JSON.stringify({ max_active_deliveries: value }),
      })
      const saved = result.max_active_deliveries ?? value
      setProvider((current) => current ? { ...current, max_active_deliveries: saved } : current)
      setCapacityDraft(String(saved))
      setNotice(`Your active delivery capacity is now ${saved} job(s).`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update delivery capacity.')
    } finally {
      setSaving(false)
    }
  }

  const handleRespond = async (assignment: DeliveryAssignment, decision: 'accept' | 'decline') => {
    setBusyId(assignment.assignment_id)
    setError('')
    try {
      await apiJson(`/delivery/providers/assignments/${encodeURIComponent(assignment.assignment_id)}/respond`, {
        method: 'POST',
        body: JSON.stringify({ decision }),
      })
      setNotice(decision === 'accept' ? 'Delivery accepted. It remains assigned even if you stop accepting new jobs.' : 'Delivery offer declined.')
      await loadData(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not respond to this delivery offer.')
    } finally {
      setBusyId('')
    }
  }

  const handleStatus = async (assignment: DeliveryAssignment, status: string, evidence: Record<string, string> = {}) => {
    setBusyId(assignment.assignment_id)
    setError('')
    try {
      await apiJson(`/delivery/deliveries/${encodeURIComponent(assignment.delivery_id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, ...(status === 'failed' ? { note: evidence.note } : {}), ...(Object.keys(evidence).length && status !== 'failed' ? { evidence } : {}) }),
      })
      setNotice(status === 'delivered' ? 'Delivery completed. Buyer handover evidence was recorded.' : `Delivery status updated to ${status.replace('_', ' ')}.`)
      await loadData(false)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update this delivery.')
      return false
    } finally {
      setBusyId('')
    }
  }

  if (loading || authState.isLoading) {
    return <div className="container mx-auto max-w-4xl space-y-5 px-4 py-12"><div className="h-8 w-1/3 animate-pulse rounded bg-surface-muted" /><div className="h-64 animate-pulse rounded-xl bg-surface-muted" /></div>
  }

  if (!authState.isAuthenticated) return null

  return (
    <div className="container mx-auto max-w-5xl space-y-7 px-4 py-8 lg:py-12">
      <div className="flex items-center justify-between gap-3">
        <Link href="/account" className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-primary"><ArrowLeft className="h-4 w-4" /> Account</Link>
        <Button type="button" variant="outline" size="sm" onClick={() => { setRefreshing(true); void loadData(false) }} disabled={refreshing}><RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} /> Refresh</Button>
      </div>

      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Kamba delivery network</p>
        <h1 className="font-display text-3xl font-bold text-text-primary lg:text-4xl">Delivery provider</h1>
        <p className="max-w-2xl text-sm leading-6 text-text-secondary">Apply to deliver, manage your availability and capacity, accept nearby jobs and complete handovers with buyer verification.</p>
      </header>

      {notice && <p role="status" className="rounded-lg border border-success/20 bg-success/10 p-3 text-sm text-success">{notice}</p>}
      {error && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

      {!provider && (
        <Card variant="elevated">
          <CardHeader><CardTitle>Apply to join the delivery network</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleApply} className="grid gap-4 sm:grid-cols-2">
              <Input label="Display name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required placeholder="Name buyers will see" />
              <Input label="Phone number" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required placeholder="080… or +234…" />
              <Input label="State" value={stateName} onChange={(event) => setStateName(event.target.value)} required placeholder="e.g. Abia" />
              <Input label="Cities / university areas" value={cities} onChange={(event) => setCities(event.target.value)} required placeholder="Separate areas with commas" />
              <div className="sm:col-span-2"><Button type="submit" disabled={saving}>{saving ? 'Submitting…' : 'Submit application'}</Button></div>
            </form>
          </CardContent>
        </Card>
      )}

      {provider?.verification_status === 'pending' && (
        <Card variant="outlined"><CardContent className="space-y-2 p-5"><h2 className="font-semibold text-text-primary">Application under review</h2><p className="text-sm leading-6 text-text-secondary">Kamba has received your application. You cannot accept delivery jobs until an administrator approves your provider profile.</p><p className="text-sm font-medium text-warning">Pending review</p></CardContent></Card>
      )}

      {provider?.verification_status === 'rejected' && (
        <Card variant="outlined"><CardContent className="space-y-2 p-5"><h2 className="font-semibold text-text-primary">Application not approved</h2><p className="text-sm text-text-secondary">{provider.rejection_reason || 'Contact Kamba support for the review decision.'}</p></CardContent></Card>
      )}

      {provider?.verification_status === 'suspended' && (
        <Card variant="outlined"><CardContent className="space-y-2 p-5"><h2 className="font-semibold text-text-primary">Provider access suspended</h2><p className="text-sm text-text-secondary">Your delivery provider access is currently suspended. Contact Kamba support for assistance.</p></CardContent></Card>
      )}

      {provider?.verification_status === 'approved' && (
        <>
          <Card variant="elevated">
            <CardContent className="space-y-5 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="font-semibold text-text-primary">{provider.display_name}</h2><p className="mt-1 text-sm text-text-secondary">{provider.state} · {(provider.cities || []).join(', ')}</p></div>
                <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success"><CheckCircle className="h-3.5 w-3.5" /> Approved</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                <div><p className="font-medium text-text-primary">Accepting new delivery offers</p><p className="mt-1 text-xs text-text-secondary">Turning availability off does not cancel accepted jobs.</p></div>
                <Button type="button" variant={provider.is_available ? 'default' : 'outline'} onClick={() => void handleAvailability(!provider.is_available)} disabled={saving}>{provider.is_available ? 'Available' : 'Paused'}</Button>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border pt-4">
                <div><p className="font-medium text-text-primary">Active delivery capacity</p><p className="mt-1 text-xs text-text-secondary">{workloadCount} of {capacityLimit} slots used, including pending offers</p></div>
                <div className="flex items-end gap-2"><Input label="Maximum jobs (1–10)" type="number" min={1} max={10} value={capacityDraft} onChange={(event) => setCapacityDraft(event.target.value)} /><Button type="button" variant="outline" onClick={() => void handleCapacitySave()} disabled={saving}>Save</Button></div>
              </div>
            </CardContent>
          </Card>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-semibold text-text-primary">Delivery assignments</h2><span className="text-xs text-text-tertiary">{pendingOffers.length} offers · {acceptedAssignments.length} active jobs</span></div>
            {assignments.length ? assignments.map((assignment) => <AssignmentCard key={assignment.assignment_id} assignment={assignment} busy={busyId === assignment.assignment_id} onRespond={handleRespond} onStatus={handleStatus} />) : <Card variant="outlined"><CardContent className="p-5 text-sm text-text-secondary">No current delivery offers or accepted jobs.</CardContent></Card>}
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-text-primary">Recent earnings</h2>
            {earnings.length ? earnings.slice(0, 10).map((earning) => <div key={earning.id || earning.delivery_id} className="flex items-center justify-between gap-3 border-b border-border py-3"><div><p className="text-sm font-medium text-text-primary">Delivery {earning.delivery_id.slice(0, 8).toUpperCase()}</p><p className="mt-1 flex items-center gap-1 text-xs text-text-tertiary"><Clock className="h-3 w-3" /> {earning.status || 'pending'} {earning.created_at ? `· ${formatDateTime(earning.created_at)}` : ''}</p></div><p className="font-semibold text-text-primary">{formatKobo(earning.amount, earning.currency || 'NGN')}</p></div>) : <p className="text-sm text-text-secondary">Delivery earnings will appear here when available.</p>}
          </section>
        </>
      )}
    </div>
  )
}

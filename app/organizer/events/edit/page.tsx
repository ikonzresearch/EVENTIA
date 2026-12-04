import { redirect } from 'next/navigation'
import { EventEditorPage } from '@/components/organizer/event-editor-page'

export default async function EditEventPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams
  if (!id) redirect('/organizer/events')
  return <EventEditorPage eventId={id} />
}

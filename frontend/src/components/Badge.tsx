import { labels } from '../format'

export function Badge({ status, prefix = 'Kontrollstatus' }: { status: string; prefix?: string }) {
  return <span className={`badge ${status}`}>{prefix}: {labels[status] || status}</span>
}

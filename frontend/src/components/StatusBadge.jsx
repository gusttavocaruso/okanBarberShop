import { Badge } from '@/components/ui/badge'

const statusConfig = {
  SCHEDULED: { label: 'Agendado', variant: 'default', className: 'bg-blue-100 text-blue-800 border-blue-200' },
  COMPLETED: { label: 'Concluído', variant: 'success', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  CANCELLED: { label: 'Cancelado', variant: 'destructive', className: 'bg-red-100 text-red-800 border-red-200' },
  NO_SHOW: { label: 'Não compareceu', variant: 'warning', className: 'bg-amber-100 text-amber-800 border-amber-200' },
}

export function StatusBadge({ status }) {
  const config = statusConfig[status] || { label: status, className: 'bg-gray-100 text-gray-800' }
  return (
    <Badge className={config.className}>
      {config.label}
    </Badge>
  )
}

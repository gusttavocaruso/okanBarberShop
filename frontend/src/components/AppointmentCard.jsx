import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from './StatusBadge'
import { formatDateTime, formatCurrency } from '@/lib/utils'
import { Clock, User, Scissors, DollarSign } from 'lucide-react'

export function AppointmentCard({ appointment, onClick }) {
  const { barber, client, service, scheduledAt, status, price } = appointment
  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => onClick?.(appointment)}
    >
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <StatusBadge status={status} />
          <span className="text-sm text-muted-foreground">
            {formatDateTime(scheduledAt)}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm">
            <User className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-medium">{client?.name || 'Cliente'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Scissors className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{barber?.name || 'Barbeiro'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{service?.name}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-1 text-sm font-semibold">
            <DollarSign className="h-3.5 w-3.5" />
            {formatCurrency(price || service?.price || 0)}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

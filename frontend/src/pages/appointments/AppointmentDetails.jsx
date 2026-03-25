import { useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import {
  useAppointment, useRescheduleAppointment, useCancelAppointment, useCompleteAppointment,
} from '@/hooks/useAppointments'
import { useAvailability } from '@/hooks/useAvailability'
import { StatusBadge } from '@/components/StatusBadge'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { formatDateTime, formatCurrency, formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'
import {
  ArrowLeft, Calendar, Clock, User, Scissors, DollarSign,
  RefreshCw, XCircle, CheckCircle, Loader2, FileText,
} from 'lucide-react'

export function AppointmentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const openReschedule = searchParams.get('action') === 'reschedule'

  const { data, isLoading, isError, error } = useAppointment(id)
  const reschedule = useRescheduleAppointment()
  const cancel = useCancelAppointment()
  const complete = useCompleteAppointment()

  const [showReschedule, setShowReschedule] = useState(openReschedule)
  const [showCancel, setShowCancel] = useState(false)
  const [showComplete, setShowComplete] = useState(false)
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('')

  const appointment = data?.data

  // Availability for rescheduling
  const { data: availData, isLoading: loadingSlots } = useAvailability(
    appointment?.barber?.id, newDate
  )
  const slots = (availData?.data?.availableSlots || availData?.data?.slots || []).filter((s) => s.available)

  const handleReschedule = async () => {
    if (!newDate || !newTime) return
    const newScheduledAt = `${newDate}T${newTime}:00`
    try {
      await reschedule.mutateAsync({ id, newScheduledAt })
      setShowReschedule(false)
      setNewDate('')
      setNewTime('')
    } catch { /* handled */ }
  }

  const handleCancel = async () => {
    try {
      await cancel.mutateAsync(id)
      setShowCancel(false)
    } catch { /* handled */ }
  }

  const handleComplete = async () => {
    try {
      await complete.mutateAsync(id)
      setShowComplete(false)
    } catch { /* handled */ }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  if (isError || !appointment) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-6 text-center">
          <p className="text-red-500 mb-4">{error?.message || 'Agendamento não encontrado'}</p>
          <Button onClick={() => navigate('/appointments')}>Voltar</Button>
        </CardContent>
      </Card>
    )
  }

  const isScheduled = appointment.status === 'SCHEDULED'
  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/appointments')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h2 className="text-2xl font-bold tracking-tight">Detalhes do Agendamento</h2>
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      {/* Details Card */}
      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Date/Time */}
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Data e Hora</p>
              <p className="text-lg font-semibold">{formatDateTime(appointment.scheduledAt)}</p>
              <p className="text-sm text-muted-foreground">{appointment.durationMinutes} minutos</p>
            </div>
          </div>

          <Separator />

          {/* Client */}
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cliente</p>
              <p className="text-lg font-semibold">{appointment.client?.name}</p>
              {appointment.client?.phone && (
                <p className="text-sm text-muted-foreground">{appointment.client.phone}</p>
              )}
            </div>
          </div>

          <Separator />

          {/* Barber */}
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
              <Scissors className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Barbeiro</p>
              <p className="text-lg font-semibold">{appointment.barber?.name}</p>
            </div>
          </div>

          <Separator />

          {/* Service & Price */}
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Serviço</p>
              <p className="text-lg font-semibold">{appointment.service?.name}</p>
              <p className="text-accent font-bold text-xl">
                {formatCurrency(appointment.price || appointment.service?.price || 0)}
              </p>
            </div>
          </div>

          {/* Notes */}
          {appointment.notes && (
            <>
              <Separator />
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Observações</p>
                  <p className="text-sm">{appointment.notes}</p>
                </div>
              </div>
            </>
          )}

          {/* Created At */}
          {appointment.createdAt && (
            <>
              <Separator />
              <p className="text-xs text-muted-foreground">
                Criado em: {formatDateTime(appointment.createdAt)}
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      {isScheduled && (
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                variant="outline" className="flex-1"
                onClick={() => setShowReschedule(true)}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Reagendar
              </Button>
              <Button
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => setShowComplete(true)}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Concluir
              </Button>
              <Button
                variant="destructive" className="flex-1"
                onClick={() => setShowCancel(true)}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reschedule Dialog */}
      <Dialog open={showReschedule} onOpenChange={setShowReschedule}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reagendar Agendamento</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nova Data</Label>
              <Input
                type="date" min={today}
                value={newDate}
                onChange={(e) => { setNewDate(e.target.value); setNewTime('') }}
              />
            </div>
            {newDate && (
              <div className="space-y-2">
                <Label>Novo Horário</Label>
                {loadingSlots ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Carregando...
                  </div>
                ) : slots.length === 0 ? (
                  <p className="text-sm text-amber-600">Sem horários disponíveis</p>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {slots.map((slot) => {
                      const time = slot.startTime?.substring(0, 5) || slot.startTime
                      return (
                        <button
                          key={time} type="button"
                          onClick={() => setNewTime(time)}
                          className={cn(
                            'px-3 py-2 rounded-md text-sm font-medium border transition-colors',
                            newTime === time
                              ? 'bg-accent text-white border-accent'
                              : 'bg-background hover:bg-muted border-input'
                          )}
                        >
                          {time}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReschedule(false)}>Cancelar</Button>
            <Button
              onClick={handleReschedule}
              disabled={!newDate || !newTime || reschedule.isPending}
              className="bg-accent hover:bg-accent/90 text-white"
            >
              {reschedule.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Reagendar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirm */}
      <ConfirmDialog
        open={showCancel}
        onOpenChange={setShowCancel}
        title="Cancelar Agendamento"
        description={`Deseja cancelar o agendamento de ${appointment.client?.name}?`}
        confirmLabel="Cancelar Agendamento"
        variant="destructive"
        loading={cancel.isPending}
        onConfirm={handleCancel}
      />

      {/* Complete Confirm */}
      <ConfirmDialog
        open={showComplete}
        onOpenChange={setShowComplete}
        title="Concluir Agendamento"
        description={`Marcar agendamento de ${appointment.client?.name} como concluído?`}
        confirmLabel="Concluir"
        variant="default"
        loading={complete.isPending}
        onConfirm={handleComplete}
      />
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppointments, useCancelAppointment, useCompleteAppointment } from '@/hooks/useAppointments'
import { useActiveBarbers } from '@/hooks/useBarbers'
import { StatusBadge } from '@/components/StatusBadge'
import { AppointmentCard } from '@/components/AppointmentCard'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { formatDateTime, formatCurrency } from '@/lib/utils'
import { Plus, Eye, RefreshCw, XCircle, CheckCircle, Loader2, Search, Calendar } from 'lucide-react'

export function AppointmentList() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [filterBarber, setFilterBarber] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [confirmAction, setConfirmAction] = useState(null)

  const { data, isLoading, isError, error, refetch } = useAppointments(page, 20)
  const { data: barbersData } = useActiveBarbers()
  const cancelMutation = useCancelAppointment()
  const completeMutation = useCompleteAppointment()

  const appointments = data?.data?.content || data?.data || []
  const barbers = barbersData?.data || []
  const totalPages = data?.data?.totalPages || 1

  // Client-side filtering
  const filtered = appointments.filter((apt) => {
    if (filterBarber && apt.barber?.id !== filterBarber) return false
    if (filterStatus && apt.status !== filterStatus) return false
    if (filterDate) {
      const aptDate = apt.scheduledAt?.substring(0, 10)
      if (aptDate !== filterDate) return false
    }
    return true
  })

  const handleCancel = (apt) => {
    setConfirmAction({
      type: 'cancel',
      appointment: apt,
      title: 'Cancelar Agendamento',
      description: `Cancelar agendamento de ${apt.client?.name} em ${formatDateTime(apt.scheduledAt)}?`,
    })
  }

  const handleComplete = (apt) => {
    setConfirmAction({
      type: 'complete',
      appointment: apt,
      title: 'Concluir Agendamento',
      description: `Marcar agendamento de ${apt.client?.name} como concluído?`,
    })
  }

  const executeAction = async () => {
    if (!confirmAction) return
    const { type, appointment } = confirmAction
    try {
      if (type === 'cancel') await cancelMutation.mutateAsync(appointment.id)
      if (type === 'complete') await completeMutation.mutateAsync(appointment.id)
    } finally {
      setConfirmAction(null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-red-500 mb-4">{error?.message || 'Erro ao carregar agendamentos'}</p>
          <Button onClick={() => refetch()}>Tentar novamente</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Agendamentos</h2>
          <p className="text-sm text-muted-foreground">Gerencie todos os agendamentos</p>
        </div>
        <Button onClick={() => navigate('/appointments/new')} className="bg-accent hover:bg-accent/90 text-white">
          <Plus className="h-4 w-4 mr-2" />
          Novo Agendamento
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select value={filterBarber} onChange={(e) => setFilterBarber(e.target.value)}>
              <option value="">Todos os barbeiros</option>
              {barbers.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </Select>
            <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">Todos os status</option>
              <option value="SCHEDULED">Agendado</option>
              <option value="COMPLETED">Concluído</option>
              <option value="CANCELLED">Cancelado</option>
              <option value="NO_SHOW">Não compareceu</option>
            </Select>
            <Input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              placeholder="Filtrar por data"
            />
          </div>
        </CardContent>
      </Card>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data/Hora</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Barbeiro</TableHead>
                  <TableHead>Serviço</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      Nenhum agendamento encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((apt) => (
                    <TableRow key={apt.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium whitespace-nowrap">
                        {formatDateTime(apt.scheduledAt)}
                      </TableCell>
                      <TableCell>{apt.client?.name}</TableCell>
                      <TableCell>{apt.barber?.name}</TableCell>
                      <TableCell>{apt.service?.name}</TableCell>
                      <TableCell>{formatCurrency(apt.price || apt.service?.price || 0)}</TableCell>
                      <TableCell><StatusBadge status={apt.status} /></TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost" size="sm"
                            onClick={() => navigate(`/appointments/${apt.id}`)}
                            title="Ver detalhes"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {apt.status === 'SCHEDULED' && (
                            <>
                              <Button
                                variant="ghost" size="sm"
                                onClick={() => navigate(`/appointments/${apt.id}?action=reschedule`)}
                                title="Reagendar"
                              >
                                <RefreshCw className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost" size="sm"
                                onClick={() => handleComplete(apt)}
                                title="Concluir"
                                className="text-emerald-600 hover:text-emerald-700"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost" size="sm"
                                onClick={() => handleCancel(apt)}
                                title="Cancelar"
                                className="text-red-600 hover:text-red-700"
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
              Nenhum agendamento encontrado
            </CardContent>
          </Card>
        ) : (
          filtered.map((apt) => (
            <AppointmentCard
              key={apt.id}
              appointment={apt}
              onClick={() => navigate(`/appointments/${apt.id}`)}
            />
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline" size="sm"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Anterior
          </Button>
          <span className="text-sm text-muted-foreground">
            Página {page + 1} de {totalPages}
          </span>
          <Button
            variant="outline" size="sm"
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
          >
            Próxima
          </Button>
        </div>
      )}

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={!!confirmAction}
        onOpenChange={() => setConfirmAction(null)}
        title={confirmAction?.title}
        description={confirmAction?.description}
        confirmLabel={confirmAction?.type === 'cancel' ? 'Cancelar Agendamento' : 'Concluir'}
        variant={confirmAction?.type === 'cancel' ? 'destructive' : 'default'}
        loading={cancelMutation.isPending || completeMutation.isPending}
        onConfirm={executeAction}
      />
    </div>
  )
}

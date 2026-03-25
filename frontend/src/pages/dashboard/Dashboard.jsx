import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { useAppointments } from '@/hooks/useAppointments'
import { useActiveBarbers } from '@/hooks/useBarbers'
import { appointmentService } from '@/services/appointmentService'
import { reportService } from '@/services/reportService'
import { StatusBadge } from '@/components/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatDateTime, formatCurrency } from '@/lib/utils'
import {
  Calendar, Users, Scissors, DollarSign, Plus, ArrowRight,
  Clock, TrendingUp, Loader2, BarChart3,
} from 'lucide-react'

export function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data: appointmentsData, isLoading: loadingAppts } = useAppointments(0, 100)
  const { data: barbersData } = useActiveBarbers()

  const appointments = appointmentsData?.data?.content || appointmentsData?.data || []
  const barbers = barbersData?.data || []

  // Calculate metrics
  const metrics = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    const todayAppts = appointments.filter(
      (a) => a.scheduledAt?.startsWith(today)
    )
    const todayScheduled = todayAppts.filter((a) => a.status === 'SCHEDULED')
    const todayCompleted = todayAppts.filter((a) => a.status === 'COMPLETED')
    const todayCancelled = todayAppts.filter((a) => a.status === 'CANCELLED')

    const revenue = todayCompleted.reduce(
      (sum, a) => sum + (a.price || a.service?.price || 0), 0
    )

    // Upcoming (scheduled, future)
    const now = new Date()
    const upcoming = appointments
      .filter((a) => a.status === 'SCHEDULED' && new Date(a.scheduledAt) >= now)
      .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
      .slice(0, 5)

    return {
      todayTotal: todayAppts.length,
      todayScheduled: todayScheduled.length,
      todayCompleted: todayCompleted.length,
      todayCancelled: todayCancelled.length,
      revenue,
      barberCount: barbers.length,
      upcoming,
    }
  }, [appointments, barbers])

  const stats = [
    {
      title: 'Agendamentos Hoje',
      value: loadingAppts ? '...' : metrics.todayTotal,
      icon: Calendar,
      color: 'text-blue-600 bg-blue-100',
      detail: `${metrics.todayScheduled} pendentes`,
    },
    {
      title: 'Receita do Dia',
      value: loadingAppts ? '...' : formatCurrency(metrics.revenue),
      icon: DollarSign,
      color: 'text-emerald-600 bg-emerald-100',
      detail: `${metrics.todayCompleted} concluídos`,
    },
    {
      title: 'Barbeiros Ativos',
      value: barbers.length || '--',
      icon: Scissors,
      color: 'text-purple-600 bg-purple-100',
      detail: 'profissionais',
    },
    {
      title: 'Status Hoje',
      value: loadingAppts ? '...' : `${metrics.todayCompleted}/${metrics.todayTotal}`,
      icon: TrendingUp,
      color: 'text-amber-600 bg-amber-100',
      detail: `${metrics.todayCancelled} cancelados`,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Olá, {user?.name?.split(' ')[0] || 'Usuário'} 👋
          </h2>
          <p className="text-muted-foreground">
            Aqui está um resumo do seu negócio hoje.
          </p>
        </div>
        <Button
          onClick={() => navigate('/appointments/new')}
          className="bg-accent hover:bg-accent/90 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Novo Agendamento
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.color}`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Upcoming Appointments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Próximos Agendamentos</CardTitle>
            <Button
              variant="ghost" size="sm"
              onClick={() => navigate('/appointments')}
            >
              Ver todos <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            {loadingAppts ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-accent" />
              </div>
            ) : metrics.upcoming.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-8 w-8 mx-auto mb-2 text-muted-foreground opacity-50" />
                <p className="text-sm text-muted-foreground">
                  Nenhum agendamento pendente
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {metrics.upcoming.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/appointments/${apt.id}`)}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 text-accent font-bold text-sm">
                      {apt.client?.name?.[0] || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{apt.client?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {apt.service?.name} • {apt.barber?.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium">{formatDateTime(apt.scheduledAt)}</p>
                      <StatusBadge status={apt.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              variant="outline" className="w-full justify-start"
              onClick={() => navigate('/appointments/new')}
            >
              <Plus className="h-4 w-4 mr-3 text-accent" />
              Novo Agendamento
            </Button>
            <Button
              variant="outline" className="w-full justify-start"
              onClick={() => navigate('/appointments')}
            >
              <Calendar className="h-4 w-4 mr-3 text-blue-600" />
              Ver Agendamentos
            </Button>
            <Button
              variant="outline" className="w-full justify-start"
              onClick={() => navigate('/clients')}
            >
              <Users className="h-4 w-4 mr-3 text-emerald-600" />
              Gerenciar Clientes
            </Button>
            <Button
              variant="outline" className="w-full justify-start"
              onClick={() => navigate('/services')}
            >
              <Scissors className="h-4 w-4 mr-3 text-purple-600" />
              Gerenciar Serviços
            </Button>
            <Button
              variant="outline" className="w-full justify-start"
              onClick={() => navigate('/reports')}
            >
              <BarChart3 className="h-4 w-4 mr-3 text-amber-600" />
              Relatórios
            </Button>

            {/* Status Summary */}
            {!loadingAppts && metrics.todayTotal > 0 && (
              <div className="mt-4 p-4 rounded-lg bg-muted/50 space-y-2">
                <h4 className="text-sm font-semibold">Hoje por Status</h4>
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Agendados</span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 bg-blue-500 rounded-full" style={{ width: `${(metrics.todayScheduled / metrics.todayTotal) * 80}px` }} />
                      <span className="text-xs font-medium">{metrics.todayScheduled}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Concluídos</span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 bg-emerald-500 rounded-full" style={{ width: `${(metrics.todayCompleted / metrics.todayTotal) * 80}px` }} />
                      <span className="text-xs font-medium">{metrics.todayCompleted}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Cancelados</span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 bg-red-500 rounded-full" style={{ width: `${(metrics.todayCancelled / metrics.todayTotal) * 80}px` }} />
                      <span className="text-xs font-medium">{metrics.todayCancelled}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

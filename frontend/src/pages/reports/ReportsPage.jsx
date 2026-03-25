import { useState, useMemo } from 'react'
import { useActiveBarbers } from '@/hooks/useBarbers'
import { useDailyReport, useWeeklyReport, useMonthlyReport } from '@/hooks/useReports'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Calendar,
  DollarSign,
  TrendingUp,
  Users,
  Loader2,
  BarChart3,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

const today = new Date().toISOString().split('T')[0]

const STATUS_CONFIG = {
  SCHEDULED: { label: 'Agendado', icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500' },
  COMPLETED: { label: 'Concluído', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500' },
  CANCELLED: { label: 'Cancelado', icon: XCircle, color: 'text-red-500', bg: 'bg-red-500' },
  NO_SHOW: { label: 'Não Compareceu', icon: AlertCircle, color: 'text-yellow-500', bg: 'bg-yellow-500' },
}

export function ReportsPage() {
  const [barberId, setBarberId] = useState('')
  const [period, setPeriod] = useState('daily')
  const [date, setDate] = useState(today)

  const { data: barbersData } = useActiveBarbers()
  const barbers = barbersData?.data || barbersData || []
  const barbersList = Array.isArray(barbers) ? barbers : []

  // Parse year/month for monthly
  const year = date ? new Date(date).getFullYear() : null
  const month = date ? new Date(date).getMonth() + 1 : null

  // Queries
  const dailyQuery = useDailyReport(
    period === 'daily' ? barberId : null,
    period === 'daily' ? date : null
  )
  const weeklyQuery = useWeeklyReport(
    period === 'weekly' ? barberId : null,
    period === 'weekly' ? date : null
  )
  const monthlyQuery = useMonthlyReport(
    period === 'monthly' ? barberId : null,
    period === 'monthly' ? year : null,
    period === 'monthly' ? month : null
  )

  const activeQuery =
    period === 'daily' ? dailyQuery : period === 'weekly' ? weeklyQuery : monthlyQuery

  const reportData = activeQuery.data?.data || activeQuery.data || null

  // Extract metrics
  const metrics = useMemo(() => {
    if (!reportData) return null

    let totalAppointments = 0
    let totalRevenue = 0
    let averageTicket = 0
    let statusBreakdown = {}

    if (period === 'daily') {
      totalAppointments = reportData.totalAppointments || 0
      totalRevenue = reportData.totalRevenue || 0
      averageTicket = reportData.averageTicket || 0
      statusBreakdown = reportData.appointmentsByStatus || {}
    } else if (period === 'weekly') {
      totalAppointments = reportData.totalAppointments || 0
      totalRevenue = reportData.totalRevenue || 0
      averageTicket = totalAppointments > 0 ? totalRevenue / totalAppointments : 0
      // Aggregate status from daily breakdown
      const days = reportData.dailyBreakdown || []
      days.forEach((d) => {
        Object.entries(d.appointmentsByStatus || {}).forEach(([status, count]) => {
          statusBreakdown[status] = (statusBreakdown[status] || 0) + count
        })
      })
    } else if (period === 'monthly') {
      totalAppointments = reportData.totalAppointments || 0
      totalRevenue = reportData.totalRevenue || 0
      averageTicket = totalAppointments > 0 ? totalRevenue / totalAppointments : 0
      const weeks = reportData.weeklyBreakdown || []
      weeks.forEach((w) => {
        const days = w.dailyBreakdown || []
        days.forEach((d) => {
          Object.entries(d.appointmentsByStatus || {}).forEach(([status, count]) => {
            statusBreakdown[status] = (statusBreakdown[status] || 0) + count
          })
        })
      })
    }

    return { totalAppointments, totalRevenue, averageTicket, statusBreakdown }
  }, [reportData, period])

  // Daily breakdown for table
  const dailyBreakdown = useMemo(() => {
    if (!reportData) return []
    if (period === 'daily') return [reportData]
    if (period === 'weekly') return reportData.dailyBreakdown || []
    if (period === 'monthly') {
      const weeks = reportData.weeklyBreakdown || []
      return weeks.flatMap((w) => w.dailyBreakdown || [])
    }
    return []
  }, [reportData, period])

  const totalStatusCount = metrics
    ? Object.values(metrics.statusBreakdown).reduce((a, b) => a + b, 0)
    : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Relatórios</h1>
        <p className="text-muted-foreground">Acompanhe o desempenho da barbearia</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Barbeiro</Label>
              <Select value={barberId} onChange={(e) => setBarberId(e.target.value)}>
                <option value="">Selecione um barbeiro</option>
                {barbersList.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name || b.userName}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Período</Label>
              <Select value={period} onChange={(e) => setPeriod(e.target.value)}>
                <option value="daily">Diário</option>
                <option value="weekly">Semanal</option>
                <option value="monthly">Mensal</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Data</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading / Empty */}
      {!barberId && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <BarChart3 className="mx-auto mb-4 h-12 w-12 opacity-50" />
            <p className="text-lg font-medium">Selecione um barbeiro</p>
            <p className="text-sm">Escolha um barbeiro e período para visualizar o relatório</p>
          </CardContent>
        </Card>
      )}

      {barberId && activeQuery.isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      )}

      {barberId && activeQuery.error && (
        <Card>
          <CardContent className="py-8 text-center text-destructive">
            <p>Erro ao carregar relatório</p>
            <p className="text-sm text-muted-foreground">{activeQuery.error.message}</p>
          </CardContent>
        </Card>
      )}

      {/* Metrics */}
      {metrics && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total de Agendamentos</p>
                    <p className="text-3xl font-bold">{metrics.totalAppointments}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10">
                    <Calendar className="h-6 w-6 text-blue-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Receita Total</p>
                    <p className="text-3xl font-bold">{formatCurrency(metrics.totalRevenue)}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
                    <DollarSign className="h-6 w-6 text-green-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Ticket Médio</p>
                    <p className="text-3xl font-bold">{formatCurrency(metrics.averageTicket)}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10">
                    <TrendingUp className="h-6 w-6 text-accent" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Concluídos</p>
                    <p className="text-3xl font-bold">
                      {metrics.statusBreakdown['COMPLETED'] || 0}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Status Breakdown */}
          {totalStatusCount > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Breakdown por Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(metrics.statusBreakdown).map(([status, count]) => {
                    const config = STATUS_CONFIG[status] || {
                      label: status,
                      color: 'text-gray-500',
                      bg: 'bg-gray-500',
                    }
                    const percentage = totalStatusCount > 0 ? (count / totalStatusCount) * 100 : 0
                    return (
                      <div key={status} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className={`font-medium ${config.color}`}>{config.label}</span>
                          <span className="text-muted-foreground">
                            {count} ({percentage.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className={`h-full rounded-full ${config.bg} transition-all`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Detail Table */}
          {dailyBreakdown.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Detalhamento</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Agendamentos</TableHead>
                        <TableHead>Receita</TableHead>
                        <TableHead>Ticket Médio</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dailyBreakdown.map((day, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-medium">{day.date || '—'}</TableCell>
                          <TableCell>{day.totalAppointments || 0}</TableCell>
                          <TableCell>{formatCurrency(day.totalRevenue || 0)}</TableCell>
                          <TableCell>{formatCurrency(day.averageTicket || 0)}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {Object.entries(day.appointmentsByStatus || {}).map(
                                ([status, count]) => {
                                  const config = STATUS_CONFIG[status]
                                  return (
                                    <Badge
                                      key={status}
                                      variant="outline"
                                      className={`text-xs ${config?.color || ''}`}
                                    >
                                      {config?.label || status}: {count}
                                    </Badge>
                                  )
                                }
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}

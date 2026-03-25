import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBarbers, useToggleBarberStatus } from '@/hooks/useBarbers'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Plus, Edit, UserCheck, UserX, Loader2, Scissors } from 'lucide-react'

export function BarberList() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const [statusFilter, setStatusFilter] = useState('all')

  const { data, isLoading, error } = useBarbers()
  const toggleStatus = useToggleBarberStatus()

  const barbers = data?.data || data || []
  const barbersArray = Array.isArray(barbers) ? barbers : barbers?.content || []

  const filtered = barbersArray.filter((b) => {
    if (statusFilter === 'active') return b.active
    if (statusFilter === 'inactive') return !b.active
    return true
  })

  const handleToggle = (barber) => {
    toggleStatus.mutate({ id: barber.id, active: barber.active })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-destructive">
        <p>Erro ao carregar barbeiros</p>
        <p className="text-sm text-muted-foreground">{error.message}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Barbeiros</h1>
          <p className="text-muted-foreground">Gerencie os barbeiros da barbearia</p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-40"
          >
            <option value="all">Todos</option>
            <option value="active">Ativos</option>
            <option value="inactive">Inativos</option>
          </Select>
          {isAdmin && (
            <Button asChild className="bg-accent hover:bg-accent/90">
              <Link to="/barbers/new">
                <Plus className="mr-2 h-4 w-4" />
                Novo Barbeiro
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Desktop Table */}
      <Card className="hidden md:block">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Especialidades</TableHead>
                <TableHead>Comissão</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhum barbeiro encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((barber) => (
                  <TableRow key={barber.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 text-accent">
                          <Scissors className="h-4 w-4" />
                        </div>
                        <div>
                          <p>{barber.userName || barber.name}</p>
                          <p className="text-xs text-muted-foreground">{barber.userEmail}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{barber.phone || '—'}</TableCell>
                    <TableCell>
                      {barber.specialties ? (
                        <div className="flex flex-wrap gap-1">
                          {barber.specialties.split(',').map((s, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {s.trim()}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell>{barber.commissionRate ? `${barber.commissionRate}%` : '—'}</TableCell>
                    <TableCell>
                      <Badge variant={barber.active ? 'success' : 'default'}>
                        {barber.active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isAdmin && (
                          <>
                            <Button variant="ghost" size="icon" asChild>
                              <Link to={`/barbers/${barber.id}/edit`}>
                                <Edit className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleToggle(barber)}
                              disabled={toggleStatus.isPending}
                            >
                              {barber.active ? (
                                <UserX className="h-4 w-4 text-destructive" />
                              ) : (
                                <UserCheck className="h-4 w-4 text-green-600" />
                              )}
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
        </CardContent>
      </Card>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Nenhum barbeiro encontrado
            </CardContent>
          </Card>
        ) : (
          filtered.map((barber) => (
            <Card key={barber.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent">
                      <Scissors className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{barber.userName || barber.name}</p>
                      <p className="text-sm text-muted-foreground">{barber.phone || 'Sem telefone'}</p>
                    </div>
                  </div>
                  <Badge variant={barber.active ? 'success' : 'default'}>
                    {barber.active ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
                {barber.specialties && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {barber.specialties.split(',').map((s, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {s.trim()}
                      </Badge>
                    ))}
                  </div>
                )}
                {barber.commissionRate && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Comissão: {barber.commissionRate}%
                  </p>
                )}
                {isAdmin && (
                  <div className="mt-3 flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/barbers/${barber.id}/edit`}>
                        <Edit className="mr-1 h-3 w-3" />
                        Editar
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggle(barber)}
                      disabled={toggleStatus.isPending}
                    >
                      {barber.active ? (
                        <>
                          <UserX className="mr-1 h-3 w-3" />
                          Desativar
                        </>
                      ) : (
                        <>
                          <UserCheck className="mr-1 h-3 w-3" />
                          Ativar
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useServices, useToggleServiceStatus } from '@/hooks/useServices'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
import { Plus, Edit, ToggleLeft, ToggleRight, Loader2, Clock, DollarSign, Package } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export function ServiceList() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const [statusFilter, setStatusFilter] = useState('all')

  const { data, isLoading, error } = useServices()
  const toggleStatus = useToggleServiceStatus()

  const services = data?.data?.content || data?.data || data?.content || []
  const servicesArray = Array.isArray(services) ? services : []

  const filtered = servicesArray.filter((s) => {
    if (statusFilter === 'active') return s.active
    if (statusFilter === 'inactive') return !s.active
    return true
  })

  const handleToggle = (service) => {
    toggleStatus.mutate({ id: service.id, active: service.active })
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
        <p>Erro ao carregar serviços</p>
        <p className="text-sm text-muted-foreground">{error.message}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Serviços</h1>
          <p className="text-muted-foreground">Gerencie os serviços oferecidos</p>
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
              <Link to="/services/new">
                <Plus className="mr-2 h-4 w-4" />
                Novo Serviço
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
                <TableHead>Descrição</TableHead>
                <TableHead>Duração</TableHead>
                <TableHead>Preço</TableHead>
                <TableHead>Status</TableHead>
                {isAdmin && <TableHead className="text-right">Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 6 : 5} className="text-center py-8 text-muted-foreground">
                    Nenhum serviço encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((service) => (
                  <TableRow key={service.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 text-accent">
                          <Package className="h-4 w-4" />
                        </div>
                        {service.name}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {service.description || '—'}
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {service.durationMinutes} min
                      </span>
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(service.price)}</TableCell>
                    <TableCell>
                      <Badge variant={service.active ? 'success' : 'default'}>
                        {service.active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>
                    {isAdmin && (
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" asChild>
                            <Link to={`/services/${service.id}/edit`}>
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleToggle(service)}
                            disabled={toggleStatus.isPending}
                          >
                            {service.active ? (
                              <ToggleRight className="h-4 w-4 text-destructive" />
                            ) : (
                              <ToggleLeft className="h-4 w-4 text-green-600" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    )}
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
              Nenhum serviço encontrado
            </CardContent>
          </Card>
        ) : (
          filtered.map((service) => (
            <Card key={service.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{service.name}</p>
                    {service.description && (
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                        {service.description}
                      </p>
                    )}
                  </div>
                  <Badge variant={service.active ? 'success' : 'default'}>
                    {service.active ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
                <div className="mt-3 flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {service.durationMinutes} min
                  </span>
                  <span className="flex items-center gap-1 font-medium text-accent">
                    <DollarSign className="h-3 w-3" />
                    {formatCurrency(service.price)}
                  </span>
                </div>
                {isAdmin && (
                  <div className="mt-3 flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/services/${service.id}/edit`}>
                        <Edit className="mr-1 h-3 w-3" />
                        Editar
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggle(service)}
                      disabled={toggleStatus.isPending}
                    >
                      {service.active ? (
                        <>
                          <ToggleRight className="mr-1 h-3 w-3" />
                          Desativar
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="mr-1 h-3 w-3" />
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

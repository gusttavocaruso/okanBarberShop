import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { useActiveBarbers } from '@/hooks/useBarbers'
import { useClients, useCreateClient } from '@/hooks/useClients'
import { useActiveServices } from '@/hooks/useServices'
import { useAvailability } from '@/hooks/useAvailability'
import { useCreateAppointment } from '@/hooks/useAppointments'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Loader2, ArrowLeft, UserPlus, Clock, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

// Simple validation
function validateForm(data) {
  const errors = {}
  if (!data.barberId) errors.barberId = 'Selecione um barbeiro'
  if (!data.clientId) errors.clientId = 'Selecione um cliente'
  if (!data.serviceId) errors.serviceId = 'Selecione um serviço'
  if (!data.date) errors.date = 'Selecione a data'
  if (!data.time) errors.time = 'Selecione o horário'
  return errors
}

export function AppointmentForm() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    barberId: '', clientId: '', serviceId: '', date: '', time: '', notes: '',
  })
  const [errors, setErrors] = useState({})
  const [clientSearch, setClientSearch] = useState('')
  const [showQuickClient, setShowQuickClient] = useState(false)
  const [quickClient, setQuickClient] = useState({ name: '', phone: '', email: '' })

  const { data: barbersData, isLoading: loadingBarbers } = useActiveBarbers()
  const { data: clientsData, isLoading: loadingClients } = useClients()
  const { data: servicesData, isLoading: loadingServices } = useActiveServices()
  const { data: availabilityData, isLoading: loadingSlots } = useAvailability(formData.barberId, formData.date)
  const createAppointment = useCreateAppointment()
  const createClient = useCreateClient()

  const barbers = barbersData?.data || []
  const allClients = clientsData?.data?.content || clientsData?.data || []
  const services = servicesData?.data || []
  const slots = availabilityData?.data?.availableSlots || availabilityData?.data?.slots || []

  // Filter clients by search
  const filteredClients = useMemo(() => {
    if (!clientSearch) return allClients
    const search = clientSearch.toLowerCase()
    return allClients.filter(
      (c) => c.name?.toLowerCase().includes(search) || c.phone?.includes(search)
    )
  }, [allClients, clientSearch])

  const availableSlots = useMemo(() => {
    return slots.filter((s) => s.available)
  }, [slots])

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    // Reset time when date or barber changes
    if (field === 'date' || field === 'barberId') {
      setFormData((prev) => ({ ...prev, [field]: value, time: '' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const scheduledAt = `${formData.date}T${formData.time}:00`
    try {
      await createAppointment.mutateAsync({
        barberId: formData.barberId,
        clientId: formData.clientId,
        serviceId: formData.serviceId,
        scheduledAt,
        notes: formData.notes || null,
      })
      navigate('/appointments')
    } catch {
      // Error handled by mutation
    }
  }

  const handleQuickClientCreate = async () => {
    if (!quickClient.name || !quickClient.phone) return
    try {
      const result = await createClient.mutateAsync(quickClient)
      const newClient = result?.data
      if (newClient?.id) {
        updateField('clientId', newClient.id)
      }
      setShowQuickClient(false)
      setQuickClient({ name: '', phone: '', email: '' })
    } catch {
      // Error handled by mutation
    }
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/appointments')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Novo Agendamento</h2>
          <p className="text-sm text-muted-foreground">Preencha os dados para criar um agendamento</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardContent className="p-6 space-y-5">
            {/* Barbeiro */}
            <div className="space-y-2">
              <Label htmlFor="barber">Barbeiro *</Label>
              <Select
                id="barber"
                value={formData.barberId}
                onChange={(e) => updateField('barberId', e.target.value)}
                className={errors.barberId ? 'border-red-500' : ''}
              >
                <option value="">Selecione um barbeiro</option>
                {barbers.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </Select>
              {errors.barberId && <p className="text-sm text-red-500">{errors.barberId}</p>}
            </div>

            {/* Cliente */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="client">Cliente *</Label>
                <Button
                  type="button" variant="ghost" size="sm"
                  onClick={() => setShowQuickClient(true)}
                  className="text-accent hover:text-accent/80 -my-1"
                >
                  <UserPlus className="h-3.5 w-3.5 mr-1" />
                  Criar Cliente
                </Button>
              </div>
              <Input
                placeholder="Buscar cliente por nome ou telefone..."
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                className="mb-2"
              />
              <Select
                id="client"
                value={formData.clientId}
                onChange={(e) => updateField('clientId', e.target.value)}
                className={errors.clientId ? 'border-red-500' : ''}
              >
                <option value="">Selecione um cliente</option>
                {filteredClients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.phone ? `(${c.phone})` : ''}
                  </option>
                ))}
              </Select>
              {errors.clientId && <p className="text-sm text-red-500">{errors.clientId}</p>}
            </div>

            {/* Serviço */}
            <div className="space-y-2">
              <Label htmlFor="service">Serviço *</Label>
              <Select
                id="service"
                value={formData.serviceId}
                onChange={(e) => updateField('serviceId', e.target.value)}
                className={errors.serviceId ? 'border-red-500' : ''}
              >
                <option value="">Selecione um serviço</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} - R$ {Number(s.price).toFixed(2)} ({s.durationMinutes}min)
                  </option>
                ))}
              </Select>
              {errors.serviceId && <p className="text-sm text-red-500">{errors.serviceId}</p>}
            </div>

            {/* Data */}
            <div className="space-y-2">
              <Label htmlFor="date">Data *</Label>
              <Input
                id="date" type="date"
                value={formData.date}
                min={today}
                onChange={(e) => updateField('date', e.target.value)}
                className={errors.date ? 'border-red-500' : ''}
              />
              {errors.date && <p className="text-sm text-red-500">{errors.date}</p>}
            </div>

            {/* Horário - Time Slots */}
            <div className="space-y-2">
              <Label>Horário *</Label>
              {!formData.barberId || !formData.date ? (
                <p className="text-sm text-muted-foreground">
                  Selecione barbeiro e data para ver horários disponíveis
                </p>
              ) : loadingSlots ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Carregando horários...
                </div>
              ) : availableSlots.length === 0 ? (
                <p className="text-sm text-amber-600">
                  Nenhum horário disponível nesta data
                </p>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {availableSlots.map((slot) => {
                    const time = slot.startTime?.substring(0, 5) || slot.startTime
                    const isSelected = formData.time === time
                    return (
                      <button
                        key={time}
                        type="button"
                        onClick={() => updateField('time', time)}
                        className={cn(
                          'px-3 py-2 rounded-md text-sm font-medium border transition-colors',
                          isSelected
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
              {errors.time && <p className="text-sm text-red-500">{errors.time}</p>}
            </div>

            {/* Observações */}
            <div className="space-y-2">
              <Label htmlFor="notes">Observações</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Observações opcionais..."
                rows={3}
              />
            </div>

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button" variant="outline" className="flex-1"
                onClick={() => navigate('/appointments')}
              >
                Cancelar
              </Button>
              <Button
                type="submit" className="flex-1 bg-accent hover:bg-accent/90 text-white"
                disabled={createAppointment.isPending}
              >
                {createAppointment.isPending ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Salvando...</>
                ) : (
                  <><Check className="h-4 w-4 mr-2" /> Criar Agendamento</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Quick Client Dialog */}
      <Dialog open={showQuickClient} onOpenChange={setShowQuickClient}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Cliente Rápido</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome *</Label>
              <Input
                value={quickClient.name}
                onChange={(e) => setQuickClient((p) => ({ ...p, name: e.target.value }))}
                placeholder="Nome do cliente"
              />
            </div>
            <div className="space-y-2">
              <Label>Telefone *</Label>
              <Input
                value={quickClient.phone}
                onChange={(e) => setQuickClient((p) => ({ ...p, phone: e.target.value }))}
                placeholder="(11) 99999-9999"
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={quickClient.email}
                onChange={(e) => setQuickClient((p) => ({ ...p, email: e.target.value }))}
                placeholder="email@exemplo.com"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowQuickClient(false)}>Cancelar</Button>
            <Button
              onClick={handleQuickClientCreate}
              disabled={!quickClient.name || !quickClient.phone || createClient.isPending}
              className="bg-accent hover:bg-accent/90 text-white"
            >
              {createClient.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Criar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

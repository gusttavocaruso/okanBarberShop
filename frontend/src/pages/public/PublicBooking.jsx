import { useState, useMemo } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '@/config/api'
import { usePublicAvailability } from '@/hooks/useAvailability'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn, formatCurrency } from '@/lib/utils'
import { toast } from 'sonner'
import {
  Scissors, Clock, Calendar, User, Phone, Mail, Check,
  Loader2, ArrowRight, ArrowLeft, CheckCircle2, Star,
} from 'lucide-react'

const STEPS = ['barber', 'service', 'datetime', 'info', 'confirmation']

export function PublicBooking() {
  const [step, setStep] = useState(0)
  const [selectedBarber, setSelectedBarber] = useState(null)
  const [selectedService, setSelectedService] = useState(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [clientInfo, setClientInfo] = useState({ name: '', phone: '', email: '', notes: '' })
  const [booked, setBooked] = useState(false)

  // Fetch public data
  const { data: barbersRes, isLoading: loadingBarbers } = useQuery({
    queryKey: ['public-barbers'],
    queryFn: () => api.get('/api/public/barbers').then((r) => r.data),
  })

  const { data: servicesRes, isLoading: loadingServices } = useQuery({
    queryKey: ['public-services'],
    queryFn: () => api.get('/api/public/services').then((r) => r.data),
  })

  const { data: availData, isLoading: loadingSlots } = usePublicAvailability(
    selectedBarber?.id, selectedDate
  )

  const barbers = barbersRes?.data || []
  const services = servicesRes?.data || []
  const slots = (availData?.data?.availableSlots || availData?.data?.slots || []).filter((s) => s.available)

  const bookMutation = useMutation({
    mutationFn: (data) => api.post('/api/public/book', data).then((r) => r.data),
    onSuccess: () => {
      setBooked(true)
      toast.success('Agendamento realizado com sucesso!')
    },
    onError: (err) => {
      toast.error(err.message || 'Erro ao realizar agendamento')
    },
  })

  const today = new Date().toISOString().split('T')[0]

  const canProceed = () => {
    switch (STEPS[step]) {
      case 'barber': return !!selectedBarber
      case 'service': return !!selectedService
      case 'datetime': return !!selectedDate && !!selectedTime
      case 'info': return !!clientInfo.name && !!clientInfo.phone
      default: return false
    }
  }

  const handleNext = () => {
    if (step < STEPS.length - 1) setStep(step + 1)
  }

  const handleBack = () => {
    if (step > 0) setStep(step - 1)
  }

  const handleBook = async () => {
    const scheduledAt = `${selectedDate}T${selectedTime}:00`
    await bookMutation.mutateAsync({
      barberId: selectedBarber.id,
      serviceId: selectedService.id,
      clientName: clientInfo.name,
      clientPhone: clientInfo.phone,
      clientEmail: clientInfo.email || null,
      scheduledAt,
      notes: clientInfo.notes || null,
    })
  }

  // Confirmation screen
  if (booked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e] flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="p-8 space-y-6">
            <div className="flex justify-center">
              <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold">Agendamento Confirmado!</h2>
              <p className="text-muted-foreground mt-2">
                Seu agendamento foi realizado com sucesso.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 text-left space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Barbeiro:</span>
                <span className="text-sm font-medium">{selectedBarber?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Serviço:</span>
                <span className="text-sm font-medium">{selectedService?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Data:</span>
                <span className="text-sm font-medium">
                  {new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Horário:</span>
                <span className="text-sm font-medium">{selectedTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Valor:</span>
                <span className="text-sm font-bold text-accent">
                  {formatCurrency(selectedService?.price || 0)}
                </span>
              </div>
            </div>
            <Button
              className="w-full bg-accent hover:bg-accent/90 text-white"
              onClick={() => {
                setBooked(false)
                setStep(0)
                setSelectedBarber(null)
                setSelectedService(null)
                setSelectedDate('')
                setSelectedTime('')
                setClientInfo({ name: '', phone: '', email: '', notes: '' })
              }}
            >
              Fazer Novo Agendamento
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e]">
      {/* Header */}
      <div className="text-center py-8 px-4">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Scissors className="h-8 w-8 text-[#c9a96e]" />
          <h1 className="text-3xl font-bold text-white">Barbearia</h1>
        </div>
        <p className="text-gray-300">Agende seu horário online</p>
      </div>

      {/* Progress Steps */}
      <div className="max-w-2xl mx-auto px-4 mb-6">
        <div className="flex items-center justify-between">
          {['Barbeiro', 'Serviço', 'Horário', 'Dados'].map((label, i) => (
            <div key={label} className="flex items-center">
              <div className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors',
                i <= step
                  ? 'bg-[#c9a96e] text-white'
                  : 'bg-gray-600 text-gray-400'
              )}>
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span className={cn(
                'hidden sm:block ml-2 text-xs font-medium',
                i <= step ? 'text-[#c9a96e]' : 'text-gray-500'
              )}>
                {label}
              </span>
              {i < 3 && (
                <div className={cn(
                  'w-8 sm:w-16 h-0.5 mx-2',
                  i < step ? 'bg-[#c9a96e]' : 'bg-gray-600'
                )} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 pb-8">
        <Card>
          <CardContent className="p-6">
            {/* Step 1: Choose Barber */}
            {STEPS[step] === 'barber' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Escolha seu barbeiro</h3>
                {loadingBarbers ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-accent" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {barbers.map((barber) => (
                      <button
                        key={barber.id}
                        onClick={() => setSelectedBarber(barber)}
                        className={cn(
                          'flex items-center gap-4 p-4 rounded-lg border-2 transition-all text-left',
                          selectedBarber?.id === barber.id
                            ? 'border-[#c9a96e] bg-[#c9a96e]/5'
                            : 'border-input hover:border-[#c9a96e]/50'
                        )}
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent font-bold text-lg">
                          {barber.name?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold">{barber.name}</p>
                          {barber.specialties && (
                            <p className="text-xs text-muted-foreground">{barber.specialties}</p>
                          )}
                        </div>
                        {selectedBarber?.id === barber.id && (
                          <Check className="h-5 w-5 text-[#c9a96e] ml-auto" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Choose Service */}
            {STEPS[step] === 'service' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Escolha o serviço</h3>
                {loadingServices ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-accent" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    {services.map((service) => (
                      <button
                        key={service.id}
                        onClick={() => setSelectedService(service)}
                        className={cn(
                          'w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all text-left',
                          selectedService?.id === service.id
                            ? 'border-[#c9a96e] bg-[#c9a96e]/5'
                            : 'border-input hover:border-[#c9a96e]/50'
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Scissors className="h-5 w-5 text-accent" />
                          <div>
                            <p className="font-semibold">{service.name}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {service.durationMinutes} min
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-accent">{formatCurrency(service.price)}</p>
                          {selectedService?.id === service.id && (
                            <Check className="h-5 w-5 text-[#c9a96e] ml-auto" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Date & Time */}
            {STEPS[step] === 'datetime' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Escolha data e horário</h3>
                <div className="space-y-2">
                  <Label>Data</Label>
                  <Input
                    type="date"
                    min={today}
                    value={selectedDate}
                    onChange={(e) => { setSelectedDate(e.target.value); setSelectedTime('') }}
                  />
                </div>
                {selectedDate && (
                  <div className="space-y-2">
                    <Label>Horário disponível</Label>
                    {loadingSlots ? (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
                        <Loader2 className="h-4 w-4 animate-spin" /> Verificando disponibilidade...
                      </div>
                    ) : slots.length === 0 ? (
                      <p className="text-sm text-amber-600 py-4">
                        Sem horários disponíveis nesta data. Tente outra data.
                      </p>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                        {slots.map((slot) => {
                          const time = slot.startTime?.substring(0, 5) || slot.startTime
                          return (
                            <button
                              key={time}
                              onClick={() => setSelectedTime(time)}
                              className={cn(
                                'px-3 py-3 rounded-lg text-sm font-medium border-2 transition-all',
                                selectedTime === time
                                  ? 'bg-[#c9a96e] text-white border-[#c9a96e]'
                                  : 'border-input hover:border-[#c9a96e]/50'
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
            )}

            {/* Step 4: Client Info */}
            {STEPS[step] === 'info' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Seus dados</h3>
                <div className="space-y-2">
                  <Label>Nome completo *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      className="pl-9"
                      placeholder="Seu nome"
                      value={clientInfo.name}
                      onChange={(e) => setClientInfo((p) => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Telefone *</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      className="pl-9"
                      placeholder="(11) 99999-9999"
                      value={clientInfo.phone}
                      onChange={(e) => setClientInfo((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      className="pl-9" type="email"
                      placeholder="email@exemplo.com"
                      value={clientInfo.email}
                      onChange={(e) => setClientInfo((p) => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Observações</Label>
                  <Textarea
                    placeholder="Alguma observação? (opcional)"
                    value={clientInfo.notes}
                    onChange={(e) => setClientInfo((p) => ({ ...p, notes: e.target.value }))}
                    rows={3}
                  />
                </div>

                {/* Summary */}
                <div className="bg-muted/50 rounded-lg p-4 space-y-2 mt-4">
                  <h4 className="font-semibold text-sm">Resumo do agendamento</h4>
                  <div className="text-sm space-y-1">
                    <p><span className="text-muted-foreground">Barbeiro:</span> {selectedBarber?.name}</p>
                    <p><span className="text-muted-foreground">Serviço:</span> {selectedService?.name}</p>
                    <p>
                      <span className="text-muted-foreground">Data:</span>{' '}
                      {new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR')} às {selectedTime}
                    </p>
                    <p className="font-bold text-accent">
                      Valor: {formatCurrency(selectedService?.price || 0)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-6 pt-4 border-t">
              {step > 0 ? (
                <Button variant="outline" onClick={handleBack}>
                  <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
                </Button>
              ) : <div />}

              {STEPS[step] === 'info' ? (
                <Button
                  onClick={handleBook}
                  disabled={!canProceed() || bookMutation.isPending}
                  className="bg-[#c9a96e] hover:bg-[#c9a96e]/90 text-white"
                >
                  {bookMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Agendando...</>
                  ) : (
                    <><Check className="h-4 w-4 mr-2" /> Confirmar Agendamento</>
                  )}
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="bg-[#c9a96e] hover:bg-[#c9a96e]/90 text-white"
                >
                  Próximo <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

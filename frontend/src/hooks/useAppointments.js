import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { appointmentService } from '@/services/appointmentService'
import { toast } from 'sonner'

export function useAppointments(page = 0, size = 20) {
  return useQuery({
    queryKey: ['appointments', page, size],
    queryFn: () => appointmentService.getAll(page, size),
  })
}

export function useAppointment(id) {
  return useQuery({
    queryKey: ['appointment', id],
    queryFn: () => appointmentService.getById(id),
    enabled: !!id,
  })
}

export function useBarberTodayAppointments(barberId) {
  return useQuery({
    queryKey: ['appointments', 'barber-today', barberId],
    queryFn: () => appointmentService.getByBarberToday(barberId),
    enabled: !!barberId,
  })
}

export function useCreateAppointment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => appointmentService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      toast.success('Agendamento criado com sucesso!')
    },
    onError: (error) => {
      toast.error(error.message || 'Erro ao criar agendamento')
    },
  })
}

export function useRescheduleAppointment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, newScheduledAt }) => appointmentService.reschedule(id, newScheduledAt),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      toast.success('Agendamento reagendado com sucesso!')
    },
    onError: (error) => {
      toast.error(error.message || 'Erro ao reagendar')
    },
  })
}

export function useCancelAppointment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => appointmentService.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      toast.success('Agendamento cancelado!')
    },
    onError: (error) => {
      toast.error(error.message || 'Erro ao cancelar')
    },
  })
}

export function useCompleteAppointment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => appointmentService.complete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      toast.success('Agendamento concluído!')
    },
    onError: (error) => {
      toast.error(error.message || 'Erro ao concluir')
    },
  })
}

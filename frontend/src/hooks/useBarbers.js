import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { barberService } from '@/services/barberService'
import { toast } from 'sonner'

export function useBarbers() {
  return useQuery({
    queryKey: ['barbers'],
    queryFn: () => barberService.getAll(),
  })
}

export function useActiveBarbers() {
  return useQuery({
    queryKey: ['barbers', 'active'],
    queryFn: () => barberService.getActive(),
  })
}

export function useBarber(id) {
  return useQuery({
    queryKey: ['barbers', id],
    queryFn: () => barberService.getById(id),
    enabled: !!id,
  })
}

export function useCreateBarber() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => barberService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['barbers'] })
      toast.success('Barbeiro criado com sucesso!')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erro ao criar barbeiro')
    },
  })
}

export function useUpdateBarber() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => barberService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['barbers'] })
      toast.success('Barbeiro atualizado com sucesso!')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erro ao atualizar barbeiro')
    },
  })
}

export function useToggleBarberStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }) =>
      active ? barberService.deactivate(id) : barberService.activate(id),
    onSuccess: (_, { active }) => {
      queryClient.invalidateQueries({ queryKey: ['barbers'] })
      toast.success(active ? 'Barbeiro desativado' : 'Barbeiro ativado')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erro ao alterar status')
    },
  })
}

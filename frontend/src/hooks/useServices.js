import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { serviceService } from '@/services/serviceService'
import { toast } from 'sonner'

export function useServices(page = 0, size = 50) {
  return useQuery({
    queryKey: ['services', page, size],
    queryFn: () => serviceService.getAll(page, size),
  })
}

export function useActiveServices() {
  return useQuery({
    queryKey: ['services', 'active'],
    queryFn: () => serviceService.getActive(),
  })
}

export function useService(id) {
  return useQuery({
    queryKey: ['services', id],
    queryFn: () => serviceService.getById(id),
    enabled: !!id,
  })
}

export function useCreateService() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => serviceService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
      toast.success('Serviço criado com sucesso!')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erro ao criar serviço')
    },
  })
}

export function useUpdateService() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => serviceService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
      toast.success('Serviço atualizado com sucesso!')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erro ao atualizar serviço')
    },
  })
}

export function useToggleServiceStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }) =>
      active ? serviceService.deactivate(id) : serviceService.activate(id),
    onSuccess: (_, { active }) => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
      toast.success(active ? 'Serviço desativado' : 'Serviço ativado')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erro ao alterar status')
    },
  })
}

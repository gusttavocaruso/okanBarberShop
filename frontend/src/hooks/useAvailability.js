import { useQuery } from '@tanstack/react-query'
import { appointmentService } from '@/services/appointmentService'
import api from '@/config/api'

export function useAvailability(barberId, date) {
  return useQuery({
    queryKey: ['availability', barberId, date],
    queryFn: () => appointmentService.getAvailability(barberId, date),
    enabled: !!barberId && !!date,
    staleTime: 60 * 1000, // 1 min
  })
}

export function usePublicAvailability(barberId, date) {
  return useQuery({
    queryKey: ['public-availability', barberId, date],
    queryFn: async () => {
      const response = await api.get('/api/public/availability', {
        params: { barberId, date },
      })
      return response.data
    },
    enabled: !!barberId && !!date,
    staleTime: 60 * 1000,
  })
}

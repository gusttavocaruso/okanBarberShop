import { useQuery } from '@tanstack/react-query'
import { reportService } from '@/services/reportService'

export function useDailyReport(barberId, date) {
  return useQuery({
    queryKey: ['reports', 'daily', barberId, date],
    queryFn: () => reportService.getDaily(barberId, date),
    enabled: !!barberId && !!date,
  })
}

export function useWeeklyReport(barberId, date) {
  return useQuery({
    queryKey: ['reports', 'weekly', barberId, date],
    queryFn: () => reportService.getWeekly(barberId, date),
    enabled: !!barberId && !!date,
  })
}

export function useMonthlyReport(barberId, year, month) {
  return useQuery({
    queryKey: ['reports', 'monthly', barberId, year, month],
    queryFn: () => reportService.getMonthly(barberId, year, month),
    enabled: !!barberId && !!year && !!month,
  })
}

export function useAllBarbersReport(date) {
  return useQuery({
    queryKey: ['reports', 'all-barbers', date],
    queryFn: () => reportService.getAllBarbers(date),
    enabled: !!date,
  })
}

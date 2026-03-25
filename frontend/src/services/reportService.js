import api from '@/config/api'

export const reportService = {
  async getDaily(barberId, date) {
    const response = await api.get('/api/reports/daily', {
      params: { barberId, date },
    })
    return response.data
  },

  async getWeekly(barberId, date) {
    const response = await api.get('/api/reports/weekly', {
      params: { barberId, date },
    })
    return response.data
  },

  async getMonthly(barberId, year, month) {
    const response = await api.get('/api/reports/monthly', {
      params: { barberId, year, month },
    })
    return response.data
  },

  async getAllBarbers(date) {
    const response = await api.get('/api/reports/all-barbers', {
      params: { date },
    })
    return response.data
  },
}

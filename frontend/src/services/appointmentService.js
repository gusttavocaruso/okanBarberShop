import api from '@/config/api'

export const appointmentService = {
  async getAll(page = 0, size = 20) {
    const response = await api.get('/api/appointments', { params: { page, size } })
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/api/appointments/${id}`)
    return response.data
  },

  async create(data) {
    const response = await api.post('/api/appointments', data)
    return response.data
  },

  async reschedule(id, newScheduledAt) {
    const response = await api.put(`/api/appointments/${id}/reschedule`, { newScheduledAt })
    return response.data
  },

  async cancel(id) {
    const response = await api.put(`/api/appointments/${id}/cancel`)
    return response.data
  },

  async complete(id) {
    const response = await api.put(`/api/appointments/${id}/complete`)
    return response.data
  },

  async getByBarberToday(barberId) {
    const response = await api.get(`/api/appointments/barber/${barberId}/today`)
    return response.data
  },

  async getAvailability(barberId, date) {
    const response = await api.get('/api/appointments/availability', {
      params: { barberId, date },
    })
    return response.data
  },
}

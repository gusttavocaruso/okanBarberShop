import api from '@/config/api'

export const barberService = {
  async getAll() {
    const response = await api.get('/api/barbers')
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/api/barbers/${id}`)
    return response.data
  },

  async create(data) {
    const response = await api.post('/api/barbers', data)
    return response.data
  },

  async update(id, data) {
    const response = await api.put(`/api/barbers/${id}`, data)
    return response.data
  },

  async delete(id) {
    const response = await api.delete(`/api/barbers/${id}`)
    return response.data
  },

  async deactivate(id) {
    const response = await api.delete(`/api/barbers/${id}`)
    return response.data
  },

  async activate(id) {
    const response = await api.put(`/api/barbers/${id}/activate`)
    return response.data
  },

  async getActive() {
    const response = await api.get('/api/public/barbers')
    return response.data
  },
}

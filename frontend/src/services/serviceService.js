import api from '@/config/api'

export const serviceService = {
  async getAll(page = 0, size = 20) {
    const response = await api.get('/api/services', { params: { page, size } })
    return response.data
  },

  async getActive() {
    const response = await api.get('/api/services/active')
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/api/services/${id}`)
    return response.data
  },

  async create(data) {
    const response = await api.post('/api/services', data)
    return response.data
  },

  async update(id, data) {
    const response = await api.put(`/api/services/${id}`, data)
    return response.data
  },

  async deactivate(id) {
    const response = await api.delete(`/api/services/${id}`)
    return response.data
  },

  async activate(id) {
    const response = await api.put(`/api/services/${id}/activate`)
    return response.data
  },
}

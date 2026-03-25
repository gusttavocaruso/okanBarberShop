import api from '@/config/api'

export const clientService = {
  async getAll(page = 0, size = 20) {
    const response = await api.get('/api/clients', { params: { page, size } })
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/api/clients/${id}`)
    return response.data
  },

  async create(data) {
    const response = await api.post('/api/clients', data)
    return response.data
  },

  async update(id, data) {
    const response = await api.put(`/api/clients/${id}`, data)
    return response.data
  },

  async delete(id) {
    const response = await api.delete(`/api/clients/${id}`)
    return response.data
  },
}

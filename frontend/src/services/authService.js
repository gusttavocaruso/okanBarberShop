import api from '@/config/api'

export const authService = {
  async loginWithGoogle(googleToken) {
    const response = await api.post('/api/auth/google', { googleToken })
    return response.data
  },

  async getCurrentUser() {
    const response = await api.get('/api/auth/me')
    return response.data
  },

  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },
}

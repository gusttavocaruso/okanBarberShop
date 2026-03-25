import { Routes, Route, Navigate } from 'react-router-dom'
import { PrivateRoute } from './PrivateRoute'
import { PublicRoute } from './PublicRoute'
import { AdminRoute } from './AdminRoute'
import { Layout } from '@/components/layout/Layout'
import { Login } from '@/pages/auth/Login'
import { Dashboard } from '@/pages/dashboard/Dashboard'
import { AppointmentList } from '@/pages/appointments/AppointmentList'
import { AppointmentForm } from '@/pages/appointments/AppointmentForm'
import { AppointmentDetails } from '@/pages/appointments/AppointmentDetails'
import { PublicBooking } from '@/pages/public/PublicBooking'
import { BarberList } from '@/pages/barbers/BarberList'
import { BarberForm } from '@/pages/barbers/BarberForm'
import { ClientList } from '@/pages/clients/ClientList'
import { ClientForm } from '@/pages/clients/ClientForm'
import { ServiceList } from '@/pages/services/ServiceList'
import { ServiceForm } from '@/pages/services/ServiceForm'
import { ReportsPage } from '@/pages/reports/ReportsPage'

function PrivateLayout({ children }) {
  return (
    <PrivateRoute>
      <Layout>{children}</Layout>
    </PrivateRoute>
  )
}

function AdminLayout({ children }) {
  return (
    <AdminRoute>
      <Layout>{children}</Layout>
    </AdminRoute>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      {/* /login/callback não é mais necessário - o Google GIS usa callback JS */}

      {/* Public Booking - no auth required */}
      <Route path="/book" element={<PublicBooking />} />

      {/* Private Routes */}
      <Route path="/dashboard" element={<PrivateLayout><Dashboard /></PrivateLayout>} />

      {/* Appointments */}
      <Route path="/appointments" element={<PrivateLayout><AppointmentList /></PrivateLayout>} />
      <Route path="/appointments/new" element={<PrivateLayout><AppointmentForm /></PrivateLayout>} />
      <Route path="/appointments/:id" element={<PrivateLayout><AppointmentDetails /></PrivateLayout>} />

      {/* Barbers (ADMIN only) */}
      <Route path="/barbers" element={<AdminLayout><BarberList /></AdminLayout>} />
      <Route path="/barbers/new" element={<AdminLayout><BarberForm /></AdminLayout>} />
      <Route path="/barbers/:id/edit" element={<AdminLayout><BarberForm /></AdminLayout>} />

      {/* Clients */}
      <Route path="/clients" element={<PrivateLayout><ClientList /></PrivateLayout>} />
      <Route path="/clients/new" element={<PrivateLayout><ClientForm /></PrivateLayout>} />
      <Route path="/clients/:id/edit" element={<PrivateLayout><ClientForm /></PrivateLayout>} />

      {/* Services (ADMIN only) */}
      <Route path="/services" element={<AdminLayout><ServiceList /></AdminLayout>} />
      <Route path="/services/new" element={<AdminLayout><ServiceForm /></AdminLayout>} />
      <Route path="/services/:id/edit" element={<AdminLayout><ServiceForm /></AdminLayout>} />

      {/* Reports */}
      <Route path="/reports" element={<PrivateLayout><ReportsPage /></PrivateLayout>} />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useBarber, useCreateBarber, useUpdateBarber } from '@/hooks/useBarbers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Loader2, Save } from 'lucide-react'

const barberSchema = z.object({
  userId: z.string().min(1, 'ID do usuário é obrigatório').uuid('ID inválido'),
  phone: z.string().optional(),
  specialties: z.string().optional(),
  commissionRate: z.coerce
    .number()
    .min(0, 'Mínimo 0%')
    .max(100, 'Máximo 100%')
    .optional()
    .or(z.literal('')),
})

export function BarberForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditing = !!id

  const { data: barberData, isLoading: loadingBarber } = useBarber(id)
  const createBarber = useCreateBarber()
  const updateBarber = useUpdateBarber()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(barberSchema),
    defaultValues: {
      userId: '',
      phone: '',
      specialties: '',
      commissionRate: '',
    },
  })

  useEffect(() => {
    if (barberData?.data || barberData) {
      const barber = barberData?.data || barberData
      reset({
        userId: barber.userId || '',
        phone: barber.phone || '',
        specialties: barber.specialties || '',
        commissionRate: barber.commissionRate ?? '',
      })
    }
  }, [barberData, reset])

  const onSubmit = async (values) => {
    const payload = {
      userId: values.userId,
      phone: values.phone || null,
      specialties: values.specialties || null,
      commissionRate: values.commissionRate !== '' ? Number(values.commissionRate) : null,
    }

    try {
      if (isEditing) {
        await updateBarber.mutateAsync({ id, data: payload })
      } else {
        await createBarber.mutateAsync(payload)
      }
      navigate('/barbers')
    } catch {
      // error handled by hook
    }
  }

  if (isEditing && loadingBarber) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/barbers')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isEditing ? 'Editar Barbeiro' : 'Novo Barbeiro'}
          </h1>
          <p className="text-muted-foreground">
            {isEditing ? 'Atualize os dados do barbeiro' : 'Preencha os dados do novo barbeiro'}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dados do Barbeiro</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="userId">ID do Usuário *</Label>
              <Input
                id="userId"
                placeholder="UUID do usuário"
                disabled={isEditing}
                {...register('userId')}
              />
              {errors.userId && (
                <p className="text-sm text-destructive">{errors.userId.message}</p>
              )}
              <p className="text-xs text-muted-foreground">
                O usuário deve existir no sistema com role BARBER
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                placeholder="(11) 99999-9999"
                {...register('phone')}
              />
              {errors.phone && (
                <p className="text-sm text-destructive">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialties">Especialidades</Label>
              <Input
                id="specialties"
                placeholder="Corte, Barba, Coloração (separado por vírgula)"
                {...register('specialties')}
              />
              {errors.specialties && (
                <p className="text-sm text-destructive">{errors.specialties.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="commissionRate">Taxa de Comissão (%)</Label>
              <Input
                id="commissionRate"
                type="number"
                step="0.01"
                min="0"
                max="100"
                placeholder="Ex: 50"
                {...register('commissionRate')}
              />
              {errors.commissionRate && (
                <p className="text-sm text-destructive">{errors.commissionRate.message}</p>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                className="bg-accent hover:bg-accent/90"
                disabled={isSubmitting || createBarber.isPending || updateBarber.isPending}
              >
                {(isSubmitting || createBarber.isPending || updateBarber.isPending) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                <Save className="mr-2 h-4 w-4" />
                {isEditing ? 'Salvar Alterações' : 'Criar Barbeiro'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/barbers')}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

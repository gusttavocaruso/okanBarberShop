import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useService, useCreateService, useUpdateService } from '@/hooks/useServices'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Loader2, Save } from 'lucide-react'

const serviceSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: z.string().optional(),
  durationMinutes: z.coerce.number().min(1, 'Duração mínima de 1 minuto').int('Deve ser número inteiro'),
  price: z.coerce.number().min(0.01, 'Preço deve ser maior que zero'),
})

export function ServiceForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditing = !!id

  const { data: serviceData, isLoading: loadingService } = useService(id)
  const createService = useCreateService()
  const updateService = useUpdateService()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: '',
      description: '',
      durationMinutes: '',
      price: '',
    },
  })

  useEffect(() => {
    if (serviceData?.data || serviceData) {
      const service = serviceData?.data || serviceData
      reset({
        name: service.name || '',
        description: service.description || '',
        durationMinutes: service.durationMinutes || '',
        price: service.price || '',
      })
    }
  }, [serviceData, reset])

  const onSubmit = async (values) => {
    const payload = {
      name: values.name,
      description: values.description || null,
      durationMinutes: Number(values.durationMinutes),
      price: Number(values.price),
    }

    try {
      if (isEditing) {
        await updateService.mutateAsync({ id, data: payload })
      } else {
        await createService.mutateAsync(payload)
      }
      navigate('/services')
    } catch {
      // handled by hook
    }
  }

  if (isEditing && loadingService) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/services')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isEditing ? 'Editar Serviço' : 'Novo Serviço'}
          </h1>
          <p className="text-muted-foreground">
            {isEditing ? 'Atualize os dados do serviço' : 'Preencha os dados do novo serviço'}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dados do Serviço</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                placeholder="Ex: Corte Masculino"
                {...register('name')}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                placeholder="Descreva o serviço..."
                rows={3}
                {...register('description')}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="durationMinutes">Duração (minutos) *</Label>
                <Input
                  id="durationMinutes"
                  type="number"
                  min="1"
                  placeholder="Ex: 30"
                  {...register('durationMinutes')}
                />
                {errors.durationMinutes && (
                  <p className="text-sm text-destructive">{errors.durationMinutes.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Preço (R$) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Ex: 45.00"
                  {...register('price')}
                />
                {errors.price && (
                  <p className="text-sm text-destructive">{errors.price.message}</p>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                className="bg-accent hover:bg-accent/90"
                disabled={isSubmitting || createService.isPending || updateService.isPending}
              >
                {(isSubmitting || createService.isPending || updateService.isPending) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                <Save className="mr-2 h-4 w-4" />
                {isEditing ? 'Salvar Alterações' : 'Criar Serviço'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/services')}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

import { useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Scissors } from 'lucide-react'
import { toast } from 'sonner'

export function Login() {
  const { login, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const googleBtnRef = useRef(null)
  const gsiInitialized = useRef(false)

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [isAuthenticated, navigate])

  // Callback que o Google chama após o usuário se autenticar
  const handleGoogleCallback = useCallback(async (response) => {
    // response.credential contém o Google ID Token (JWT)
    const idToken = response.credential
    if (!idToken) {
      toast.error('Erro ao obter token do Google.')
      return
    }

    try {
      await login(idToken)
      navigate('/dashboard', { replace: true })
      toast.success('Login realizado com sucesso!')
    } catch (err) {
      console.error('Erro no login:', err)
      toast.error('Erro ao fazer login. Tente novamente.')
    }
  }, [login, navigate])

  // Inicializa o Google Identity Services (GIS)
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId || gsiInitialized.current) return

    const initializeGsi = () => {
      if (!window.google?.accounts?.id) return

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleCallback,
        auto_select: false,
        cancel_on_tap_outside: true,
      })

      // Renderiza o botão do Google dentro do container
      if (googleBtnRef.current) {
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          width: '100%',
          text: 'signin_with',
          shape: 'rectangular',
          logo_alignment: 'left',
        })
      }

      gsiInitialized.current = true
    }

    // Se o script do Google já estiver carregado
    if (window.google?.accounts?.id) {
      initializeGsi()
      return
    }

    // Carrega o script do Google Identity Services
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = initializeGsi
    script.onerror = () => {
      console.error('Falha ao carregar Google Identity Services')
      toast.error('Erro ao carregar autenticação Google.')
    }
    document.head.appendChild(script)

    return () => {
      // Cleanup: não remove o script pois pode ser reutilizado
    }
  }, [handleGoogleCallback])

  // Fallback: botão manual caso o GIS não renderize
  const handleManualGoogleLogin = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId) {
      toast.error('Google Client ID não configurado.')
      return
    }

    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt()
    } else {
      toast.error('Google Sign-In não carregou. Recarregue a página.')
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    )
  }

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 px-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="flex flex-col items-center space-y-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg">
            <Scissors className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">BarberShop</h1>
          <p className="text-muted-foreground text-center">
            Sistema de Gerenciamento para Barbearias
          </p>
        </div>

        {/* Login Card */}
        <Card className="shadow-xl border-0 bg-card/80 backdrop-blur">
          <CardHeader className="text-center space-y-1">
            <CardTitle className="text-xl">Bem-vindo de volta</CardTitle>
            <CardDescription>
              Faça login para acessar o painel de gerenciamento
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!clientId ? (
              <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-center">
                <p className="text-sm text-red-600 font-medium">
                  ⚠️ Google Client ID não configurado.
                </p>
                <p className="text-xs text-red-500 mt-1">
                  Configure VITE_GOOGLE_CLIENT_ID no arquivo .env do frontend.
                </p>
              </div>
            ) : (
              <>
                {/* Container para o botão renderizado pelo Google */}
                <div
                  ref={googleBtnRef}
                  className="flex justify-center w-full [&>div]:w-full"
                />

                {/* Botão fallback caso o GIS não renderize */}
                <Button
                  className="w-full h-12 text-base gap-3 bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 shadow-sm"
                  onClick={handleManualGoogleLogin}
                  variant="outline"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Entrar com Google
                </Button>
              </>
            )}

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  Acesso restrito
                </span>
              </div>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              Somente usuários autorizados podem acessar o sistema.
              Entre em contato com o administrador para obter acesso.
            </p>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} BarberShop. Todos os direitos reservados.
        </p>
      </div>
    </div>
  )
}

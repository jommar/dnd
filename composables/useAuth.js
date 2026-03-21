export const useAuth = () => {
  const user = useState('auth_user', () => null)
  const loading = useState('auth_loading', () => true)
  const runtimeConfig = useRuntimeConfig()

  const fetchUser = async () => {
    if (runtimeConfig.public.featureFlags.skipAuth) {
      user.value = {
        id: 'temp-user-id',
        display_name: 'Guest User',
        email: 'guest@example.com',
        avatar_url: null
      }
      loading.value = false
      return
    }

    loading.value = true
    try {
      const { data, error } = await useFetch('/api/auth/me', {
        key: 'auth_me',
        server: true
      })
      
      if (data.value?.success) {
        user.value = data.value.user
      } else {
        user.value = null
      }
    } catch (e) {
      console.error('Auth fetch error:', e)
      user.value = null
    } finally {
      loading.value = false
    }
  }

  const login = () => {
    if (runtimeConfig.public.featureFlags.skipAuth) {
      navigateTo('/dashboard')
      return
    }
    window.location.href = '/api/auth/google'
  }

  const logout = async () => {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
      user.value = null
      navigateTo('/')
    } catch (e) {
      console.error('Logout error:', e)
    }
  }

  return {
    user,
    loading,
    fetchUser,
    login,
    logout
  }
}

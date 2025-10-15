import React, { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { User } from '../../models/types'
import { storage, STORAGE_KEYS } from '../../services/storage'
import Button from '../../components/UI/Button'
import Input from '../../components/UI/Input'
import Toggle from '../../components/UI/Toggle'
import { UserIcon } from '../../components/UI/Icons'

const UserProfile: React.FC = () => {
  const { user, logout } = useAuth()
  const [formData, setFormData] = useState<Partial<User>>({})
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [privacyAccepted, setPrivacyAccepted] = useState(false)

  useEffect(() => {
    if (user) {
      setFormData(user)
      // Verificar si ya aceptó la política de privacidad
      const privacyStatus = localStorage.getItem(`privacy_${user.id}`)
      setPrivacyAccepted(privacyStatus === 'accepted')
    }
  }, [user])

  const handleInputChange = (field: keyof User, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const validatePhone = (phone: string): boolean => {
    // Validar formato E.164 mexicano
    const phoneRegex = /^\+52[1-9]\d{9}$/
    return phoneRegex.test(phone)
  }

  const handleSave = async () => {
    setLoading(true)
    setMessage('')

    try {
      // Validaciones
      if (!formData.nombre?.trim()) {
        throw new Error('El nombre es requerido')
      }

      if (!formData.email?.trim()) {
        throw new Error('El email es requerido')
      }

      if (formData.telefonoE164 && !validatePhone(formData.telefonoE164)) {
        throw new Error('El teléfono debe tener formato +52XXXXXXXXXX')
      }

      // Actualizar usuario en localStorage
      const users = storage.get<User[]>(STORAGE_KEYS.USERS) || []
      const updatedUsers = users.map(u => 
        u.id === user?.id ? { ...u, ...formData } : u
      )
      storage.set(STORAGE_KEYS.USERS, updatedUsers)

      // Actualizar sesión
      const session = storage.get(STORAGE_KEYS.SESSION) as any
      if (session && session.user) {
        session.user = { ...session.user, ...formData }
        storage.set(STORAGE_KEYS.SESSION, session)
      }

      setMessage('Perfil actualizado correctamente')
      setIsEditing(false)
      
      // Recargar página para actualizar contexto
      window.location.reload()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Error al actualizar')
    } finally {
      setLoading(false)
    }
  }

  const handlePrivacyAccept = () => {
    if (user) {
      localStorage.setItem(`privacy_${user.id}`, 'accepted')
      setPrivacyAccepted(true)
      setMessage('Política de privacidad aceptada')
    }
  }

  if (!user) return null

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg">
        {/* Header */}
        <div className="bg-navy text-white p-4 sm:p-6 rounded-t-lg">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="bg-gold p-2 sm:p-3 rounded-full">
              <UserIcon size={24} color="#0a2540" className="sm:w-8 sm:h-8" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">Mi Perfil</h1>
              <p className="text-sm sm:text-base text-gold-200">Gestiona tu información personal y preferencias</p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {/* Política de Privacidad */}
          {!privacyAccepted && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <h3 className="text-base sm:text-lg font-semibold text-yellow-800 mb-2">
                Política de Privacidad
              </h3>
              <p className="text-sm sm:text-base text-yellow-700 mb-4">
                Para continuar usando CotoPay, debes aceptar nuestra política de privacidad y el tratamiento de tus datos personales según la Ley Federal de Protección de Datos Personales.
              </p>
              <Button variant="warning" onClick={handlePrivacyAccept} className="w-full sm:w-auto">
                Aceptar Política de Privacidad
              </Button>
            </div>
          )}

          {/* Mensaje de estado */}
          {message && (
            <div className={`p-4 rounded-lg mb-6 text-sm sm:text-base ${
              message.includes('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
            }`}>
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
            {/* Información Personal */}
            <div>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 space-y-2 sm:space-y-0">
                <h2 className="text-lg sm:text-xl font-semibold text-navy">Información Personal</h2>
                {!isEditing ? (
                  <Button variant="secondary" onClick={() => setIsEditing(true)} className="w-full sm:w-auto">
                    Editar
                  </Button>
                ) : (
                  <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                    <Button variant="ghost" onClick={() => {
                      setIsEditing(false)
                      setFormData(user)
                    }} className="w-full sm:w-auto">
                      Cancelar
                    </Button>
                    <Button variant="primary" onClick={handleSave} loading={loading} className="w-full sm:w-auto">
                      Guardar
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <Input
                  label="Nombre Completo"
                  value={formData.nombre || ''}
                  onChange={(e) => handleInputChange('nombre', e.target.value)}
                  disabled={!isEditing}
                  placeholder="Ingresa tu nombre completo"
                />

                <Input
                  label="Correo Electrónico"
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  disabled={!isEditing}
                  placeholder="tu@email.com"
                />

                <Input
                  label="Teléfono (formato: +52XXXXXXXXXX)"
                  value={formData.telefonoE164 || ''}
                  onChange={(e) => handleInputChange('telefonoE164', e.target.value)}
                  disabled={!isEditing}
                  placeholder="+52551234567"
                />

                <div className="pt-4">
                  <Toggle
                    checked={formData.whatsappOptIn || false}
                    onChange={(checked) => handleInputChange('whatsappOptIn', checked)}
                    disabled={!isEditing}
                    label="Acepto recibir mensajes por WhatsApp"
                  />
                </div>
              </div>
            </div>

            {/* Preferencias de Notificaciones */}
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-navy mb-6">Preferencias de Notificaciones</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-base sm:text-lg font-medium text-gray-800 mb-3">Canales de Notificación</h3>
                  <div className="space-y-3">
                    <Toggle
                      checked={formData.notifEmail || false}
                      onChange={(checked) => handleInputChange('notifEmail', checked)}
                      disabled={!isEditing}
                      label="Notificaciones por Email"
                    />
                    <Toggle
                      checked={formData.notifWhatsApp || false}
                      onChange={(checked) => handleInputChange('notifWhatsApp', checked)}
                      disabled={!isEditing}
                      label="Notificaciones por WhatsApp"
                    />
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">Tipos de Notificaciones:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Recordatorios de vencimiento</li>
                    <li>• Confirmaciones de pago</li>
                    <li>• Estado de validación</li>
                    <li>• Comunicados importantes</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Propiedades */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <h2 className="text-xl font-semibold text-navy mb-6">Mis Propiedades</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {user.propiedades.map((propiedad) => (
                <div key={propiedad.id} className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {propiedad.coto} - {propiedad.calle} #{propiedad.numero}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Cuota: ${propiedad.cuotaMensual.toLocaleString()} MXN
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      propiedad.activa 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {propiedad.activa ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Acciones de Cuenta */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <h2 className="text-xl font-semibold text-navy mb-6">Configuración de Cuenta</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="error" onClick={logout}>
                Cerrar Sesión
              </Button>
              <Button variant="ghost" onClick={() => {
                if (confirm('¿Estás seguro? Esta acción eliminará todos tus datos locales.')) {
                  storage.clear()
                  window.location.reload()
                }
              }}>
                Restablecer Datos Locales
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserProfile
import { useState } from 'react'
import { authService } from '../../services/auth'
import { Button, Card } from '../../components/UI/index'
import { 
  QuestionMarkCircleIcon, 
  TicketIcon, 
  PhoneIcon, 
  EnvelopeIcon, 
  ChatIcon,
  CreditCardIcon,
  UserIcon,
  BellIcon,
  SettingsIcon
} from '../../components/UI/Icons'

const UserHelp = () => {
  const user = authService.getCurrentUser()
  const [activeTab, setActiveTab] = useState<'faq' | 'tickets' | 'contact'>('faq')

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Cargando información del usuario...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <QuestionMarkCircleIcon className="w-8 h-8 text-navy" />
        <div>
          <h1 className="text-2xl font-bold text-navy">Centro de Ayuda</h1>
          <p className="text-gray-600">Encuentra respuestas o contacta con soporte</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'faq', label: 'Preguntas Frecuentes', icon: QuestionMarkCircleIcon },
            { id: 'tickets', label: 'Mis Tickets', icon: TicketIcon },
            { id: 'contact', label: 'Contacto', icon: PhoneIcon }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-navy text-navy'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>

      {/* FAQ Tab */}
      {activeTab === 'faq' && (
        <div className="space-y-6">
          {/* Pagos y Comprobantes */}
          <Card className="p-6 border-l-4 border-navy">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-navy-100 rounded-lg flex items-center justify-center">
                <CreditCardIcon className="w-5 h-5 text-navy" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-navy">Pagos y Comprobantes</h2>
                <p className="text-sm text-gray-500">Todo sobre pagos, comprobantes y validaciones</p>
              </div>
            </div>
            <div className="space-y-5">
              <div className="bg-navy-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Cómo subo mi comprobante de pago?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Dirígete a la sección "Subir Comprobante", selecciona el archivo de tu comprobante (JPG, PNG o PDF hasta 5MB) y sigue las instrucciones. 
                  Asegúrate de que la imagen sea clara y se puedan leer todos los datos importantes.
                </p>
              </div>
              <div className="bg-navy-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Cuánto tiempo tarda en validarse mi pago?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Los pagos se validan normalmente entre 24 a 48 horas hábiles. Recibirás una notificación por email y WhatsApp cuando tu pago sea procesado. 
                  En días festivos o fines de semana puede tardar un poco más.
                </p>
              </div>
              <div className="bg-navy-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Qué métodos de pago acepta CotoPay?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Aceptamos transferencias bancarias, pagos en efectivo en tiendas afiliadas (OXXO, 7-Eleven), y pagos con tarjeta de débito/crédito. 
                  También puedes realizar pagos anticipados para mayor comodidad.
                </p>
              </div>
              <div className="bg-navy-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Qué hacer si mi pago fue rechazado?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Si tu pago fue rechazado, verifica que el comprobante sea legible, corresponda al monto correcto y tenga la fecha apropiada. 
                  Puedes volver a subirlo o crear un ticket de soporte para obtener ayuda personalizada.
                </p>
              </div>
              <div className="bg-navy-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Puedo realizar pagos parciales?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  No, los pagos deben ser por el monto completo de la cuota mensual. Sin embargo, puedes realizar pagos anticipados 
                  que se aplicarán automáticamente a los meses siguientes.
                </p>
              </div>
            </div>
          </Card>

          {/* Cuenta y Perfil */}
          <Card className="p-6 border-l-4 border-gold">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gold-100 rounded-lg flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-gold-700" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-navy">Cuenta y Perfil</h2>
                <p className="text-sm text-gray-500">Gestión de tu cuenta y datos personales</p>
              </div>
            </div>
            <div className="space-y-5">
              <div className="bg-gold-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Cómo cambio mis datos de contacto?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Ve a tu Perfil, edita la información que necesites cambiar y guarda los cambios. Algunos cambios como email o teléfono 
                  pueden requerir validación del administrador por seguridad.
                </p>
              </div>
              <div className="bg-gold-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Cómo recupero mi contraseña?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  En la pantalla de login, haz clic en "¿Olvidaste tu contraseña?" y sigue las instrucciones. 
                  Recibirás un correo electrónico con el enlace para restablecer tu contraseña de forma segura.
                </p>
              </div>
              <div className="bg-gold-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Puedo tener múltiples propiedades en mi cuenta?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Actualmente cada cuenta está asociada a una propiedad específica. Si tienes múltiples propiedades, 
                  necesitarás crear cuentas separadas o contactar al administrador para gestionar casos especiales.
                </p>
              </div>
              <div className="bg-gold-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Cómo actualizo mi foto de perfil?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  En la sección de Perfil, haz clic en tu foto actual o el ícono de cámara. Puedes subir una nueva imagen (JPG/PNG, máximo 2MB). 
                  La foto ayuda al personal de seguridad a identificarte.
                </p>
              </div>
            </div>
          </Card>

          {/* Notificaciones y Comunicación */}
          <Card className="p-6 border-l-4 border-navy-400">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-navy-100 rounded-lg flex items-center justify-center">
                <BellIcon className="w-5 h-5 text-navy-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-navy">Notificaciones y Comunicación</h2>
                <p className="text-sm text-gray-500">Configuración de alertas y comunicación</p>
              </div>
            </div>
            <div className="space-y-5">
              <div className="bg-navy-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Cómo activo las notificaciones de WhatsApp?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  En tu Perfil, asegúrate de que tu número de WhatsApp esté registrado y marca la casilla de "Recibir notificaciones por WhatsApp". 
                  Recibirás un mensaje de confirmación en las próximas 24 horas.
                </p>
              </div>
              <div className="bg-navy-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Qué tipo de notificaciones recibo?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Recibes notificaciones sobre: validación de pagos, recordatorios de cuotas próximas a vencer, 
                  avisos importantes del condominio, y respuestas a tus tickets de soporte.
                </p>
              </div>
              <div className="bg-navy-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Puedo personalizar qué notificaciones recibir?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Sí, en la sección de Notificaciones de tu perfil puedes elegir recibir solo notificaciones críticas, 
                  todas las notificaciones, o configurar preferencias específicas por tipo de aviso.
                </p>
              </div>
            </div>
          </Card>

          {/* Problemas Técnicos */}
          <Card className="p-6 border-l-4 border-gray-400">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <SettingsIcon className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-navy">Problemas Técnicos</h2>
                <p className="text-sm text-gray-500">Soluciones a problemas comunes del sistema</p>
              </div>
            </div>
            <div className="space-y-5">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Qué formatos de archivo acepta el sistema?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Para comprobantes: JPG, PNG y PDF (máximo 5MB). Para fotos de perfil: JPG y PNG (máximo 2MB). 
                  Asegúrate de que las imágenes sean claras y los PDFs no estén protegidos con contraseña.
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Por qué no puedo subir mi archivo?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Verifica que: el archivo no exceda el tamaño máximo, sea un formato válido, tengas buena conexión a internet, 
                  y que tu navegador tenga JavaScript habilitado. Si el problema persiste, intenta desde otro dispositivo.
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">La página se ve mal en mi móvil, ¿qué hago?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  CotoPay está optimizado para móviles. Intenta: actualizar tu navegador, limpiar caché y cookies, 
                  o usar Chrome/Safari. Si usas un navegador muy antiguo, considera actualizarlo.
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-navy mb-2">¿Es seguro subir mis documentos al sistema?</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Sí, todos los documentos se almacenan de forma segura con cifrado. Solo el administrador y tú pueden acceder a tus comprobantes. 
                  No compartimos tu información con terceros y cumplimos con las leyes de protección de datos.
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tickets Tab */}
      {activeTab === 'tickets' && (
        <div className="space-y-6">
          <Card className="p-6">
            <div className="text-center py-8">
              <TicketIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Sistema de Tickets</h3>
              <p className="text-gray-500 mb-4">
                Crea y gestiona tickets de soporte para resolver tus dudas o problemas.
              </p>
              <Button variant="primary">
                Crear Nuevo Ticket
              </Button>
            </div>
          </Card>
          
          {/* Ejemplo de ticket */}
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <h3 className="font-semibold text-navy">Problema con comprobante de pago</h3>
                  <span className="px-2 py-1 text-xs rounded-full bg-yellow-50 text-yellow-600">MEDIA</span>
                </div>
                <p className="text-gray-600 mb-3">Mi comprobante de pago no aparece como validado después de 48 horas</p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>#ticket-001</span>
                  <span>Creado: Hoy</span>
                  <span>Categoría: Pago</span>
                  <span>Estado: Abierto</span>
                </div>
              </div>
              <Button variant="secondary" size="sm">
                Ver Detalle
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Contact Tab */}
      {activeTab === 'contact' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Información de contacto */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-navy mb-4">Información de Contacto</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <EnvelopeIcon className="w-5 h-5 text-navy" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-gray-600">soporte@cotopay.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <PhoneIcon className="w-5 h-5 text-navy" />
                  <div>
                    <p className="font-medium">Teléfono</p>
                    <p className="text-gray-600">+52 (55) 1234-5678</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <ChatIcon className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium">WhatsApp</p>
                    <p className="text-gray-600">+52 (55) 8765-4321</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Horarios */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-navy mb-4">Horarios de Atención</h2>
              <div className="space-y-3">
                <div>
                  <p className="font-medium">Lunes a Viernes</p>
                  <p className="text-gray-600">9:00 AM - 6:00 PM</p>
                </div>
                <div>
                  <p className="font-medium">Sábados</p>
                  <p className="text-gray-600">10:00 AM - 2:00 PM</p>
                </div>
                <div>
                  <p className="font-medium">Domingos</p>
                  <p className="text-gray-600">Cerrado</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserHelp
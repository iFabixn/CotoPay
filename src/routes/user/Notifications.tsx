import { useState, useEffect } from 'react'
import { notificationsService } from '../../services/notifications'
import { authService } from '../../services/auth'
import { Button, Card, Select, TextArea, Modal } from '../../components/UI/index'
import { BellIcon, EyeIcon, EnvelopeIcon, ChatIcon } from '../../components/UI/Icons'

interface NotificationLog {
  id: string
  userId: string
  type: string
  channel: 'email' | 'whatsapp'
  message: string
  sentAt: string
  status: 'sent' | 'failed'
}

export function UserNotifications() {
  const [user] = useState(authService.getCurrentUser())
  const [notifications, setNotifications] = useState<NotificationLog[]>([])
  const [filteredNotifications, setFilteredNotifications] = useState<NotificationLog[]>([])
  const [selectedChannel, setSelectedChannel] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [previewTemplate, setPreviewTemplate] = useState<string>('recordatorio')
  const [showPreview, setShowPreview] = useState(false)
  const [previewContent, setPreviewContent] = useState<{ email: string; whatsapp: string } | null>(null)
  const [selectedNotification, setSelectedNotification] = useState<NotificationLog | null>(null)
  const [showNotificationDetail, setShowNotificationDetail] = useState(false)

  useEffect(() => {
    if (user) {
      const logs = notificationsService.getRecentLogs(user.id, 50)
      setNotifications(logs)
      setFilteredNotifications(logs)
    }
  }, [user])

  useEffect(() => {
    let filtered = notifications

    if (selectedChannel !== 'all') {
      filtered = filtered.filter(n => n.channel === selectedChannel)
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(n => n.status === selectedStatus)
    }

    setFilteredNotifications(filtered)
  }, [notifications, selectedChannel, selectedStatus])

  const handlePreviewTemplate = () => {
    if (!user) return

    const sampleVariables = {
      nombre: user.nombre,
      mes: 'Diciembre 2024',
      monto: '1500',
      fechaLimite: '31/12/2024',
      propiedad: user.propiedades?.[0] || 'Coto 1 - Calle A - Casa 123',
      referencia: 'MANT-C1-CALLE-A-123-DIC24',
      fechaValidacion: new Date().toLocaleDateString('es-ES'),
      motivoRechazo: 'El comprobante no muestra claramente el monto transferido',
      montoAbono: '750',
      saldoPendiente: '750'
    }

    const preview = notificationsService.previewNotification(previewTemplate, sampleVariables)
    setPreviewContent(preview)
    setShowPreview(true)
  }

  const handleViewNotification = (notification: NotificationLog) => {
    setSelectedNotification(notification)
    setShowNotificationDetail(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getChannelIcon = (channel: string) => {
    return channel === 'email' ? <EnvelopeIcon className="w-4 h-4" /> : <ChatIcon className="w-4 h-4" />
  }

  const getStatusColor = (status: string) => {
    return status === 'sent' ? 'text-green-600' : 'text-red-600'
  }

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
        <BellIcon className="w-8 h-8 text-navy" />
        <div>
          <h1 className="text-2xl font-bold text-navy">Notificaciones</h1>
          <p className="text-gray-600">Historial de comunicaciones y vista previa de plantillas</p>
        </div>
      </div>

      {/* Preview de Plantillas */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-navy mb-4">Vista Previa de Plantillas</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Select
              value={previewTemplate}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPreviewTemplate(e.target.value)}
              className="flex-1"
            >
              <option value="recordatorio">Recordatorio de Pago</option>
              <option value="acreditado">Pago Acreditado</option>
              <option value="rechazado">Comprobante Rechazado</option>
              <option value="abono">Abono Procesado</option>
            </Select>
            <Button onClick={handlePreviewTemplate} variant="secondary">
              <EyeIcon className="w-4 h-4 mr-2" />
              Vista Previa
            </Button>
          </div>
          <p className="text-sm text-gray-600">
            Selecciona un tipo de notificación para ver cómo se vería el mensaje con tus datos.
          </p>
        </div>
      </Card>

      {/* Historial de Notificaciones */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <h2 className="text-lg font-semibold text-navy">Historial de Notificaciones</h2>
          <div className="flex gap-3">
            <Select
              value={selectedChannel}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedChannel(e.target.value)}
              className="min-w-32"
            >
              <option value="all">Todos los canales</option>
              <option value="email">Email</option>
              <option value="whatsapp">WhatsApp</option>
            </Select>
            <Select
              value={selectedStatus}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedStatus(e.target.value)}
              className="min-w-32"
            >
              <option value="all">Todos los estados</option>
              <option value="sent">Enviados</option>
              <option value="failed">Fallidos</option>
            </Select>
          </div>
        </div>

        {filteredNotifications.length === 0 ? (
          <div className="text-center py-8">
            <BellIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No hay notificaciones para mostrar</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {getChannelIcon(notification.channel)}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium capitalize">
                        {notification.type.replace('_', ' ')}
                      </span>
                      <span className={`text-sm font-medium ${getStatusColor(notification.status)}`}>
                        {notification.status === 'sent' ? '✓ Enviado' : '✗ Fallido'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      {formatDate(notification.sentAt)} • {notification.channel}
                    </p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleViewNotification(notification)}
                >
                  <EyeIcon className="w-4 h-4 mr-1" />
                  Ver
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal de Vista Previa */}
      <Modal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        title="Vista Previa de Plantilla"
        size="lg"
      >
        {previewContent && (
          <div className="space-y-6">
            {/* Email Preview */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <EnvelopeIcon className="w-5 h-5 text-navy" />
                <h3 className="font-semibold text-navy">Plantilla Email</h3>
              </div>
              <TextArea
                value={previewContent.email}
                readOnly
                rows={12}
                className="font-mono text-sm"
              />
            </div>

            {/* WhatsApp Preview */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <ChatIcon className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-navy">Plantilla WhatsApp</h3>
              </div>
              <TextArea
                value={previewContent.whatsapp}
                readOnly
                rows={6}
                className="font-mono text-sm"
              />
            </div>

            <div className="flex justify-end">
              <Button onClick={() => setShowPreview(false)}>
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal de Detalle de Notificación */}
      <Modal
        isOpen={showNotificationDetail}
        onClose={() => setShowNotificationDetail(false)}
        title="Detalle de Notificación"
        size="lg"
      >
        {selectedNotification && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                <p className="capitalize">{selectedNotification.type.replace('_', ' ')}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Canal</label>
                <div className="flex items-center gap-2">
                  {getChannelIcon(selectedNotification.channel)}
                  <span className="capitalize">{selectedNotification.channel}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <span className={`font-medium ${getStatusColor(selectedNotification.status)}`}>
                  {selectedNotification.status === 'sent' ? 'Enviado' : 'Fallido'}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                <p>{formatDate(selectedNotification.sentAt)}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mensaje</label>
              <TextArea
                value={selectedNotification.message}
                readOnly
                rows={8}
                className="font-mono text-sm"
              />
            </div>

            <div className="flex justify-end">
              <Button onClick={() => setShowNotificationDetail(false)}>
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default UserNotifications
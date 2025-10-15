import React, { useState, useEffect } from 'react'
import { ValidationTask, PaymentItem, User, Receipt } from '../../models/types'
import { Card, Button, Modal, Input } from '../../components/UI'
import { 
  ClockIcon, 
  CheckCircleIcon, 
  XMarkIcon, 
  EyeIcon, 
  ClipboardIcon,
  UserIcon,
  CreditCardIcon,
  HelpCircleIcon,
  HomeIcon
} from '../../components/UI/Icons'

interface ValidationTaskExtended extends ValidationTask {
  payment: PaymentItem
  user: User
  receipt: Receipt
}

const ValidationQueue: React.FC = () => {
  const [tasks, setTasks] = useState<ValidationTaskExtended[]>([])
  const [selectedTask, setSelectedTask] = useState<ValidationTaskExtended | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'partial' | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [partialAmount, setPartialAmount] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'resolved'>('pending')

  // Datos demo para presentación
  const demoTasks: ValidationTaskExtended[] = [
    {
      id: 'val-001',
      receiptId: 'rec-001',
      paymentId: 'pay-001',
      userId: 'user-001',
      submittedAt: '2025-10-11T14:30:00Z',
      estado: 'PENDIENTE',
      payment: {
        id: 'pay-001',
        propertyId: 'prop-001',
        mes: '2025-10',
        monto: 2500,
        fechaLimite: '2025-10-15T00:00:00Z',
        estado: 'EN_VALIDACION',
        notas: 'Pago mensual de mantenimiento'
      },
      user: {
        id: 'user-001',
        nombre: 'María González',
        email: 'maria.gonzalez@email.com',
        telefonoE164: '+52 55 1234 5678',
        whatsappOptIn: true,
        role: 'USER',
        propiedades: [{
          id: 'prop-001',
          coto: 'Coto A',
          calle: 'Robles',
          numero: '123',
          cuotaMensual: 2500,
          activa: true
        }],
        notifEmail: true,
        notifWhatsApp: true,
        activo: true,
        fechaRegistro: '2024-01-15T00:00:00Z',
        ultimoAcceso: '2025-10-11T14:30:00Z'
      },
      receipt: {
        id: 'rec-001',
        paymentId: 'pay-001',
        filename: 'comprobante_octubre_2025.pdf',
        uploadedAt: '2025-10-11T14:30:00Z',
        note: 'Transferencia bancaria del día 11/10/2025',
        url: 'data:application/pdf;base64,JVBERi0xLjQKJdPr6eEKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFszIDAgUl0KL0NvdW50IDEKPD4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL1BhZ2UKL1BhcmVudCAyIDAgUgovTWVkaWFCb3ggWzAgMCA2MTIgNzkyXQovUmVzb3VyY2VzIDw8Ci9Gb250IDw8Ci9GMSA0IDAgUgo+Pgo+PgovQ29udGVudHMgNSAwIFIKPj4KZW5kb2JqCjQgMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL1N1YnR5cGUgL1R5cGUxCi9CYXNlRm9udCAvSGVsdmV0aWNhCj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggNDQKPj4Kc3RyZWFtCkJUCi9GMSAxMiBUZgoyNCA3NTAgVGQKKENvbXByb2JhbnRlIGRlIFBhZ28pIFRqCkVUCmVuZHN0cmVhbQplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDA5IDAwMDAwIG4gCjAwMDAwMDAwNTggMDAwMDAgbiAKMDAwMDAwMDExNSAwMDAwMCBuIAowMDAwMDAwMjQ1IDAwMDAwIG4gCjAwMDAwMDAzMjUgMDAwMDAgbiAKdHJhaWxlcgo8PAovU2l6ZSA2Ci9Sb290IDEgMCBSCj4+CnN0YXJ0eHJlZgo0MTcKJSVFT0Y='
      }
    },
    {
      id: 'val-002',
      receiptId: 'rec-002',
      paymentId: 'pay-002',
      userId: 'user-002',
      submittedAt: '2025-10-10T16:45:00Z',
      estado: 'PENDIENTE',
      payment: {
        id: 'pay-002',
        propertyId: 'prop-002',
        mes: '2025-10',
        monto: 3200,
        fechaLimite: '2025-10-15T00:00:00Z',
        estado: 'EN_VALIDACION'
      },
      user: {
        id: 'user-002',
        nombre: 'Carlos Rodríguez',
        email: 'carlos.rodriguez@email.com',
        telefonoE164: '+52 55 9876 5432',
        whatsappOptIn: false,
        role: 'USER',
        propiedades: [{
          id: 'prop-002',
          coto: 'Coto B',
          calle: 'Cedros',
          numero: '45',
          cuotaMensual: 3200,
          activa: true
        }],
        notifEmail: true,
        notifWhatsApp: false,
        activo: true,
        fechaRegistro: '2024-03-20T00:00:00Z',
        ultimoAcceso: '2025-10-10T16:45:00Z'
      },
      receipt: {
        id: 'rec-002',
        paymentId: 'pay-002',
        filename: 'pago_mantenimiento_oct.jpg',
        uploadedAt: '2025-10-10T16:45:00Z',
        note: 'Depósito en ventanilla',
        url: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k='
      }
    },
    {
      id: 'val-003',
      receiptId: 'rec-003',
      paymentId: 'pay-003',
      userId: 'user-003',
      submittedAt: '2025-10-09T09:20:00Z',
      estado: 'RESUELTO',
      decision: 'APROBADO',
      decididoPor: 'admin-001',
      decididoEn: '2025-10-09T10:15:00Z',
      payment: {
        id: 'pay-003',
        propertyId: 'prop-003',
        mes: '2025-10',
        monto: 2800,
        fechaLimite: '2025-10-15T00:00:00Z',
        estado: 'PAGADO'
      },
      user: {
        id: 'user-003',
        nombre: 'Ana Martínez',
        email: 'ana.martinez@email.com',
        telefonoE164: '+52 55 5555 1234',
        whatsappOptIn: true,
        role: 'USER',
        propiedades: [{
          id: 'prop-003',
          coto: 'Coto C',
          calle: 'Pinos',
          numero: '78',
          cuotaMensual: 2800,
          activa: true
        }],
        notifEmail: true,
        notifWhatsApp: true,
        activo: true,
        fechaRegistro: '2024-02-10T00:00:00Z',
        ultimoAcceso: '2025-10-09T09:20:00Z'
      },
      receipt: {
        id: 'rec-003',
        paymentId: 'pay-003',
        filename: 'transferencia_spei.pdf',
        uploadedAt: '2025-10-09T09:20:00Z',
        note: 'SPEI desde cuenta BBVA',
        url: 'data:application/pdf;base64,JVBERi0xLjQKJdPr6eEKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFszIDAgUl0KL0NvdW50IDEKPD4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL1BhZ2UKL1BhcmVudCAyIDAgUgovTWVkaWFCb3ggWzAgMCA2MTIgNzkyXQovUmVzb3VyY2VzIDw8Ci9Gb250IDw8Ci9GMSA0IDAgUgo+Pgo+PgovQ29udGVudHMgNSAwIFIKPj4KZW5kb2JqCjQgMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL1N1YnR5cGUgL1R5cGUxCi9CYXNlRm9udCAvSGVsdmV0aWNhCj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggNDQKPj4Kc3RyZWFtCkJUCi9GMSAxMiBUZgoyNCA3NTAgVGQKKFNQRUkgUGFnbyBNYW50ZW5pbWllbnRvKSBUagpFVAplbmRzdHJlYW0KZW5kb2JqCnhyZWYKMCA2CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDAwOSAwMDAwMCBuIAowMDAwMDAwMDU4IDAwMDAwIG4gCjAwMDAwMDAxMTUgMDAwMDAgbiAKMDAwMDAwMDI0NSAwMDAwMCBuIAowMDAwMDAwMzI1IDAwMDAwIG4gCnRyYWlsZXIKPDwKL1NpemUgNgovUm9vdCAxIDAgUgo+PgpzdGFydHhyZWYKNDE3CiUlRU9G'
      }
    }
  ]

  useEffect(() => {
    setTasks(demoTasks)
  }, [])

  const filteredTasks = tasks.filter(task => {
    if (filterStatus === 'all') return true
    if (filterStatus === 'pending') return task.estado === 'PENDIENTE'
    if (filterStatus === 'resolved') return task.estado === 'RESUELTO'
    return true
  })

  const handleViewTask = (task: ValidationTaskExtended) => {
    setSelectedTask(task)
    setShowModal(true)
    setActionType(null)
  }

  const handleViewReceipt = (task: ValidationTaskExtended) => {
    setSelectedTask(task)
    setShowReceiptModal(true)
  }

  const isImageFile = (filename: string) => {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']
    return imageExtensions.some(ext => filename.toLowerCase().endsWith(ext))
  }

  const isPdfFile = (filename: string) => {
    return filename.toLowerCase().endsWith('.pdf')
  }

  const handleAction = (type: 'approve' | 'reject' | 'partial') => {
    setActionType(type)
    setRejectReason('')
    setPartialAmount('')
  }

  const executeAction = () => {
    if (!selectedTask || !actionType) return

    const updatedTasks = tasks.map(task => {
      if (task.id === selectedTask.id) {
        return {
          ...task,
          estado: 'RESUELTO' as const,
          decision: actionType === 'approve' ? 'APROBADO' as const : 
                   actionType === 'reject' ? 'RECHAZADO' as const : 'ABONO' as const,
          motivoRechazo: actionType === 'reject' ? rejectReason : undefined,
          montoAbono: actionType === 'partial' ? parseFloat(partialAmount) : undefined,
          decididoPor: 'admin-current',
          decididoEn: new Date().toISOString()
        }
      }
      return task
    })

    setTasks(updatedTasks)
    setShowModal(false)
    setActionType(null)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount)
  }

  const getStatusBadge = (task: ValidationTaskExtended) => {
    if (task.estado === 'PENDIENTE') {
      return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">Pendiente</span>
    }
    if (task.decision === 'APROBADO') {
      return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Aprobado</span>
    }
    if (task.decision === 'RECHAZADO') {
      return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Rechazado</span>
    }
    if (task.decision === 'ABONO') {
      return <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Abono Parcial</span>
    }
    return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">Resuelto</span>
  }

  return (
    <div className="space-y-3 sm:space-y-4 md:space-y-6 w-full min-w-0 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <CheckCircleIcon className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-navy flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-navy truncate">Cola de Validación</h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 truncate">Revisa y valida pagos pendientes</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Card className="p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <ClockIcon className="w-8 h-8 text-yellow-500" />
            <div>
              <p className="text-2xl font-bold text-yellow-600">
                {tasks.filter(t => t.estado === 'PENDIENTE').length}
              </p>
              <p className="text-sm text-gray-600">Pendientes</p>
            </div>
          </div>
        </Card>
        <Card className="p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <CheckCircleIcon className="w-8 h-8 text-green-500" />
            <div>
              <p className="text-2xl font-bold text-green-600">
                {tasks.filter(t => t.decision === 'APROBADO').length}
              </p>
              <p className="text-sm text-gray-600">Aprobados</p>
            </div>
          </div>
        </Card>
        <Card className="p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <XMarkIcon className="w-8 h-8 text-red-500" />
            <div>
              <p className="text-2xl font-bold text-red-600">
                {tasks.filter(t => t.decision === 'RECHAZADO').length}
              </p>
              <p className="text-sm text-gray-600">Rechazados</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filter Section */}
      <div className="flex justify-end">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Filtrar por estado:</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-navy bg-white"
          >
            <option value="all">Todos</option>
            <option value="pending">Pendientes</option>
            <option value="resolved">Resueltos</option>
          </select>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-2 sm:space-y-3">
        {filteredTasks.length === 0 ? (
          <Card className="p-8">
            <div className="text-center">
              <CheckCircleIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No hay tareas de validación</p>
            </div>
          </Card>
        ) : (
          filteredTasks.map((task) => (
            <Card key={task.id} className="p-3 sm:p-4 hover:shadow-md transition-shadow">
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                    <UserIcon className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-medium text-navy truncate text-sm sm:text-base">{task.user.nombre}</h3>
                      <p className="text-xs text-gray-500">{task.user.email}</p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-1 sm:gap-2 flex-shrink-0">
                    {getStatusBadge(task)}
                  </div>
                </div>

                {/* Property & Payment Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <HomeIcon className="w-4 h-4 text-gray-400" />
                    <span className="truncate">
                      {task.user.propiedades[0]?.coto} - {task.user.propiedades[0]?.calle} {task.user.propiedades[0]?.numero}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CreditCardIcon className="w-4 h-4 text-gray-400" />
                    <span>{formatCurrency(task.payment.monto)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ClockIcon className="w-4 h-4 text-gray-400" />
                    <span>Mes: {task.payment.mes}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ClipboardIcon className="w-4 h-4 text-gray-400" />
                    <span className="truncate">{task.receipt.filename}</span>
                  </div>
                </div>

                {/* Submission Info */}
                <div className="text-xs text-gray-500 border-t pt-2">
                  Enviado: {formatDate(task.submittedAt)}
                  {task.decididoEn && (
                    <span className="ml-4">Resuelto: {formatDate(task.decididoEn)}</span>
                  )}
                </div>

                {/* Actions */}
                {task.estado === 'PENDIENTE' && (
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t">
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                      <Button
                        size="sm"
                        onClick={() => handleViewTask(task)}
                        className="flex items-center justify-center text-xs sm:text-sm"
                      >
                        <EyeIcon className="w-4 h-4 mr-1" />
                        Revisar
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleViewReceipt(task)}
                        className="flex items-center justify-center text-xs sm:text-sm"
                        title="Ver comprobante de pago"
                      >
                        <ClipboardIcon className="w-4 h-4 mr-1" />
                        Ver Comprobante
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Validation Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Validar Pago"
        size="lg"
      >
        {selectedTask && (
          <div className="space-y-4">
            {/* Task Details */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-navy mb-2">Detalles del Pago</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <label className="text-gray-600">Usuario:</label>
                  <p className="font-medium">{selectedTask.user.nombre}</p>
                </div>
                <div>
                  <label className="text-gray-600">Propiedad:</label>
                  <p className="font-medium">
                    {selectedTask.user.propiedades[0]?.coto} - {selectedTask.user.propiedades[0]?.calle} {selectedTask.user.propiedades[0]?.numero}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600">Monto:</label>
                  <p className="font-medium">{formatCurrency(selectedTask.payment.monto)}</p>
                </div>
                <div>
                  <label className="text-gray-600">Mes:</label>
                  <p className="font-medium">{selectedTask.payment.mes}</p>
                </div>
                <div className="col-span-1 sm:col-span-2">
                  <label className="text-gray-600">Comprobante:</label>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{selectedTask.receipt.filename}</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setShowModal(false)
                        setTimeout(() => handleViewReceipt(selectedTask), 100)
                      }}
                      className="text-xs"
                    >
                      Ver
                    </Button>
                  </div>
                  {selectedTask.receipt.note && (
                    <p className="text-gray-500 text-xs mt-1">{selectedTask.receipt.note}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {!actionType && (
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={() => handleAction('approve')}
                  className="bg-green-600 hover:bg-green-700 text-white flex items-center justify-center"
                >
                  <CheckCircleIcon className="w-4 h-4 mr-2" />
                  Aprobar
                </Button>
                <Button
                  onClick={() => handleAction('partial')}
                  variant="secondary"
                  className="text-blue-600 hover:text-blue-700 flex items-center justify-center"
                >
                  <CreditCardIcon className="w-4 h-4 mr-2" />
                  Abono Parcial
                </Button>
                <Button
                  onClick={() => handleAction('reject')}
                  variant="secondary"
                  className="text-red-600 hover:text-red-700 flex items-center justify-center"
                >
                  <XMarkIcon className="w-4 h-4 mr-2" />
                  Rechazar
                </Button>
              </div>
            )}

            {/* Action Forms */}
            {actionType === 'reject' && (
              <div className="space-y-3 border-t pt-4">
                <h5 className="font-medium text-red-600 flex items-center">
                  <HelpCircleIcon className="w-5 h-5 mr-2" />
                  Motivo del Rechazo
                </h5>
                <Input
                  label="Explica por qué se rechaza el pago"
                  value={rejectReason}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRejectReason(e.target.value)}
                  placeholder="Ej: Comprobante ilegible, monto incorrecto, etc."
                />
                <div className="flex gap-3">
                  <Button onClick={executeAction} disabled={!rejectReason.trim()}>
                    Confirmar Rechazo
                  </Button>
                  <Button variant="secondary" onClick={() => setActionType(null)}>
                    Cancelar
                  </Button>
                </div>
              </div>
            )}

            {actionType === 'partial' && (
              <div className="space-y-3 border-t pt-4">
                <h5 className="font-medium text-blue-600 flex items-center">
                  <CreditCardIcon className="w-5 h-5 mr-2" />
                  Registrar Abono Parcial
                </h5>
                <Input
                  label="Monto del abono recibido"
                  type="number"
                  value={partialAmount}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPartialAmount(e.target.value)}
                  placeholder="0.00"
                />
                <div className="flex gap-3">
                  <Button onClick={executeAction} disabled={!partialAmount || parseFloat(partialAmount) <= 0}>
                    Registrar Abono
                  </Button>
                  <Button variant="secondary" onClick={() => setActionType(null)}>
                    Cancelar
                  </Button>
                </div>
              </div>
            )}

            {actionType === 'approve' && (
              <div className="space-y-3 border-t pt-4">
                <h5 className="font-medium text-green-600 flex items-center">
                  <CheckCircleIcon className="w-5 h-5 mr-2" />
                  Confirmar Aprobación
                </h5>
                <p className="text-sm text-gray-600">
                  ¿Estás seguro de que quieres aprobar este pago por {formatCurrency(selectedTask.payment.monto)}?
                </p>
                <div className="flex gap-3">
                  <Button onClick={executeAction}>
                    Confirmar Aprobación
                  </Button>
                  <Button variant="secondary" onClick={() => setActionType(null)}>
                    Cancelar
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Receipt Preview Modal */}
      <Modal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        title="Comprobante de Pago"
        size="xl"
      >
        {selectedTask && (
          <div className="space-y-4">
            {/* Receipt Info */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <label className="text-gray-600">Usuario:</label>
                  <p className="font-medium">{selectedTask.user.nombre}</p>
                </div>
                <div>
                  <label className="text-gray-600">Archivo:</label>
                  <p className="font-medium">{selectedTask.receipt.filename}</p>
                </div>
                <div>
                  <label className="text-gray-600">Monto:</label>
                  <p className="font-medium">{formatCurrency(selectedTask.payment.monto)}</p>
                </div>
                <div>
                  <label className="text-gray-600">Fecha de subida:</label>
                  <p className="font-medium">{formatDate(selectedTask.receipt.uploadedAt)}</p>
                </div>
                {selectedTask.receipt.note && (
                  <div className="col-span-1 sm:col-span-2">
                    <label className="text-gray-600">Nota:</label>
                    <p className="font-medium">{selectedTask.receipt.note}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Receipt Preview */}
            <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-navy mb-4 text-center">Vista previa del comprobante</h4>
              
              {selectedTask.receipt.url ? (
                <div className="flex justify-center">
                  {isImageFile(selectedTask.receipt.filename) ? (
                    <img 
                      src={selectedTask.receipt.url} 
                      alt="Comprobante de pago"
                      className="max-w-full max-h-96 object-contain border rounded"
                    />
                  ) : isPdfFile(selectedTask.receipt.filename) ? (
                    <div className="w-full">
                      <iframe
                        src={selectedTask.receipt.url}
                        className="w-full h-96 border rounded"
                        title="Comprobante PDF"
                      />
                      <div className="mt-2 text-center">
                        <a 
                          href={selectedTask.receipt.url}
                          download={selectedTask.receipt.filename}
                          className="text-blue-600 hover:text-blue-700 underline text-sm"
                        >
                          Descargar PDF
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ClipboardIcon className="w-16 h-16 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500">Tipo de archivo no soportado para vista previa</p>
                      <p className="text-sm text-gray-400 mt-2">{selectedTask.receipt.filename}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <ClipboardIcon className="w-16 h-16 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500">No hay archivo disponible</p>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
              <Button
                onClick={() => {
                  setShowReceiptModal(false)
                  setTimeout(() => handleViewTask(selectedTask), 100)
                }}
                className="flex items-center justify-center"
              >
                <EyeIcon className="w-4 h-4 mr-2" />
                Ir a Validación
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowReceiptModal(false)}
                className="flex items-center justify-center"
              >
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default ValidationQueue
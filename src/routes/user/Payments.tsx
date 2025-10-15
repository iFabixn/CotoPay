import React, { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useLocation } from 'react-router-dom'
import { Button, Card, Modal, TextArea } from '../../components/UI/index'
import { 
  CreditCardIcon, 
  CheckCircleIcon, 
  ClockIcon, 
  UploadIcon,
  EyeIcon,
  CloseIcon
} from '../../components/UI/Icons'

interface PaymentPeriod {
  id: string
  mes: string
  año: number
  monto: number
  fechaVencimiento: string
  estado: 'pagado' | 'pendiente' | 'vencido'
  comprobante?: {
    archivo: string
    fechaSubida: string
    notas?: string
  }
}

const UserPayments: React.FC = () => {
  const { user } = useAuth()
  const [selectedPeriod, setSelectedPeriod] = useState<PaymentPeriod | null>(null)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showInstructions, setShowInstructions] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadNotes, setUploadNotes] = useState('')
  const [showConfirmation, setShowConfirmation] = useState(false)

  // Obtener el año actual dinámicamente
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1 // JavaScript months are 0-indexed

  // Función para generar datos de ejemplo para cualquier año
  const generateYearData = (year: number): PaymentPeriod[] => {
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ]

    return months.map((mes, index) => {
      const monthNumber = index + 1
      const monthPadded = monthNumber.toString().padStart(2, '0')
      const isCurrentYear = year === currentYear
      const isPastMonth = isCurrentYear && monthNumber < currentMonth
      const isCurrentMonth = isCurrentYear && monthNumber === currentMonth
      
      // Lógica para determinar el estado basado en el año y mes
      let estado: 'pagado' | 'pendiente' | 'vencido' = 'pendiente'
      let comprobante = undefined

      if (year < currentYear || (isCurrentYear && isPastMonth)) {
        // Meses pasados deberían estar pagados en su mayoría
        estado = 'pagado'
        comprobante = {
          archivo: `comprobante-${mes.toLowerCase()}-${year}.pdf`,
          fechaSubida: `${year}-${monthPadded}-${Math.min(monthNumber === 12 ? 28 : 12, 28)}`,
          notas: monthNumber % 3 === 0 ? 'Pago realizado por transferencia bancaria' : undefined
        }
      } else if (isCurrentMonth) {
        // El mes actual podría estar pendiente o vencido dependiendo de la fecha
        const dayOfMonth = new Date().getDate()
        if (dayOfMonth > 15) {
          estado = 'vencido'
        }
      }

      return {
        id: `${year}-${monthPadded}`,
        mes,
        año: year,
        monto: 3500,
        fechaVencimiento: `${year}-${monthPadded}-15`,
        estado,
        comprobante
      }
    })
  }

  // Generar datos para el año actual
  const [paymentPeriods, setPaymentPeriods] = useState<PaymentPeriod[]>(() => 
    generateYearData(currentYear)
  )

  const location = useLocation()

  // Detectar parámetro uploadFor en la URL y abrir modal automáticamente
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search)
    const uploadForId = searchParams.get('uploadFor')
    
    if (uploadForId) {
      // Buscar el pago correspondiente al ID
      const targetPayment = paymentPeriods.find(payment => payment.id === uploadForId)
      
      if (targetPayment) {
        // Solo abrir si el pago está pendiente o vencido (puede subir comprobante)
        if (targetPayment.estado === 'pendiente' || targetPayment.estado === 'vencido') {
          setSelectedPeriod(targetPayment)
          setShowInstructions(true)  // Abrir instrucciones en lugar del modal de subida
        }
      }
    }
  }, [location.search, paymentPeriods])

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'pagado': return 'text-green-600 bg-green-50 border-green-200'
      case 'vencido': return 'text-red-600 bg-red-50 border-red-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case 'pagado': return <CheckCircleIcon className="w-4 h-4 text-green-600" />
      case 'vencido': return <CloseIcon size={16} className="text-red-600" />
      default: return <ClockIcon className="w-4 h-4 text-gray-600" />
    }
  }

  const handlePeriodClick = (period: PaymentPeriod) => {
    setSelectedPeriod(period)
    if (period.estado === 'pendiente' || period.estado === 'vencido') {
      setShowInstructions(true)
    } else {
      setShowPreview(true)
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validar tipo de archivo
      const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf']
      if (!allowedTypes.includes(file.type)) {
        alert('Solo se permiten archivos JPG, PNG o PDF')
        return
      }
      
      // Validar tamaño (5MB máximo)
      if (file.size > 5 * 1024 * 1024) {
        alert('El archivo no puede ser mayor a 5MB')
        return
      }
      
      setUploadFile(file)
    }
  }

  const handleSubmitReceipt = () => {
    if (!uploadFile || !selectedPeriod) return
    
    setShowConfirmation(true)
  }

  const confirmUpload = () => {
    if (!uploadFile || !selectedPeriod) return

    // Simular subida de archivo
    const updatedPeriods = paymentPeriods.map(period => 
      period.id === selectedPeriod.id 
        ? {
            ...period,
            estado: 'pagado' as const,
            comprobante: {
              archivo: uploadFile.name,
              fechaSubida: new Date().toISOString(),
              notas: uploadNotes
            }
          }
        : period
    )
    
    setPaymentPeriods(updatedPeriods)
    
    // Limpiar formulario
    setUploadFile(null)
    setUploadNotes('')
    setShowUploadModal(false)
    setShowConfirmation(false)
    setShowInstructions(false)
    setSelectedPeriod(null)
    
    alert('¡Comprobante subido exitosamente! Será validado en las próximas 24-48 horas.')
  }

  const getStats = () => {
    const pagados = paymentPeriods.filter(p => p.estado === 'pagado').length
    const pendientes = paymentPeriods.filter(p => p.estado === 'pendiente').length
    const vencidos = paymentPeriods.filter(p => p.estado === 'vencido').length
    
    return { pagados, pendientes, vencidos, total: paymentPeriods.length }
  }

  const stats = getStats()

  if (!user) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-navy mb-2">Gestión de Pagos {currentYear}</h1>
        <p className="text-sm sm:text-base text-gray-600">
          Administra tus cuotas de mantenimiento, sube comprobantes y consulta tu historial
        </p>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="p-4 border-l-4 border-navy">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-navy-100 rounded-lg flex items-center justify-center">
              <CreditCardIcon className="w-5 h-5 text-navy" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Total Períodos</p>
              <p className="text-xl font-bold text-navy">{stats.total}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 border-l-4 border-green-500">
          <div className="flex items-center gap-3">
            <CheckCircleIcon className="w-5 h-5 text-green-600" />
            <div>
              <p className="text-xs text-gray-600">Pagados</p>
              <p className="text-xl font-bold text-green-600">{stats.pagados}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 border-l-4 border-gray-400">
          <div className="flex items-center gap-3">
            <ClockIcon className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-xs text-gray-600">Pendientes</p>
              <p className="text-xl font-bold text-gray-600">{stats.pendientes}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 border-l-4 border-red-500">
          <div className="flex items-center gap-3">
            <CloseIcon size={20} className="text-red-600" />
            <div>
              <p className="text-xs text-gray-600">Vencidos</p>
              <p className="text-xl font-bold text-red-600">{stats.vencidos}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Calendario de Pagos Anual */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-navy mb-6">Calendario de Pagos {currentYear}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {paymentPeriods.map((period) => (
            <div
              key={period.id}
              onClick={() => handlePeriodClick(period)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${getStatusColor(period.estado)}`}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-navy">{period.mes}</h3>
                {getStatusIcon(period.estado)}
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  Monto: <span className="font-medium">${period.monto.toLocaleString()} MXN</span>
                </p>
                <p className="text-sm text-gray-600">
                  Vence: <span className="font-medium">{new Date(period.fechaVencimiento).toLocaleDateString('es-MX')}</span>
                </p>
                <div className={`text-xs px-2 py-1 rounded-full border ${getStatusColor(period.estado)}`}>
                  {period.estado.charAt(0).toUpperCase() + period.estado.slice(1)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Modal de Instrucciones de Pago */}
      <Modal
        isOpen={showInstructions}
        onClose={() => {
          setShowInstructions(false)
          setSelectedPeriod(null)
        }}
        title={`Pago de ${selectedPeriod?.mes} ${selectedPeriod?.año}`}
        size="lg"
      >
        {selectedPeriod && (
          <div className="space-y-6">
            {/* Información del pago */}
            <div className="bg-navy-50 p-4 rounded-lg">
              <h3 className="font-semibold text-navy mb-2">Información del Pago</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Período:</span>
                  <p className="font-medium">{selectedPeriod.mes} {selectedPeriod.año}</p>
                </div>
                <div>
                  <span className="text-gray-600">Monto:</span>
                  <p className="font-medium text-lg">${selectedPeriod.monto.toLocaleString()} MXN</p>
                </div>
                <div>
                  <span className="text-gray-600">Fecha de vencimiento:</span>
                  <p className="font-medium">{new Date(selectedPeriod.fechaVencimiento).toLocaleDateString('es-MX')}</p>
                </div>
                <div>
                  <span className="text-gray-600">Estado:</span>
                  <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(selectedPeriod.estado)}`}>
                    {selectedPeriod.estado.charAt(0).toUpperCase() + selectedPeriod.estado.slice(1)}
                  </span>
                </div>
              </div>
            </div>

            {/* Instrucciones de transferencia */}
            <div className="bg-gold-50 p-4 rounded-lg">
              <h3 className="font-semibold text-navy mb-3">Instrucciones de Transferencia</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Banco:</span>
                  <span className="font-medium">BBVA Bancomer</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Cuenta:</span>
                  <span className="font-medium">0123456789</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">CLABE:</span>
                  <span className="font-medium">012180001234567890</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Titular:</span>
                  <span className="font-medium">Condominio Torres del Valle</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Concepto:</span>
                  <span className="font-medium">Cuota {selectedPeriod.mes} - Depto {user?.propiedades?.[0]?.numero || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Botón para subir comprobante */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={() => setShowUploadModal(true)}
                className="flex-1 flex items-center justify-center gap-2"
              >
                <UploadIcon className="w-4 h-4" />
                Subir Comprobante
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setShowInstructions(false)
                  setSelectedPeriod(null)
                }}
                className="flex-1"
              >
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal de Subir Comprobante */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => {
          setShowUploadModal(false)
          setUploadFile(null)
          setUploadNotes('')
        }}
        title="Subir Comprobante de Pago"
        size="lg"
      >
        <div className="space-y-6">
          {/* Información del período */}
          {selectedPeriod && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-navy mb-2">
                Período: {selectedPeriod.mes} {selectedPeriod.año}
              </h4>
              <p className="text-sm text-gray-600">
                Monto: ${selectedPeriod.monto.toLocaleString()} MXN
              </p>
            </div>
          )}

          {/* Upload de archivo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comprobante de Pago *
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileUpload}
                className="hidden"
                id="receipt-upload"
              />
              <label htmlFor="receipt-upload" className="cursor-pointer">
                <UploadIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-sm text-gray-600">
                  {uploadFile ? uploadFile.name : 'Haz clic para seleccionar un archivo'}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Formatos permitidos: JPG, PNG, PDF (máximo 5MB)
                </p>
              </label>
            </div>
          </div>

          {/* Notas opcionales */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notas (Opcional)
            </label>
            <TextArea
              value={uploadNotes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setUploadNotes(e.target.value)}
              placeholder="Agrega cualquier comentario adicional sobre el pago..."
              rows={3}
            />
          </div>

          {/* Botones */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleSubmitReceipt}
              disabled={!uploadFile}
              className="flex-1"
            >
              Enviar Comprobante
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setShowUploadModal(false)
                setUploadFile(null)
                setUploadNotes('')
              }}
              className="flex-1"
            >
              Cancelar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de Confirmación */}
      <Modal
        isOpen={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        title="Confirmar Envío"
        size="md"
      >
        <div className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-800">
              ¿Estás seguro de que deseas enviar este comprobante? Una vez enviado, no podrás eliminarlo.
            </p>
          </div>
          
          {uploadFile && (
            <div className="text-sm text-gray-600">
              <p><strong>Archivo:</strong> {uploadFile.name}</p>
              <p><strong>Tamaño:</strong> {(uploadFile.size / 1024 / 1024).toFixed(2)} MB</p>
              {uploadNotes && <p><strong>Notas:</strong> {uploadNotes}</p>}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={confirmUpload} className="flex-1">
              Sí, Enviar
            </Button>
            <Button
              variant="secondary"
              onClick={() => setShowConfirmation(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de Vista Previa */}
      <Modal
        isOpen={showPreview}
        onClose={() => {
          setShowPreview(false)
          setSelectedPeriod(null)
        }}
        title="Comprobante de Pago"
        size="lg"
      >
        {selectedPeriod && selectedPeriod.comprobante && (
          <div className="space-y-6">
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-2">
                Pago de {selectedPeriod.mes} {selectedPeriod.año}
              </h3>
              <p className="text-sm text-green-700">
                Comprobante validado y pago confirmado
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Archivo:</span>
                <p className="font-medium">{selectedPeriod.comprobante.archivo}</p>
              </div>
              <div>
                <span className="text-gray-600">Fecha de subida:</span>
                <p className="font-medium">
                  {new Date(selectedPeriod.comprobante.fechaSubida).toLocaleDateString('es-MX')}
                </p>
              </div>
            </div>

            {selectedPeriod.comprobante.notas && (
              <div>
                <span className="text-gray-600 text-sm">Notas:</span>
                <p className="text-sm bg-gray-50 p-3 rounded-lg mt-1">
                  {selectedPeriod.comprobante.notas}
                </p>
              </div>
            )}

            <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
              <EyeIcon className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-blue-800">
                Previsualizador de comprobante (simulado)
              </span>
            </div>

            <div className="flex justify-end">
              <Button
                onClick={() => {
                  setShowPreview(false)
                  setSelectedPeriod(null)
                }}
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

export default UserPayments
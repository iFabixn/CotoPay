import React, { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Button, Card, Modal, Input } from '../../components/UI/index'
import { 
  ClipboardIcon, 
  CheckCircleIcon, 
  EyeIcon,
  DownloadIcon,
  FilterIcon,
  CreditCardIcon,
  ClockIcon,
  StarIcon
} from '../../components/UI/Icons'

interface HistoricalPayment {
  id: string
  mes: string
  año: number
  monto: number
  fechaPago: string
  fechaAprobacion: string
  comprobante: {
    archivo: string
    fechaSubida: string
    notas?: string
    numeroReferencia: string
  }
  metodoPago: 'transferencia' | 'deposito' | 'cheque'
  numeroRecibo: string
}

const UserHistory: React.FC = () => {
  const { user } = useAuth()
  const [selectedPayment, setSelectedPayment] = useState<HistoricalPayment | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [yearFilter, setYearFilter] = useState<string>('all')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  // Generar historial de pagos aprobados desde diferentes años
  const generateHistoricalPayments = (): HistoricalPayment[] => {
    const payments: HistoricalPayment[] = []
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ]
    
    const currentYear = new Date().getFullYear()
    const startYear = 2022 // Año de alta del usuario

    for (let year = startYear; year <= currentYear; year++) {
      const maxMonth = year === currentYear ? new Date().getMonth() : 11 // Solo hasta el mes actual en el año actual
      
      for (let monthIndex = 0; monthIndex <= maxMonth; monthIndex++) {
        // Solo incluir meses que ya están pagados (no todos los meses para simular realismo)
        if (Math.random() > 0.15) { // 85% de los meses están pagados
          const monthPadded = (monthIndex + 1).toString().padStart(2, '0')
          const dayPaid = Math.floor(Math.random() * 15) + 1 // Pagado entre el 1 y 15 del mes
          const dayApproved = dayPaid + Math.floor(Math.random() * 3) + 1 // Aprobado 1-3 días después
          
          payments.push({
            id: `${year}-${monthPadded}`,
            mes: months[monthIndex],
            año: year,
            monto: year < 2024 ? 3200 : year === 2024 ? 3350 : 3500, // Incrementos anuales
            fechaPago: `${year}-${monthPadded}-${dayPaid.toString().padStart(2, '0')}`,
            fechaAprobacion: `${year}-${monthPadded}-${dayApproved.toString().padStart(2, '0')}`,
            comprobante: {
              archivo: `comprobante-${months[monthIndex].toLowerCase()}-${year}.pdf`,
              fechaSubida: `${year}-${monthPadded}-${dayPaid.toString().padStart(2, '0')}`,
              notas: monthIndex % 4 === 0 ? 'Pago realizado por transferencia bancaria SPEI' : 
                     monthIndex % 3 === 0 ? 'Depósito en ventanilla' : undefined,
              numeroReferencia: `REF${year}${monthPadded}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`
            },
            metodoPago: monthIndex % 3 === 0 ? 'deposito' : monthIndex % 5 === 0 ? 'cheque' : 'transferencia',
            numeroRecibo: `REC-${year}-${monthPadded}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`
          })
        }
      }
    }

    return payments
  }

  const [historicalPayments] = useState<HistoricalPayment[]>(() => generateHistoricalPayments())
  const [filteredPayments, setFilteredPayments] = useState<HistoricalPayment[]>(historicalPayments)

  useEffect(() => {
    let filtered = historicalPayments

    // Filtro por término de búsqueda
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(payment => 
        payment.mes.toLowerCase().includes(searchLower) ||
        payment.año.toString().includes(searchLower) ||
        payment.numeroRecibo.toLowerCase().includes(searchLower) ||
        payment.comprobante.numeroReferencia.toLowerCase().includes(searchLower)
      )
    }

    // Filtro por año
    if (yearFilter !== 'all') {
      filtered = filtered.filter(payment => payment.año.toString() === yearFilter)
    }

    // Ordenar por fecha
    filtered.sort((a, b) => {
      const dateA = new Date(a.fechaAprobacion).getTime()
      const dateB = new Date(b.fechaAprobacion).getTime()
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB
    })

    setFilteredPayments(filtered)
  }, [searchTerm, yearFilter, sortOrder, historicalPayments])

  const handlePaymentClick = (payment: HistoricalPayment) => {
    setSelectedPayment(payment)
    setShowPreview(true)
  }

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'transferencia': 
        return <CreditCardIcon size={16} className="inline text-blue-600" />
      case 'deposito': 
        return <ClipboardIcon size={16} className="inline text-green-600" />
      case 'cheque': 
        return <CheckCircleIcon size={16} className="inline text-purple-600" />
      default: 
        return <CreditCardIcon size={16} className="inline text-gray-600" />
    }
  }

  const getMethodLabel = (method: string) => {
    switch (method) {
      case 'transferencia': return 'Transferencia Bancaria'
      case 'deposito': return 'Depósito en Ventanilla'
      case 'cheque': return 'Cheque'
      default: return 'Otro'
    }
  }

  const getYearOptions = () => {
    const years = [...new Set(historicalPayments.map(p => p.año))].sort((a, b) => b - a)
    return years
  }

  const getStats = () => {
    const totalAmount = historicalPayments.reduce((sum, p) => sum + p.monto, 0)
    const totalPayments = historicalPayments.length
    const currentYear = new Date().getFullYear()
    const currentYearPayments = historicalPayments.filter(p => p.año === currentYear).length
    const yearsActive = [...new Set(historicalPayments.map(p => p.año))].length

    return { totalAmount, totalPayments, currentYearPayments, yearsActive }
  }

  const stats = getStats()

  if (!user) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-navy mb-2">Historial de Pagos</h1>
        <p className="text-sm sm:text-base text-gray-600">
          Consulta todos tus comprobantes de pago aprobados desde el momento de tu alta
        </p>
      </div>

      {/* Estadísticas del Historial */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="p-4 border-l-4 border-navy">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-navy-100 rounded-lg flex items-center justify-center">
              <ClipboardIcon className="w-5 h-5 text-navy" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Total Pagos</p>
              <p className="text-xl font-bold text-navy">{stats.totalPayments}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 border-l-4 border-green-500">
          <div className="flex items-center gap-3">
            <CheckCircleIcon className="w-5 h-5 text-green-600" />
            <div>
              <p className="text-xs text-gray-600">Este Año</p>
              <p className="text-xl font-bold text-green-600">{stats.currentYearPayments}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 border-l-4 border-blue-500">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <ClockIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Años Activo</p>
              <p className="text-xl font-bold text-blue-600">{stats.yearsActive}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 border-l-4 border-gold">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <StarIcon className="w-5 h-5 text-gold" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Total Pagado</p>
              <p className="text-lg font-bold text-gold">${stats.totalAmount.toLocaleString()}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filtros y Búsqueda */}
      <Card className="p-6">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-navy">Comprobantes Aprobados</h2>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            {/* Búsqueda */}
            <div className="relative">
              <Input
                type="text"
                placeholder="Buscar por mes, año, recibo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full sm:w-64"
              />
              <FilterIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            </div>

            {/* Filtro por año */}
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-navy"
            >
              <option value="all">Todos los años</option>
              {getYearOptions().map(year => (
                <option key={year} value={year.toString()}>
                  {year} ({historicalPayments.filter(p => p.año === year).length} pagos)
                </option>
              ))}
            </select>

            {/* Orden */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-navy"
            >
              <option value="desc">Más recientes</option>
              <option value="asc">Más antiguos</option>
            </select>
          </div>
        </div>

        {/* Lista de Pagos */}
        {filteredPayments.length === 0 ? (
          <div className="text-center py-8">
            <ClipboardIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay registros</h3>
            <p className="text-gray-500">
              {searchTerm || yearFilter !== 'all' 
                ? 'No se encontraron pagos con los filtros aplicados.' 
                : 'No tienes pagos aprobados registrados.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPayments.map((payment) => (
              <div
                key={payment.id}
                onClick={() => handlePaymentClick(payment)}
                className="p-4 border border-gray-200 rounded-lg hover:shadow-md hover:border-navy transition-all cursor-pointer"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CheckCircleIcon className="w-5 h-5 text-green-600" />
                      <h3 className="font-semibold text-gray-900">
                        {payment.mes} {payment.año}
                      </h3>
                      <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        Aprobado
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Recibo:</span> {payment.numeroRecibo}
                      </div>
                      <div>
                        <span className="font-medium">Método:</span> {getMethodIcon(payment.metodoPago)} {getMethodLabel(payment.metodoPago)}
                      </div>
                      <div>
                        <span className="font-medium">Fecha Pago:</span> {new Date(payment.fechaPago).toLocaleDateString('es-MX')}
                      </div>
                      <div>
                        <span className="font-medium">Aprobado:</span> {new Date(payment.fechaAprobacion).toLocaleDateString('es-MX')}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-navy">
                        ${payment.monto.toLocaleString()} MXN
                      </p>
                      <p className="text-xs text-gray-500">
                        Ref: {payment.comprobante.numeroReferencia}
                      </p>
                    </div>
                    
                    <Button variant="ghost" size="sm" onClick={(e) => {
                      e.stopPropagation()
                      handlePaymentClick(payment)
                    }}>
                      <EyeIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal de Vista Previa del Comprobante */}
      <Modal
        isOpen={showPreview}
        onClose={() => {
          setShowPreview(false)
          setSelectedPayment(null)
        }}
        title="Detalle de Pago Aprobado"
        size="lg"
      >
        {selectedPayment && (
          <div className="space-y-6">
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircleIcon className="w-6 h-6 text-green-600" />
                <h3 className="font-semibold text-green-800">
                  Pago de {selectedPayment.mes} {selectedPayment.año} - APROBADO
                </h3>
              </div>
              <p className="text-sm text-green-700">
                Este comprobante ha sido validado y el pago confirmado por la administración
              </p>
            </div>

            {/* Información del Pago */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-navy">Información del Pago</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Período:</span>
                    <span className="font-medium">{selectedPayment.mes} {selectedPayment.año}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Monto:</span>
                    <span className="font-medium text-lg">${selectedPayment.monto.toLocaleString()} MXN</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">N° Recibo:</span>
                    <span className="font-medium">{selectedPayment.numeroRecibo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Método de Pago:</span>
                    <span className="font-medium">{getMethodIcon(selectedPayment.metodoPago)} {getMethodLabel(selectedPayment.metodoPago)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-navy">Fechas y Referencias</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fecha de Pago:</span>
                    <span className="font-medium">{new Date(selectedPayment.fechaPago).toLocaleDateString('es-MX')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fecha Aprobación:</span>
                    <span className="font-medium">{new Date(selectedPayment.fechaAprobacion).toLocaleDateString('es-MX')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">N° Referencia:</span>
                    <span className="font-medium font-mono">{selectedPayment.comprobante.numeroReferencia}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Archivo:</span>
                    <span className="font-medium">{selectedPayment.comprobante.archivo}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Notas del Comprobante */}
            {selectedPayment.comprobante.notas && (
              <div>
                <h4 className="font-medium text-navy mb-2">Notas del Comprobante</h4>
                <p className="text-sm bg-gray-50 p-3 rounded-lg">
                  {selectedPayment.comprobante.notas}
                </p>
              </div>
            )}

            {/* Acciones */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <EyeIcon className="w-5 h-5 text-blue-600" />
                <span className="text-sm text-blue-800">
                  Comprobante verificado y archivado
                </span>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => {
                    // Simular descarga
                    alert(`Descargando: ${selectedPayment.comprobante.archivo}`)
                  }}
                >
                  <DownloadIcon className="w-4 h-4 mr-2" />
                  Descargar
                </Button>
                <Button
                  onClick={() => {
                    setShowPreview(false)
                    setSelectedPayment(null)
                  }}
                >
                  Cerrar
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default UserHistory
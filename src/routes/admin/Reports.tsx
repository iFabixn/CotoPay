import React, { useState, useEffect } from 'react'
import { Card, Button, Select, Modal } from '../../components/UI'
import { 
  BarChartIcon, 
  CheckCircleIcon, 
  XMarkIcon, 
  ClockIcon,
  UsersIcon,
  CreditCardIcon,
  HomeIcon,
  EyeIcon,
  BellIcon,
  EnvelopeIcon
} from '../../components/UI/Icons'

interface PaymentReport {
  userId: string
  userName: string
  userEmail: string
  property: string
  monthlyFee: number
  paymentHistory: {
    month: string
    status: 'PAGADO' | 'PENDIENTE' | 'ATRASADO'
    amount: number
    daysLate: number
  }[]
  totalDebt: number
  monthsOverdue: number
  isUpToDate: boolean
}

const AdminReports: React.FC = () => {
  const [reports, setReports] = useState<PaymentReport[]>([])
  const [filterStatus, setFilterStatus] = useState<'all' | 'up-to-date' | 'overdue' | 'critical'>('all')
  const [expandedUsers, setExpandedUsers] = useState<Set<string>>(new Set())
  const [showReminderModal, setShowReminderModal] = useState(false)
  const [selectedUserForReminder, setSelectedUserForReminder] = useState<PaymentReport | null>(null)
  const [showMassReminderModal, setShowMassReminderModal] = useState(false)

  // Generar datos demo realistas
  const generateDemoReports = (): PaymentReport[] => {
    const currentDate = new Date('2025-10-13')
    const users = [
      { id: '1', name: 'María González', email: 'maria@email.com', property: 'Coto A - Robles 123', fee: 2500 },
      { id: '2', name: 'Carlos Rodríguez', email: 'carlos@email.com', property: 'Coto B - Cedros 45', fee: 3200 },
      { id: '3', name: 'Ana Martínez', email: 'ana@email.com', property: 'Coto C - Pinos 78', fee: 2800 },
      { id: '4', name: 'Luis Hernández', email: 'luis@email.com', property: 'Coto A - Robles 89', fee: 2500 },
      { id: '5', name: 'Sofia López', email: 'sofia@email.com', property: 'Coto B - Cedros 12', fee: 3200 },
      { id: '6', name: 'Miguel Torres', email: 'miguel@email.com', property: 'Coto C - Pinos 34', fee: 2800 },
      { id: '7', name: 'Carmen Díaz', email: 'carmen@email.com', property: 'Coto A - Robles 56', fee: 2500 },
      { id: '8', name: 'Roberto Silva', email: 'roberto@email.com', property: 'Coto B - Cedros 78', fee: 3200 }
    ]

    return users.map(user => {
      const paymentHistory = []
      let totalDebt = 0
      let monthsOverdue = 0

      // Generar historial de los últimos 12 meses (de más antiguo a más reciente)
      for (let i = 11; i >= 0; i--) {
        const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
        const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`
        
        // Lógica para simular diferentes patrones de pago
        let status: 'PAGADO' | 'PENDIENTE' | 'ATRASADO'
        let daysLate = 0

        if (user.id === '2' || user.id === '5') {
          // Carlos y Sofia: buenos pagadores
          status = 'PAGADO'
        } else if (user.id === '4') {
          // Luis: moroso crítico - debe los últimos meses
          if (i <= 2) { // Los 3 meses más recientes (i=2, i=1, i=0)
            status = 'ATRASADO'
            daysLate = (3 - i) * 30 + 15 // Más días tarde en el mes más reciente
            totalDebt += user.fee
            monthsOverdue++
          } else {
            status = 'PAGADO'
          }
        } else if (user.id === '7') {
          // Carmen: moroso moderado - debe los últimos 2 meses
          if (i <= 1) { // Los 2 meses más recientes (i=1 y i=0)
            status = 'ATRASADO'
            daysLate = (2 - i) * 30 + 10
            totalDebt += user.fee
            monthsOverdue++
          } else {
            status = 'PAGADO'
          }
        } else if (user.id === '8') {
          // Roberto: mes actual pendiente
          if (i === 0) { // Mes actual (octubre)
            status = 'PENDIENTE'
            daysLate = 13 // 13 días del mes actual
          } else {
            status = 'PAGADO'
          }
        } else {
          // Otros: mayormente al día con algún retraso ocasional
          if (Math.random() > 0.85 && i <= 2) { // Ocasionalmente atrasados en meses recientes
            status = 'ATRASADO'
            daysLate = Math.floor(Math.random() * 20) + 5
            totalDebt += user.fee
            monthsOverdue++
          } else {
            status = 'PAGADO'
          }
        }

        paymentHistory.push({
          month: monthKey,
          status,
          amount: user.fee,
          daysLate
        })
      }

      return {
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        property: user.property,
        monthlyFee: user.fee,
        paymentHistory,
        totalDebt,
        monthsOverdue,
        isUpToDate: totalDebt === 0
      }
    })
  }

  useEffect(() => {
    setReports(generateDemoReports())
  }, [])

  const toggleUserExpansion = (userId: string) => {
    setExpandedUsers(prev => {
      const newSet = new Set(prev)
      if (newSet.has(userId)) {
        newSet.delete(userId)
      } else {
        newSet.add(userId)
      }
      return newSet
    })
  }

  const handleSendReminder = (report: PaymentReport) => {
    setSelectedUserForReminder(report)
    setShowReminderModal(true)
  }

  const confirmSendReminder = () => {
    setShowReminderModal(false)
    
    // Simular envío del recordatorio
    if (selectedUserForReminder) {
      // Aquí se implementaría la lógica real de envío de email
      console.log(`Recordatorio enviado a ${selectedUserForReminder.userName} (${selectedUserForReminder.userEmail})`)
      
      // Mostrar notificación de éxito 
      alert(`✅ Recordatorio enviado exitosamente a ${selectedUserForReminder.userName}`)
    }
    
    setSelectedUserForReminder(null)
  }

  const handleMassReminder = () => {
    const overdueUsers = filteredReports.filter(report => !report.isUpToDate)
    if (overdueUsers.length === 0) {
      alert('No hay usuarios con adeudos para enviar recordatorios')
      return
    }
    setShowMassReminderModal(true)
  }

  const confirmMassReminder = () => {
    const overdueUsers = filteredReports.filter(report => !report.isUpToDate)
    setShowMassReminderModal(false)
    
    // Simular envío masivo de recordatorios
    console.log(`Recordatorios masivos enviados a ${overdueUsers.length} usuarios`)
    alert(`✅ Recordatorios enviados exitosamente a ${overdueUsers.length} usuarios con adeudos`)
  }

  const filteredReports = reports.filter(report => {
    switch (filterStatus) {
      case 'up-to-date':
        return report.isUpToDate
      case 'overdue':
        return !report.isUpToDate && report.monthsOverdue <= 2
      case 'critical':
        return report.monthsOverdue > 2
      default:
        return true
    }
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PAGADO':
        return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Pagado</span>
      case 'PENDIENTE':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">Pendiente</span>
      case 'ATRASADO':
        return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Atrasado</span>
      default:
        return null
    }
  }

  const getDebtorBadge = (report: PaymentReport) => {
    if (report.isUpToDate) {
      return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Al Día</span>
    } else if (report.monthsOverdue > 2) {
      return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Crítico</span>
    } else {
      return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">Atrasado</span>
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount)
  }

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-')
    const monthNames = [
      'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
      'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
    ]
    return `${monthNames[parseInt(month) - 1]} ${year.slice(-2)}`
  }

  // Estadísticas generales
  const totalUsers = reports.length
  const upToDateUsers = reports.filter(r => r.isUpToDate).length
  const overdueUsers = reports.filter(r => !r.isUpToDate && r.monthsOverdue <= 2).length
  const criticalUsers = reports.filter(r => r.monthsOverdue > 2).length
  const totalDebt = reports.reduce((sum, r) => sum + r.totalDebt, 0)

  return (
    <div className="space-y-3 sm:space-y-4 md:space-y-6 w-full min-w-0 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <BarChartIcon className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-navy flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-navy truncate">Reportes de Pagos</h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 truncate">Análisis de deudores y historial de pagos</p>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <UsersIcon className="w-8 h-8 text-blue-500" />
            <div>
              <p className="text-xl sm:text-2xl font-bold text-blue-600">{totalUsers}</p>
              <p className="text-xs sm:text-sm text-gray-600">Total Vecinos</p>
            </div>
          </div>
        </Card>
        <Card className="p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <CheckCircleIcon className="w-8 h-8 text-green-500" />
            <div>
              <p className="text-xl sm:text-2xl font-bold text-green-600">{upToDateUsers}</p>
              <p className="text-xs sm:text-sm text-gray-600">Al Día</p>
            </div>
          </div>
        </Card>
        <Card className="p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <ClockIcon className="w-8 h-8 text-yellow-500" />
            <div>
              <p className="text-xl sm:text-2xl font-bold text-yellow-600">{overdueUsers}</p>
              <p className="text-xs sm:text-sm text-gray-600">Atrasados</p>
            </div>
          </div>
        </Card>
        <Card className="p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <XMarkIcon className="w-8 h-8 text-red-500" />
            <div>
              <p className="text-xl sm:text-2xl font-bold text-red-600">{criticalUsers}</p>
              <p className="text-xs sm:text-sm text-gray-600">Críticos</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Total Debt Summary */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CreditCardIcon className="w-8 h-8 text-red-500" />
            <div>
              <h3 className="font-semibold text-navy">Deuda Total Acumulada</h3>
              <p className="text-sm text-gray-600">Monto total adeudado por todos los vecinos</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl sm:text-3xl font-bold text-red-600">{formatCurrency(totalDebt)}</p>
            <p className="text-sm text-gray-500">{reports.filter(r => !r.isUpToDate).length} vecinos con adeudos</p>
          </div>
        </div>
      </Card>

      {/* Filters and Mass Actions */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-navy">Filtros y Acciones</h3>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Select
              value={filterStatus}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterStatus(e.target.value as any)}
              className="text-sm min-w-[160px]"
            >
              <option value="all">Todos los usuarios</option>
              <option value="up-to-date">Al día</option>
              <option value="overdue">Con adeudos</option>
              <option value="critical">Críticos (+2 meses)</option>
            </Select>
            <Button
              onClick={handleMassReminder}
              variant="secondary"
              className="flex items-center gap-2 whitespace-nowrap"
            >
              <BellIcon className="w-4 h-4" />
              Recordatorio Masivo
            </Button>
          </div>
        </div>
      </Card>

      {/* Payment History Table */}
      <Card className="p-4">
        <h3 className="font-semibold text-navy mb-4">Historial de Pagos por Vecino</h3>
        
        {filteredReports.length === 0 ? (
          <div className="text-center py-8">
            <BarChartIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No hay reportes con los filtros seleccionados</p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {filteredReports.map((report) => (
              <div key={report.userId} className="border border-gray-200 rounded-lg p-3 sm:p-4">
                {/* User Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 mb-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <HomeIcon className="w-6 h-6 text-gray-400 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium text-navy truncate">{report.userName}</h4>
                      <p className="text-sm text-gray-600 truncate">{report.property}</p>
                      <p className="text-xs text-gray-500">{report.userEmail}</p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                    {getDebtorBadge(report)}
                    {!report.isUpToDate && (
                      <div className="text-right">
                        <p className="text-lg font-bold text-red-600">{formatCurrency(report.totalDebt)}</p>
                        <p className="text-xs text-red-500">{report.monthsOverdue} meses atrás</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment Timeline */}
                <div className="space-y-3">
                  {/* Resumen - Últimos 3 meses */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="text-sm font-medium text-gray-700">Últimos 3 meses:</h5>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => toggleUserExpansion(report.userId)}
                        className="text-xs flex items-center gap-1"
                      >
                        {expandedUsers.has(report.userId) ? (
                          <>
                            <XMarkIcon className="w-3 h-3" />
                            Contraer
                          </>
                        ) : (
                          <>
                            <EyeIcon className="w-3 h-3" />
                            Ver Historial Completo
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {report.paymentHistory.slice(-3).map((payment, index) => (
                        <div key={index} className="text-center p-2 border rounded-lg">
                          <p className="text-xs font-medium text-gray-700 mb-1">
                            {formatMonth(payment.month)}
                          </p>
                          <div className="mb-1">
                            {getStatusBadge(payment.status)}
                          </div>
                          <p className="text-xs text-gray-600">{formatCurrency(payment.amount)}</p>
                          {payment.daysLate > 0 && (
                            <p className="text-xs text-red-500 mt-1">{payment.daysLate} días tarde</p>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    {/* Resumen rápido cuando está contraído */}
                    {!expandedUsers.has(report.userId) && (
                      <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600 text-center flex items-center justify-center gap-2">
                        <BarChartIcon className="w-3 h-3" />
                        <span>Historial del año • {report.paymentHistory.filter(p => p.status === 'PAGADO').length} pagados • {report.paymentHistory.filter(p => p.status === 'ATRASADO').length} atrasados</span>
                      </div>
                    )}
                  </div>

                  {/* Historial Completo - Desplegable */}
                  {expandedUsers.has(report.userId) && (
                    <div className="border-t pt-3">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Historial del año (12 meses):</h5>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
                        {report.paymentHistory.map((payment, index) => (
                          <div key={index} className="text-center p-2 border rounded-lg">
                            <p className="text-xs font-medium text-gray-700 mb-1">
                              {formatMonth(payment.month)}
                            </p>
                            <div className="mb-1">
                              {getStatusBadge(payment.status)}
                            </div>
                            <p className="text-xs text-gray-600">{formatCurrency(payment.amount)}</p>
                            {payment.daysLate > 0 && (
                              <p className="text-xs text-red-500 mt-1">{payment.daysLate} días tarde</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Monthly Fee Info */}
                <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center text-sm">
                  <span className="text-gray-600">Cuota mensual: {formatCurrency(report.monthlyFee)}</span>
                  {!report.isUpToDate && (
                    <Button 
                      size="sm" 
                      variant="secondary" 
                      className="text-xs"
                      onClick={() => handleSendReminder(report)}
                    >
                      <BellIcon className="w-3 h-3 mr-1" />
                      Enviar Recordatorio
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal de confirmación para enviar recordatorio */}
      <Modal
        isOpen={showReminderModal}
        onClose={() => setShowReminderModal(false)}
        title="Confirmar Recordatorio"
        size="sm"
      >
        <div className="p-4">
          {selectedUserForReminder && (
            <>
              <div className="flex items-center mb-4">
                <EnvelopeIcon className="w-8 h-8 text-blue-500 mr-3" />
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {selectedUserForReminder.userName}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {selectedUserForReminder.property}
                  </p>
                </div>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                <div className="flex items-center">
                  <ClockIcon className="w-5 h-5 text-yellow-600 mr-2" />
                  <div className="text-sm">
                    <p className="font-medium text-yellow-800">
                      Deuda pendiente: {formatCurrency(selectedUserForReminder.totalDebt)}
                    </p>
                    <p className="text-yellow-600">
                      {selectedUserForReminder.monthsOverdue} {selectedUserForReminder.monthsOverdue === 1 ? 'mes atrasado' : 'meses atrasados'}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-gray-600 text-sm mb-6">
                ¿Deseas enviar un recordatorio de pago por correo electrónico a este usuario?
              </p>

              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setShowReminderModal(false)}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={confirmSendReminder}
                  className="flex-1"
                >
                  <BellIcon className="w-4 h-4 mr-1" />
                  Enviar Recordatorio
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Modal de confirmación para recordatorio masivo */}
      <Modal
        isOpen={showMassReminderModal}
        onClose={() => setShowMassReminderModal(false)}
        title="Recordatorio Masivo"
        size="md"
      >
        <div className="p-4">
          <div className="flex items-center mb-4">
            <BellIcon className="w-8 h-8 text-blue-500 mr-3" />
            <div>
              <h3 className="font-semibold text-gray-900">
                Enviar Recordatorios Masivos
              </h3>
              <p className="text-sm text-gray-600">
                A todos los usuarios con adeudos pendientes
              </p>
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <div className="flex items-center">
              <UsersIcon className="w-5 h-5 text-blue-600 mr-2" />
              <div className="text-sm">
                <p className="font-medium text-blue-800">
                  {filteredReports.filter(r => !r.isUpToDate).length} usuarios con adeudos
                </p>
                <p className="text-blue-600">
                  Deuda total: {formatCurrency(filteredReports.filter(r => !r.isUpToDate).reduce((sum, r) => sum + r.totalDebt, 0))}
                </p>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-gray-600 text-sm mb-2">
              Se enviará un recordatorio por correo electrónico a los siguientes usuarios:
            </p>
            <div className="max-h-32 overflow-y-auto bg-gray-50 rounded p-2">
              {filteredReports.filter(r => !r.isUpToDate).map((report, index) => (
                <div key={report.userId} className="text-xs text-gray-700 py-1">
                  {index + 1}. {report.userName} - {formatCurrency(report.totalDebt)}
                </div>
              ))}
            </div>
          </div>

          <p className="text-gray-600 text-sm mb-6">
            ¿Deseas enviar recordatorios de pago a todos estos usuarios?
          </p>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowMassReminderModal(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={confirmMassReminder}
              className="flex-1"
            >
              <BellIcon className="w-4 h-4 mr-1" />
              Enviar Recordatorios
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default AdminReports
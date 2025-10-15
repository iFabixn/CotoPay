import React, { useState, useEffect } from 'react'
import { authService } from '../../services/auth'
import { Card } from '../../components/UI'
import { 
  UsersIcon, 
  ClockIcon, 
  CheckCircleIcon, 
  CreditCardIcon,
  StarIcon,
  ClipboardIcon,
  HomeIcon,
  XMarkIcon
} from '../../components/UI/Icons'

interface DashboardStats {
  totalUsers: number
  activeUsers: number
  monthlyExpected: number // Ingreso esperado este mes
  monthlyPaid: number // Recaudado este mes
  monthlyPending: number // Pendiente este mes
  previousMonthPaid: number // Mes anterior para comparación
  validationPending: number
  collectionRate: number // Tasa de recaudación del mes
  pendingProperties: number // Propiedades con pagos pendientes
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeUsers: 0,
    monthlyExpected: 0,
    monthlyPaid: 0,
    monthlyPending: 0,
    previousMonthPaid: 0,
    validationPending: 0,
    collectionRate: 0,
    pendingProperties: 0
  })

  useEffect(() => {
    calculateStats()
  }, [])

  const resetDemoData = () => {
    // Limpiar localStorage y regenerar datos de demostración
    authService.resetToDefaults()
    // Recalcular estadísticas con los nuevos datos
    setTimeout(() => {
      calculateStats()
    }, 100)
  }

  const calculateStats = () => {
    const users = authService.getAllUsers()
    const activeUsers = users.filter(user => user.activo && user.role === 'USER')
    
    // Calcular ingresos mensuales esperados basados en propiedades activas
    let monthlyExpected = 0
    let activeProperties = 0
    activeUsers.forEach(user => {
      if (user.propiedades) {
        user.propiedades.forEach(prop => {
          if (prop.activa) {
            monthlyExpected += prop.cuotaMensual || 1500
            activeProperties++
          }
        })
      }
    })

    // Simular datos de pagos del mes actual
    // En una aplicación real, esto vendría de la base de datos de pagos
    const monthlyPaid = Math.round(monthlyExpected * 0.85) // 85% pagado este mes
    const previousMonthPaid = Math.round(monthlyExpected * 0.78) // 78% el mes anterior
    
    // Pendientes del mes actual
    const monthlyPending = monthlyExpected - monthlyPaid
    
    // Tasa de recaudación del mes
    const collectionRate = monthlyExpected > 0 ? Math.round((monthlyPaid / monthlyExpected) * 100) : 0
    
    // Propiedades con pagos pendientes (estimación)
    const pendingProperties = Math.round(activeProperties * 0.15) // 15% con pagos pendientes
    
    // Validaciones pendientes
    const validationPending = Math.floor(Math.random() * 3) + 2 // 2-4 pendientes

    setStats({
      totalUsers: users.length,
      activeUsers: activeUsers.length,
      monthlyExpected: monthlyExpected,
      monthlyPaid: monthlyPaid,
      monthlyPending: monthlyPending,
      previousMonthPaid: previousMonthPaid,
      validationPending: validationPending,
      collectionRate: collectionRate,
      pendingProperties: pendingProperties
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-navy mb-4 sm:mb-0">Dashboard Administrativo</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={resetDemoData}
            className="px-4 py-2 bg-gold hover:bg-gold-600 text-navy font-semibold rounded-lg transition-colors text-sm flex items-center gap-2"
          >
            <ClockIcon className="w-4 h-4" />
            Actualizar Datos Demo
          </button>
          <div className="text-sm text-gray-600">
            Última actualización: {new Date().toLocaleString('es-ES')}
          </div>
        </div>
      </div>

      {/* Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Ingreso Esperado Este Mes */}
        <Card className="p-6 border-l-4 border-blue-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <StarIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-600 mb-1">Ingreso Esperado - {new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase()}</h3>
              <p className="text-2xl font-bold text-blue-600">{formatCurrency(stats.monthlyExpected)}</p>
              <p className="text-xs text-gray-500">De {stats.activeUsers} usuarios activos</p>
            </div>
          </div>
        </Card>

        {/* Total Recaudado Este Mes */}
        <Card className="p-6 border-l-4 border-green-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircleIcon className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-600 mb-1">Recaudado Este Mes</h3>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.monthlyPaid)}</p>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-gray-500">vs mes anterior:</span>
                <span className={stats.monthlyPaid >= stats.previousMonthPaid ? 'text-green-600 flex items-center gap-1' : 'text-red-500 flex items-center gap-1'}>
                  {stats.monthlyPaid >= stats.previousMonthPaid ? (
                    <CheckCircleIcon className="w-3 h-3" />
                  ) : (
                    <XMarkIcon className="w-3 h-3" />
                  )} 
                  {formatCurrency(Math.abs(stats.monthlyPaid - stats.previousMonthPaid))}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Pendiente Este Mes */}
        <Card className="p-6 border-l-4 border-orange-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <ClockIcon className="w-6 h-6 text-orange-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-600 mb-1">Pendiente Este Mes</h3>
              <p className="text-2xl font-bold text-orange-600">{formatCurrency(stats.monthlyPending)}</p>
              <p className="text-xs text-gray-500">{stats.pendingProperties} propiedades pendientes</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Métricas Secundarias */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Usuarios Total */}
        <Card className="p-6 border-l-4 border-navy">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-navy-100 rounded-lg flex items-center justify-center">
              <UsersIcon className="w-5 h-5 text-navy" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">Usuarios Total</h3>
              <p className="text-xl font-bold text-navy">{stats.totalUsers}</p>
              <p className="text-xs text-gray-500">{stats.activeUsers} activos</p>
            </div>
          </div>
        </Card>
        
        {/* Tasa de Recaudación */}
        <Card className="p-6 border-l-4 border-green-500">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CreditCardIcon className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">Tasa Recaudación</h3>
              <p className="text-xl font-bold text-green-600">{stats.collectionRate}%</p>
              <p className="text-xs text-gray-500">Este mes</p>
            </div>
          </div>
        </Card>
        
        {/* Validaciones Pendientes */}
        <Card className="p-6 border-l-4 border-gold">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <ClipboardIcon className="w-5 h-5 text-gold" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">Pendientes Validación</h3>
              <p className="text-xl font-bold text-gold">{stats.validationPending}</p>
              <p className="text-xs text-gray-500">Requieren revisión</p>
            </div>
          </div>
        </Card>

        {/* Propiedades Pendientes */}
        <Card className="p-6 border-l-4 border-red-500">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <HomeIcon className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">Prop. Pendientes</h3>
              <p className="text-xl font-bold text-red-500">{stats.pendingProperties}</p>
              <p className="text-xs text-gray-500">Sin pagar este mes</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Resumen Financiero Mensual */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-navy mb-4">
          Resumen Financiero - {new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase()}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">Esperado Este Mes</div>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(stats.monthlyExpected)}</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">Recaudado</div>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.monthlyPaid)}</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">Por Cobrar</div>
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(stats.monthlyPending)}</div>
          </div>
        </div>
        
        {/* Barra de progreso mensual */}
        <div className="mt-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progreso de Recaudación del Mes</span>
            <span>{stats.collectionRate}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${stats.collectionRate}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>Meta: 100%</span>
            <span>Faltan: {formatCurrency(stats.monthlyPending)}</span>
          </div>
        </div>

        {/* Comparación con mes anterior */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Comparación vs Mes Anterior</h3>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Mes anterior: {formatCurrency(stats.previousMonthPaid)}</span>
            <div className="flex items-center gap-2">
              {stats.monthlyPaid >= stats.previousMonthPaid ? (
                <>
                  <span className="text-green-600 text-sm flex items-center gap-1">
                    <CheckCircleIcon className="w-4 h-4" />
                    Incremento
                  </span>
                  <span className="font-bold text-green-600">+{formatCurrency(stats.monthlyPaid - stats.previousMonthPaid)}</span>
                </>
              ) : (
                <>
                  <span className="text-red-600 text-sm flex items-center gap-1">
                    <XMarkIcon className="w-4 h-4" />
                    Decremento
                  </span>
                  <span className="font-bold text-red-600">-{formatCurrency(stats.previousMonthPaid - stats.monthlyPaid)}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default AdminDashboard
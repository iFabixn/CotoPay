import React, { useState } from 'react'
import { Card, Button, Input } from '../../components/UI'
import { 
  SettingsIcon,
  UserIcon,
  CreditCardIcon,
  BellIcon,
  HomeIcon,
  CheckCircleIcon
} from '../../components/UI/Icons'

interface AdminConfig {
  name: string
  email: string
  phone: string
  password: string
}

interface PaymentConfig {
  monthlyFee: number
  dueDay: number
  graceDays: number
  lateFeeAmount: number
  chargeDay: number
}

interface CondominiumInfo {
  name: string
  address: string
  totalUnits: number
  phone: string
  email: string
}

const AdminSettings: React.FC = () => {
  const [adminConfig, setAdminConfig] = useState<AdminConfig>({
    name: 'María González',
    email: 'admin@cotopay.com',
    phone: '+506 8888-9999',
    password: ''
  })

  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({
    monthlyFee: 2500,
    dueDay: 15,
    graceDays: 5,
    lateFeeAmount: 150,
    chargeDay: 1
  })

  const [condominiumInfo, setCondominiumInfo] = useState<CondominiumInfo>({
    name: 'Condominio Los Robles',
    address: 'Escazú, San José, Costa Rica',
    totalUnits: 45,
    phone: '+506 2228-0000',
    email: 'info@condominiolosrobles.com'
  })

  const [showSuccess, setShowSuccess] = useState(false)
  const [activeTab, setActiveTab] = useState<'admin' | 'condominium' | 'payments'>('admin')

  const handleSaveAdmin = () => {
    // Aquí se implementaría la lógica de guardado
    console.log('Configuración de administrador guardada:', adminConfig)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 3000)
  }

  const handleSavePayment = () => {
    // Aquí se implementaría la lógica de guardado
    console.log('Configuración de pagos guardada:', paymentConfig)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 3000)
  }

  const handleSaveCondominium = () => {
    // Aquí se implementaría la lógica de guardado
    console.log('Información del condominio guardada:', condominiumInfo)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 3000)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-6">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <SettingsIcon className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-navy flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-navy truncate">Configuración del Sistema</h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 truncate">Administra las configuraciones generales</p>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {showSuccess && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
          <CheckCircleIcon className="w-5 h-5 text-green-600" />
          <span className="text-green-800 text-sm font-medium">Configuración guardada exitosamente</span>
        </div>
      )}

      {/* Tabs Navigation */}
      <Card className="p-1">
        <div className="flex flex-row">
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex-1 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'admin'
                ? 'bg-navy text-white shadow-sm'
                : 'text-gray-600 hover:text-navy hover:bg-gray-50'
            }`}
          >
            <UserIcon className="w-4 h-4 inline-block mr-2" />
            Admin
          </button>
          <button
            onClick={() => setActiveTab('condominium')}
            className={`flex-1 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'condominium'
                ? 'bg-navy text-white shadow-sm'
                : 'text-gray-600 hover:text-navy hover:bg-gray-50'
            }`}
          >
            <HomeIcon className="w-4 h-4 inline-block mr-2" />
            Condominio
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`flex-1 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'payments'
                ? 'bg-navy text-white shadow-sm'
                : 'text-gray-600 hover:text-navy hover:bg-gray-50'
            }`}
          >
            <CreditCardIcon className="w-4 h-4 inline-block mr-2" />
            Pagos
          </button>
        </div>
      </Card>

      {/* Tab Content */}
      <div className="space-y-6">
        {/* Configuración del Administrador */}
        {activeTab === 'admin' && (
        <Card className="p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-6">
            <UserIcon className="w-6 h-6 text-navy" />
            <h2 className="text-lg sm:text-xl font-bold text-navy">Configuración del Administrador</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre Completo
              </label>
              <Input
                type="text"
                value={adminConfig.name}
                onChange={(e) => setAdminConfig({...adminConfig, name: e.target.value})}
                placeholder="Nombre del administrador"
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Correo Electrónico
              </label>
              <Input
                type="email"
                value={adminConfig.email}
                onChange={(e) => setAdminConfig({...adminConfig, email: e.target.value})}
                placeholder="admin@ejemplo.com"
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono
              </label>
              <Input
                type="tel"
                value={adminConfig.phone}
                onChange={(e) => setAdminConfig({...adminConfig, phone: e.target.value})}
                placeholder="+506 8888-9999"
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nueva Contraseña (opcional)
              </label>
              <Input
                type="password"
                value={adminConfig.password}
                onChange={(e) => setAdminConfig({...adminConfig, password: e.target.value})}
                placeholder="Dejar en blanco para mantener actual"
                className="w-full"
              />
            </div>
          </div>
          
          <div className="mt-6 flex justify-end">
            <Button onClick={handleSaveAdmin} className="px-6">
              Guardar Configuración de Administrador
            </Button>
          </div>
        </Card>
        )}

        {/* Información del Condominio */}
        {activeTab === 'condominium' && (
        <Card className="p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-6">
            <HomeIcon className="w-6 h-6 text-navy" />
            <h2 className="text-lg sm:text-xl font-bold text-navy">Información del Condominio</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre del Condominio
              </label>
              <Input
                type="text"
                value={condominiumInfo.name}
                onChange={(e) => setCondominiumInfo({...condominiumInfo, name: e.target.value})}
                placeholder="Nombre del condominio"
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dirección Completa
              </label>
              <Input
                type="text"
                value={condominiumInfo.address}
                onChange={(e) => setCondominiumInfo({...condominiumInfo, address: e.target.value})}
                placeholder="Dirección del condominio"
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total de Unidades
              </label>
              <Input
                type="number"
                value={condominiumInfo.totalUnits}
                onChange={(e) => setCondominiumInfo({...condominiumInfo, totalUnits: parseInt(e.target.value)})}
                placeholder="45"
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono de Contacto
              </label>
              <Input
                type="tel"
                value={condominiumInfo.phone}
                onChange={(e) => setCondominiumInfo({...condominiumInfo, phone: e.target.value})}
                placeholder="+506 2228-0000"
                className="w-full"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email de Contacto
              </label>
              <Input
                type="email"
                value={condominiumInfo.email}
                onChange={(e) => setCondominiumInfo({...condominiumInfo, email: e.target.value})}
                placeholder="info@condominio.com"
                className="w-full"
              />
            </div>
          </div>
          
          <div className="mt-6 flex justify-end">
            <Button onClick={handleSaveCondominium} className="px-6">
              Guardar Información del Condominio
            </Button>
          </div>
        </Card>
        )}

        {/* Configuración de Pagos */}
        {activeTab === 'payments' && (
        <div className="space-y-6">
        <Card className="p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-6">
            <CreditCardIcon className="w-6 h-6 text-navy" />
            <h2 className="text-lg sm:text-xl font-bold text-navy">Configuración de Pagos</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cuota Mensual (CRC)
              </label>
              <Input
                type="number"
                value={paymentConfig.monthlyFee}
                onChange={(e) => setPaymentConfig({...paymentConfig, monthlyFee: parseInt(e.target.value)})}
                placeholder="2500"
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">Monto: {formatCurrency(paymentConfig.monthlyFee)}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Día de Cargo Mensual
              </label>
              <select
                value={paymentConfig.chargeDay}
                onChange={(e) => setPaymentConfig({...paymentConfig, chargeDay: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-navy"
              >
                {Array.from({length: 31}, (_, i) => i + 1).map(day => (
                  <option key={day} value={day}>Día {day}</option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">Cuándo se genera el cargo</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha Límite de Pago
              </label>
              <select
                value={paymentConfig.dueDay}
                onChange={(e) => setPaymentConfig({...paymentConfig, dueDay: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-navy"
              >
                {Array.from({length: 31}, (_, i) => i + 1).map(day => (
                  <option key={day} value={day}>Día {day}</option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">Fecha límite para pagar</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Días de Gracia
              </label>
              <Input
                type="number"
                value={paymentConfig.graceDays}
                onChange={(e) => setPaymentConfig({...paymentConfig, graceDays: parseInt(e.target.value)})}
                placeholder="5"
                min="0"
                max="15"
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">Días antes de aplicar recargo</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recargo por Mora ($)
              </label>
              <Input
                type="number"
                value={paymentConfig.lateFeeAmount}
                onChange={(e) => setPaymentConfig({...paymentConfig, lateFeeAmount: parseInt(e.target.value)})}
                placeholder="150"
                min="0"
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">Cantidad fija por mes de atraso</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vista Previa de Recargo
              </label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-sm font-medium text-gray-800">
                  {formatCurrency(paymentConfig.lateFeeAmount)}
                </p>
                <p className="text-xs text-gray-500">Por mes de atraso</p>
              </div>
            </div>
          </div>
          
          {/* Resumen de Configuración */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-sm font-semibold text-blue-800 mb-2">Resumen de Configuración:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-blue-700">
              <p>• Cargo generado el día {paymentConfig.chargeDay} de cada mes</p>
              <p>• Fecha límite: día {paymentConfig.dueDay} de cada mes</p>
              <p>• Periodo de gracia: {paymentConfig.graceDays} días después del vencimiento</p>
              <p>• Recargo aplicado: {formatCurrency(paymentConfig.lateFeeAmount)} por mes de atraso</p>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end">
            <Button onClick={handleSavePayment} className="px-6">
              Guardar Configuración de Pagos
            </Button>
          </div>
        </Card>

        {/* Configuración de Notificaciones */}
        <Card className="p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-6">
            <BellIcon className="w-6 h-6 text-navy" />
            <h2 className="text-lg sm:text-xl font-bold text-navy">Configuración de Notificaciones</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-800">Recordatorios de Pago</h3>
                <p className="text-sm text-gray-600">Enviar recordatorios automáticos antes del vencimiento</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy"></div>
              </label>
            </div>
            
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-800">Confirmación de Pagos</h3>
                <p className="text-sm text-gray-600">Notificar cuando se valide un pago</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy"></div>
              </label>
            </div>
            
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-800">Alertas de Morosidad</h3>
                <p className="text-sm text-gray-600">Enviar alertas cuando un usuario esté en mora</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy"></div>
              </label>
            </div>
          </div>
        </Card>
        </div>
        )}
      </div>
    </div>
  )
}

export default AdminSettings
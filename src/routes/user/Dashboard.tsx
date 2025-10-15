import React, { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { CheckCircleIcon, CreditCardIcon, UploadIcon, BellIcon } from '../../components/UI/Icons'
import { Card, Button } from '../../components/UI'

const UserDashboard: React.FC = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [showAlert, setShowAlert] = useState(false)

  // Simulamos algunos pagos pendientes - en una app real vendría del backend
  const pagos = [
    { id: '2025-10', mes: 'Octubre 2025', monto: 3500, vencimiento: '15 Oct 2025', estado: 'pendiente' },
    { id: '2025-09', mes: 'Septiembre 2025', monto: 3500, vencimiento: '15 Sep 2025', estado: 'vencido' },
  ]

  const pagosPendientes = pagos.filter(pago => pago.estado === 'pendiente' || pago.estado === 'vencido')
  const ultimoAdeudo = pagosPendientes.sort((a, b) => new Date(b.vencimiento).getTime() - new Date(a.vencimiento).getTime())[0]
  const tienePagosAlCorriente = pagosPendientes.length === 0



  const handleVerPagos = () => {
    navigate('/u/payments')
  }

  const handleSubirComprobante = () => {
    if (tienePagosAlCorriente) {
      setShowAlert(true)
      setTimeout(() => setShowAlert(false), 3000)
      return
    }
    
    // Navegar a la sección de pagos con el último adeudo seleccionado
    navigate(`/u/payments?uploadFor=${ultimoAdeudo?.id}`)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-navy mb-6">Dashboard</h1>
      
      {/* Alerta de sin adeudos */}
      {showAlert && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <CheckCircleIcon className="w-6 h-6 text-green-600" />
          <div>
            <h3 className="font-semibold text-green-800">¡Excelente!</h3>
            <p className="text-sm text-green-600">No tienes ningún adeudo pendiente.</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Cards de Información */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <Card className="p-4 sm:p-6">
            <h3 className="text-lg font-semibold mb-2">Próximo Vencimiento</h3>
            <p className="text-2xl font-bold text-navy">15 Oct 2025</p>
            <p className="text-gray-600">$3,500 MXN</p>
          </Card>
          
          <Card className="p-4 sm:p-6">
            <h3 className="text-lg font-semibold mb-2">Estado de Pagos</h3>
            <div className="flex items-center gap-2">
              {tienePagosAlCorriente ? (
                <>
                  <CheckCircleIcon className="w-5 h-5 text-green-600" />
                  <p className="text-sm text-green-600">Al corriente</p>
                </>
              ) : (
                <>
                  <BellIcon className="w-5 h-5 text-yellow-600" />
                  <p className="text-sm text-yellow-600">{pagosPendientes.length} pago(s) pendiente(s)</p>
                </>
              )}
            </div>
          </Card>
          
          <Card className="p-4 sm:p-6">
            <h3 className="text-lg font-semibold mb-2">Propiedades</h3>
            <p className="text-2xl font-bold text-navy">{user?.propiedades.length || 1}</p>
          </Card>
        </div>

        {/* Sección de Acciones Rápidas */}
        <Card className="p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <CreditCardIcon className="w-6 h-6 sm:w-7 sm:h-7 text-navy" />
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-navy">Acciones Rápidas</h2>
              <p className="text-sm text-gray-600">Gestiona tus pagos fácilmente</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <Button
              onClick={handleVerPagos}
              className="flex items-center justify-center gap-2 sm:gap-3 p-3 sm:p-4 text-sm sm:text-base"
              variant="primary"
            >
              <CreditCardIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Ver Pagos</span>
            </Button>
            
            <Button
              onClick={handleSubirComprobante}
              className="flex items-center justify-center gap-2 sm:gap-3 p-3 sm:p-4 text-sm sm:text-base"
              variant="secondary"
            >
              <UploadIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Subir Comprobante</span>
            </Button>
          </div>
          
          {!tienePagosAlCorriente && ultimoAdeudo && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Último adeudo:</strong> {ultimoAdeudo.mes} - ${ultimoAdeudo.monto.toLocaleString()} MXN
              </p>
              <p className="text-xs text-yellow-600">
                El comprobante se subirá para este pago pendiente.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

export default UserDashboard
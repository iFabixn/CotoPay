import React, { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { PaymentItem, Property } from '../../models/types'
import { paymentsService } from '../../services/payments'
import { receiptsService } from '../../services/receipts'
import { storage, STORAGE_KEYS } from '../../services/storage'
import Button from '../../components/UI/Button'
import Input from '../../components/UI/Input'
import FileDropzone from '../../components/UI/FileDropzone'
import { UploadIcon, CheckCircleIcon } from '../../components/UI/Icons'

const UploadReceipt: React.FC = () => {
  const { user } = useAuth()
  const [pendingPayments, setPendingPayments] = useState<PaymentItem[]>([])
  const [selectedPayment, setSelectedPayment] = useState<string>('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [previewUrl, setPreviewUrl] = useState<string>('')

  useEffect(() => {
    if (user) {
      const payments = paymentsService.getPendingPayments(user.id)
      setPendingPayments(payments)
    }
  }, [user])

  useEffect(() => {
    if (selectedFile) {
      const reader = new FileReader()
      reader.onload = () => setPreviewUrl(reader.result as string)
      reader.readAsDataURL(selectedFile)
    } else {
      setPreviewUrl('')
    }
  }, [selectedFile])

  const getPropertyInfo = (propertyId: string): Property | null => {
    const properties = storage.get<Property[]>(STORAGE_KEYS.PROPERTIES) || []
    return properties.find(p => p.id === propertyId) || null
  }

  const formatMonth = (monthString: string) => {
    const [year, month] = monthString.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1)
    return date.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long'
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const handleFileSelect = (file: File) => {
    setSelectedFile(file)
    setMessage('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedPayment) {
      setMessage('Selecciona un pago')
      return
    }

    if (!selectedFile) {
      setMessage('Selecciona un archivo')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      await receiptsService.uploadReceipt(selectedFile, selectedPayment, note)
      
      setMessage('Comprobante enviado correctamente para validación')
      setSelectedFile(null)
      setSelectedPayment('')
      setNote('')
      
      // Actualizar lista de pagos pendientes
      if (user) {
        const updatedPayments = paymentsService.getPendingPayments(user.id)
        setPendingPayments(updatedPayments)
      }
    } catch (error) {
      setMessage('Error al subir el comprobante')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const selectedPaymentData = pendingPayments.find(p => p.id === selectedPayment)
  const selectedProperty = selectedPaymentData ? getPropertyInfo(selectedPaymentData.propertyId) : null

  if (!user) return null

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-navy mb-2">Subir Comprobante de Pago</h1>
        <p className="text-gray-600">
          Sube tu comprobante de transferencia o depósito para validación
        </p>
      </div>

      {pendingPayments.length === 0 ? (
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <CheckCircleIcon size={64} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            ¡Estás al corriente!
          </h2>
          <p className="text-gray-600">
            No tienes pagos pendientes en este momento.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Selección de Pago */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-navy mb-4">
              1. Selecciona el pago
            </h2>
            <div className="space-y-3">
              {pendingPayments.map(payment => {
                const property = getPropertyInfo(payment.propertyId)
                const isOverdue = new Date(payment.fechaLimite) < new Date()
                
                return (
                  <label
                    key={payment.id}
                    className={`block p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedPayment === payment.id
                        ? 'border-navy bg-navy bg-opacity-5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={payment.id}
                      checked={selectedPayment === payment.id}
                      onChange={(e) => setSelectedPayment(e.target.value)}
                      className="sr-only"
                    />
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {formatMonth(payment.mes)}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          {property ? `${property.coto} - ${property.calle} #${property.numero}` : 'Propiedad no encontrada'}
                        </p>
                        <p className={`text-sm ${isOverdue ? 'text-red-600' : 'text-gray-600'}`}>
                          Vence: {formatDate(payment.fechaLimite)}
                          {isOverdue && ' (VENCIDO)'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-navy">
                          ${payment.monto.toLocaleString()} MXN
                        </p>
                        {payment.estado === 'EN_VALIDACION' && (
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            En validación
                          </span>
                        )}
                      </div>
                    </div>
                  </label>
                )
              })}
            </div>
          </div>

          {/* Subida de Archivo */}
          {selectedPayment && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-navy mb-4">
                2. Sube tu comprobante
              </h2>
              
              <FileDropzone
                onFileSelect={handleFileSelect}
                className="mb-4"
              />

              {selectedFile && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2">Archivo seleccionado:</h3>
                  <p className="text-gray-700">{selectedFile.name}</p>
                  <p className="text-sm text-gray-500">
                    Tamaño: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  
                  {/* Vista previa */}
                  {previewUrl && (
                    <div className="mt-4">
                      {selectedFile.type.startsWith('image/') ? (
                        <img 
                          src={previewUrl} 
                          alt="Vista previa" 
                          className="max-w-xs max-h-48 object-contain border rounded"
                        />
                      ) : (
                        <div className="flex items-center p-3 bg-white border rounded">
                          <div className="w-12 h-12 bg-red-100 rounded flex items-center justify-center mr-3">
                            <span className="text-red-600 font-bold text-xs">PDF</span>
                          </div>
                          <span className="text-gray-700">{selectedFile.name}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Nota opcional */}
          {selectedPayment && selectedFile && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-navy mb-4">
                3. Nota adicional (opcional)
              </h2>
              <Input
                label="Comentarios o notas sobre el pago"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej: Pago realizado el 15 de octubre, transferencia desde Banco X"
                className="w-full"
              />
            </div>
          )}

          {/* Resumen y envío */}
          {selectedPayment && selectedFile && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-navy mb-4">
                4. Resumen
              </h2>
              
              {selectedPaymentData && selectedProperty && (
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <h3 className="font-semibold mb-2">Pago seleccionado:</h3>
                  <p><strong>Período:</strong> {formatMonth(selectedPaymentData.mes)}</p>
                  <p><strong>Propiedad:</strong> {selectedProperty.coto} - {selectedProperty.calle} #{selectedProperty.numero}</p>
                  <p><strong>Monto:</strong> ${selectedPaymentData.monto.toLocaleString()} MXN</p>
                  <p><strong>Comprobante:</strong> {selectedFile.name}</p>
                  {note && <p><strong>Nota:</strong> {note}</p>}
                </div>
              )}

              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <h4 className="font-semibold text-blue-900 mb-2">¿Qué sucede después?</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Tu comprobante será enviado al área de validación</li>
                  <li>• Recibirás una notificación cuando sea revisado</li>
                  <li>• El proceso de validación toma 1-2 días hábiles</li>
                  <li>• Puedes revisar el estado en tu historial de pagos</li>
                </ul>
              </div>

              {message && (
                <div className={`p-4 rounded-lg mb-4 ${
                  message.includes('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                }`}>
                  {message}
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full"
              >
                <UploadIcon size={20} className="mr-2" />
                Enviar Comprobante para Validación
              </Button>
            </div>
          )}
        </form>
      )}
    </div>
  )
}

export default UploadReceipt
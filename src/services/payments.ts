import { PaymentItem, Property, Settings } from '../models/types'
import { storage, STORAGE_KEYS } from './storage'

export const paymentsService = {
  getPayments(): PaymentItem[] {
    return storage.get<PaymentItem[]>(STORAGE_KEYS.PAYMENTS) || []
  },

  getPaymentsByUser(userId: string): PaymentItem[] {
    const payments = this.getPayments()
    const users = storage.get<any[]>(STORAGE_KEYS.USERS) || []
    const user = users.find((u: any) => u.id === userId)
    
    if (!user || !user.propiedades) return []

    const userPropertyIds = user.propiedades.map((p: Property) => p.id)
    return payments.filter(payment => userPropertyIds.includes(payment.propertyId))
  },

  getPaymentById(id: string): PaymentItem | null {
    const payments = this.getPayments()
    return payments.find(p => p.id === id) || null
  },

  updatePayment(updatedPayment: PaymentItem): void {
    const payments = this.getPayments()
    const index = payments.findIndex(p => p.id === updatedPayment.id)
    if (index !== -1) {
      payments[index] = updatedPayment
      storage.set(STORAGE_KEYS.PAYMENTS, payments)
    }
  },

  generatePaymentReference(propertyId: string, mes: string): string {
    const settings = storage.get<Settings>(STORAGE_KEYS.SETTINGS)
    const properties = storage.get<Property[]>(STORAGE_KEYS.PROPERTIES) || []
    const property = properties.find(p => p.id === propertyId)
    
    if (!settings || !property) return `MANT-${mes}`

    const template = settings.nomenclatura
    return template
      .replace('{coto}', property.coto.replace(' ', ''))
      .replace('{calle}', property.calle)
      .replace('{numero}', property.numero)
      .replace('{mes}', mes)
  },

  getPaymentInstructions(paymentId: string): { reference: string; account: string; amount: number } | null {
    const payment = this.getPaymentById(paymentId)
    if (!payment) return null

    const reference = this.generatePaymentReference(payment.propertyId, payment.mes)
    
    return {
      reference,
      account: '012345678901234567', // Cuenta ficticia
      amount: payment.monto
    }
  },

  getPendingPayments(userId: string): PaymentItem[] {
    return this.getPaymentsByUser(userId).filter(p => 
      p.estado === 'PENDIENTE' || p.estado === 'EN_VALIDACION'
    )
  },

  getOverduePayments(userId: string): PaymentItem[] {
    const now = new Date()
    return this.getPaymentsByUser(userId).filter(p => 
      p.estado === 'PENDIENTE' && new Date(p.fechaLimite) < now
    )
  }
}
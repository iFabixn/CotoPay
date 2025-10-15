import { User, Property, PaymentItem, Settings, Ticket } from '../models/types'
import { storage, STORAGE_KEYS } from './storage'

export const seedService = {
  initializeData(): void {
    // Solo inicializar si no hay datos
    if (!storage.get(STORAGE_KEYS.USERS)) {
      this.createUsers()
    }
    if (!storage.get(STORAGE_KEYS.PAYMENTS)) {
      this.createPayments()
    }
    if (!storage.get(STORAGE_KEYS.SETTINGS)) {
      this.createSettings()
    }
    if (!storage.get(STORAGE_KEYS.TICKETS)) {
      this.createTickets()
    }
  },

  createUsers(): void {
    const properties: Property[] = [
      {
        id: 'prop-1',
        coto: 'Coto A',
        calle: 'Robles',
        numero: '123',
        cuotaMensual: 3500,
        activa: true
      },
      {
        id: 'prop-2',
        coto: 'Coto A',
        calle: 'Cedros',
        numero: '456',
        cuotaMensual: 4200,
        activa: true
      }
    ]

    const users: User[] = [
      {
        id: 'admin-1',
        nombre: 'Administrador CotoPay',
        email: 'admin@cotopay.mx',
        telefonoE164: '+52551234567',
        whatsappOptIn: true,
        role: 'ADMIN',
        propiedades: [],
        notifEmail: true,
        notifWhatsApp: true
      },
      {
        id: 'user-1',
        nombre: 'Juan Pérez',
        email: 'vecino@cotopay.mx',
        telefonoE164: '+52559876543',
        whatsappOptIn: true,
        role: 'USER',
        propiedades: properties,
        notifEmail: true,
        notifWhatsApp: true
      }
    ]

    storage.set(STORAGE_KEYS.USERS, users)
    storage.set(STORAGE_KEYS.PROPERTIES, properties)
  },

  createPayments(): void {
    const now = new Date()
    const payments: PaymentItem[] = []

    // Crear pagos para los últimos 3 meses y próximos 2
    for (let i = -3; i <= 2; i++) {
      const paymentDate = new Date(now.getFullYear(), now.getMonth() + i, 1)
      const month = paymentDate.toISOString().substring(0, 7) // "2025-10"
      
      // Fecha límite: día 15 del mes
      const limitDate = new Date(paymentDate.getFullYear(), paymentDate.getMonth(), 15)
      
      // Propiedad 1
      payments.push({
        id: `payment-prop1-${month}`,
        propertyId: 'prop-1',
        mes: month,
        monto: 3500,
        fechaLimite: limitDate.toISOString(),
        estado: i < -1 ? 'PAGADO' : i === -1 ? 'EN_VALIDACION' : 'PENDIENTE',
        notas: i === -1 ? 'Comprobante en revisión' : undefined,
        reciboAprobadoId: i < -1 ? `receipt-${Math.random()}` : undefined
      })

      // Propiedad 2
      payments.push({
        id: `payment-prop2-${month}`,
        propertyId: 'prop-2',
        mes: month,
        monto: 4200,
        fechaLimite: limitDate.toISOString(),
        estado: i < 0 ? 'PAGADO' : 'PENDIENTE',
        reciboAprobadoId: i < 0 ? `receipt-${Math.random()}` : undefined
      })
    }

    storage.set(STORAGE_KEYS.PAYMENTS, payments)
  },

  createSettings(): void {
    const settings: Settings = {
      recargoMoraPct: 0.05, // 5% mensual
      horaRecordatorio: '09:00',
      diasRecordatorio: [-1, 0, 3], // 1 día antes, día de vencimiento, 3 días después
      nomenclatura: 'MANT-{coto}-{calle}-{numero}-{mes}',
      correoFromName: 'CotoPay Notificaciones',
      whatsappEnabled: true,
      emailEnabled: true
    }

    storage.set(STORAGE_KEYS.SETTINGS, settings)
  },

  createTickets(): void {
    const tickets: Ticket[] = [
      {
        id: 'ticket-1',
        userId: 'user-1',
        asunto: 'Problema con subida de comprobante',
        estado: 'ABIERTO',
        creadoEn: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        mensajes: [
          {
            autor: 'USER',
            texto: 'No puedo subir el comprobante de pago del mes pasado. El archivo es un PDF de 2MB.',
            fecha: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            autor: 'ADMIN',
            texto: 'Hola Juan, estamos revisando el problema. ¿Puedes intentar con un archivo PNG o JPG?',
            fecha: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
          }
        ]
      }
    ]

    storage.set(STORAGE_KEYS.TICKETS, tickets)
  },

  resetData(): void {
    storage.clear()
    this.initializeData()
  }
}
import { User, Settings } from '../models/types'
import { storage, STORAGE_KEYS } from './storage'

interface NotificationTemplate {
  type: string
  subject: string
  emailTemplate: string
  whatsappTemplate: string
}

interface NotificationLog {
  id: string
  userId: string
  type: string
  channel: 'email' | 'whatsapp'
  message: string
  sentAt: string
  status: 'sent' | 'failed'
}

export const notificationsService = {
  templates: {
    recordatorio: {
      type: 'recordatorio',
      subject: 'Recordatorio de Pago - CotoPay',
      emailTemplate: `
Estimado/a \{\{nombre\}\},

Este es un recordatorio de que su cuota de mantenimiento correspondiente al mes de \{\{mes\}\} está próxima a vencer.

Detalles del pago:
- Período: \{\{mes\}\}
- Monto: $\{\{monto\}\} MXN
- Fecha límite: \{\{fechaLimite\}\}
- Propiedad: \{\{propiedad\}\}

Para realizar su pago, puede:
1. Realizar transferencia bancaria a la cuenta indicada
2. Subir su comprobante a través de CotoPay
3. Contactar al administrador para otras opciones

Referencia de pago: \{\{referencia\}\}

Atentamente,
Equipo CotoPay
      `,
      whatsappTemplate: `
🏠 *CotoPay - Recordatorio de Pago*

Hola \{\{nombre\}\},

Su cuota de \{\{mes\}\} por $\{\{monto\}\} vence el \{\{fechaLimite\}\}.

Propiedad: \{\{propiedad\}\}
Referencia: \{\{referencia\}\}

Suba su comprobante en: cotopay.com
      `
    },
    
    acreditado: {
      type: 'acreditado',
      subject: 'Pago Acreditado - CotoPay',
      emailTemplate: `
Estimado/a \{\{nombre\}\},

Nos complace informarle que su pago ha sido validado y acreditado exitosamente.

Detalles del pago:
- Período: \{\{mes\}\}
- Monto: $\{\{monto\}\} MXN
- Fecha de validación: \{\{fechaValidacion\}\}
- Propiedad: \{\{propiedad\}\}

Su estado de cuenta se ha actualizado automáticamente.

Atentamente,
Equipo CotoPay
      `,
      whatsappTemplate: `
✅ *Pago Acreditado*

\{\{nombre\}\}, su pago de \{\{mes\}\} por $\{\{monto\}\} ha sido validado exitosamente.

Gracias por mantener sus pagos al día 😊
      `
    },
    
    rechazado: {
      type: 'rechazado',
      subject: 'Comprobante Rechazado - CotoPay',
      emailTemplate: `
Estimado/a \{\{nombre\}\},

Lamentamos informarle que su comprobante de pago ha sido rechazado por el siguiente motivo:

\{\{motivoRechazo\}\}

Detalles del pago:
- Período: \{\{mes\}\}
- Monto: $\{\{monto\}\} MXN
- Propiedad: \{\{propiedad\}\}

Por favor, verifique la información y vuelva a subir su comprobante.

Atentamente,
Equipo CotoPay
      `,
      whatsappTemplate: `
❌ *Comprobante Rechazado*

\{\{nombre\}\}, su comprobante de \{\{mes\}\} fue rechazado.

Motivo: \{\{motivoRechazo\}\}

Por favor suba un nuevo comprobante en cotopay.com
      `
    },
    
    abono: {
      type: 'abono',
      subject: 'Abono Procesado - CotoPay',
      emailTemplate: `
Estimado/a \{\{nombre\}\},

Se ha procesado un abono a su cuenta por el monto de $\{\{montoAbono\}\} MXN.

Detalles:
- Período: \{\{mes\}\}
- Abono: $\{\{montoAbono\}\} MXN
- Saldo pendiente: $\{\{saldoPendiente\}\} MXN
- Propiedad: \{\{propiedad\}\}

Atentamente,
Equipo CotoPay
      `,
      whatsappTemplate: `
💰 *Abono Procesado*

\{\{nombre\}\}, se procesó su abono de $\{\{montoAbono\}\} para \{\{mes\}\}.

Saldo pendiente: $\{\{saldoPendiente\}\}
      `
    }
  } as { [key: string]: NotificationTemplate },

  async sendNotification(
    userId: string, 
    templateType: string, 
    variables: { [key: string]: any },
    channels: ('email' | 'whatsapp')[] = ['email', 'whatsapp']
  ): Promise<void> {
    const user = this.getUser(userId)
    const settings = this.getSettings()
    const template = this.templates[templateType]
    
    if (!user || !template) return

    const logs: NotificationLog[] = []

    // Enviar por email
    if (channels.includes('email') && user.notifEmail && settings.emailEnabled) {
      const message = this.replaceVariables(template.emailTemplate, { ...variables, nombre: user.nombre })
      const log = await this.sendEmail(user, template.subject, message)
      logs.push(log)
    }

    // Enviar por WhatsApp
    if (channels.includes('whatsapp') && user.notifWhatsApp && user.whatsappOptIn && settings.whatsappEnabled) {
      const message = this.replaceVariables(template.whatsappTemplate, { ...variables, nombre: user.nombre })
      const log = await this.sendWhatsApp(user, message)
      logs.push(log)
    }

    // Guardar logs
    this.saveLogs(logs)
  },

  replaceVariables(template: string, variables: { [key: string]: any }): string {
    let result = template
    Object.keys(variables).forEach(key => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g')
      result = result.replace(regex, variables[key] || '')
    })
    return result
  },

  async sendEmail(user: User, subject: string, message: string): Promise<NotificationLog> {
    // Simular envío de email
    await new Promise(resolve => setTimeout(resolve, 100))
    
    return {
      id: `email-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      type: 'email',
      channel: 'email',
      message: `To: ${user.email}\nSubject: ${subject}\n\n${message}`,
      sentAt: new Date().toISOString(),
      status: 'sent'
    }
  },

  async sendWhatsApp(user: User, message: string): Promise<NotificationLog> {
    // Simular envío de WhatsApp
    await new Promise(resolve => setTimeout(resolve, 100))
    
    return {
      id: `whatsapp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      type: 'whatsapp',
      channel: 'whatsapp',
      message: `To: ${user.telefonoE164}\n\n${message}`,
      sentAt: new Date().toISOString(),
      status: 'sent'
    }
  },

  getUser(userId: string): User | null {
    const users = storage.get<User[]>(STORAGE_KEYS.USERS) || []
    return users.find(u => u.id === userId) || null
  },

  getSettings(): Settings {
    return storage.get<Settings>(STORAGE_KEYS.SETTINGS) || {
      recargoMoraPct: 0.05,
      horaRecordatorio: '09:00',
      diasRecordatorio: [-1, 0, 3],
      nomenclatura: 'MANT-{coto}-{calle}-{numero}-{mes}',
      correoFromName: 'CotoPay Notificaciones',
      whatsappEnabled: true,
      emailEnabled: true
    }
  },

  saveLogs(logs: NotificationLog[]): void {
    const existingLogs = storage.get<NotificationLog[]>('cotopay.notificationLogs') || []
    existingLogs.push(...logs)
    storage.set('cotopay.notificationLogs', existingLogs)
  },

  getLogs(userId?: string): NotificationLog[] {
    const logs = storage.get<NotificationLog[]>('cotopay.notificationLogs') || []
    return userId ? logs.filter(log => log.userId === userId) : logs
  },

  getRecentLogs(userId: string, limit: number = 10): NotificationLog[] {
    return this.getLogs(userId)
      .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime())
      .slice(0, limit)
  },

  previewNotification(templateType: string, variables: { [key: string]: any }): { email: string; whatsapp: string } | null {
    const template = this.templates[templateType]
    if (!template) return null

    return {
      email: this.replaceVariables(template.emailTemplate, variables),
      whatsapp: this.replaceVariables(template.whatsappTemplate, variables)
    }
  }
}
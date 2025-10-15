import { Receipt, ValidationTask } from '../models/types'
import { storage, STORAGE_KEYS } from './storage'
import { paymentsService } from './payments'

export const receiptsService = {
  getReceipts(): Receipt[] {
    return storage.get<Receipt[]>(STORAGE_KEYS.RECEIPTS) || []
  },

  addReceipt(receipt: Receipt): void {
    const receipts = this.getReceipts()
    receipts.push(receipt)
    storage.set(STORAGE_KEYS.RECEIPTS, receipts)
  },

  getReceiptById(id: string): Receipt | null {
    const receipts = this.getReceipts()
    return receipts.find(r => r.id === id) || null
  },

  async uploadReceipt(file: File, paymentId: string, note?: string): Promise<Receipt> {
    // Convertir archivo a data URL
    const dataUrl = await this.fileToDataUrl(file)
    
    const receipt: Receipt = {
      id: `receipt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      paymentId,
      filename: file.name,
      uploadedAt: new Date().toISOString(),
      note,
      url: dataUrl
    }

    // Guardar recibo
    this.addReceipt(receipt)

    // Crear tarea de validación
    this.createValidationTask(receipt, paymentId)

    // Actualizar estado del pago
    const payment = paymentsService.getPaymentById(paymentId)
    if (payment) {
      payment.estado = 'EN_VALIDACION'
      payment.notas = 'Comprobante enviado para validación'
      paymentsService.updatePayment(payment)
    }

    return receipt
  },

  fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  },

  createValidationTask(receipt: Receipt, paymentId: string): void {
    const tasks = storage.get<ValidationTask[]>(STORAGE_KEYS.VALIDATION_TASKS) || []
    
    // Obtener userId del pago
    const payments = paymentsService.getPayments()
    const payment = payments.find(p => p.id === paymentId)
    const users = storage.get<any[]>(STORAGE_KEYS.USERS) || []
    const user = users.find(u => u.propiedades?.some((p: any) => p.id === payment?.propertyId))

    const task: ValidationTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      receiptId: receipt.id,
      paymentId,
      userId: user?.id || '',
      submittedAt: receipt.uploadedAt,
      estado: 'PENDIENTE'
    }

    tasks.push(task)
    storage.set(STORAGE_KEYS.VALIDATION_TASKS, tasks)
  },

  getReceiptsByPayment(paymentId: string): Receipt[] {
    const receipts = this.getReceipts()
    return receipts.filter(r => r.paymentId === paymentId)
  },

  deleteReceipt(receiptId: string): void {
    const receipts = this.getReceipts().filter(r => r.id !== receiptId)
    storage.set(STORAGE_KEYS.RECEIPTS, receipts)
  }
}
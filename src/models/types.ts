export type Role = 'USER' | 'ADMIN' | 'VALIDATOR' | 'AUDITOR';

export interface Property {
  id: string;
  coto: string;        // Ej. "Coto A"
  calle: string;       // Ej. "Robles"
  numero: string;      // Ej. "123"
  cuotaMensual: number;
  activa: boolean;
}

export type PaymentStatus = 'PENDIENTE' | 'EN_VALIDACION' | 'PAGADO' | 'RECHAZADO' | 'ABONO';

export interface PaymentItem {
  id: string;
  propertyId: string;
  mes: string;         // "2025-10"
  monto: number;
  fechaLimite: string; // ISO
  estado: PaymentStatus;
  notas?: string;
  reciboAprobadoId?: string; // id del comprobante aprobado
  saldoPendiente?: number;   // si hay abonos
}

export interface Receipt {
  id: string;
  paymentId: string;
  filename: string;
  uploadedAt: string;
  note?: string;
  url?: string; // blob local / data URL
}

export interface User {
  id: string;
  nombre: string;
  email: string;
  telefonoE164?: string; // +52...
  whatsappOptIn: boolean;
  role: Role;
  propiedades: Property[];
  // Preferencias
  notifEmail: boolean;
  notifWhatsApp: boolean;
  // Campos adicionales para administración
  activo?: boolean;
  fechaRegistro?: string;
  ultimoAcceso?: string;
  privacyPolicyAccepted?: boolean;
  privacyPolicyDate?: string;
}

export interface ValidationTask {
  id: string;
  receiptId: string;
  paymentId: string;
  userId: string;
  submittedAt: string;
  estado: 'PENDIENTE' | 'RESUELTO';
  decision?: 'APROBADO' | 'RECHAZADO' | 'ABONO';
  motivoRechazo?: string;
  montoAbono?: number;
  decididoPor?: string; // adminId
  decididoEn?: string;  // ISO
}

export interface ReportKPI {
  mes: string;
  esperado: number;
  recibido: number;
  morosidad: number; // porcentaje 0-1
}

export interface Settings {
  recargoMoraPct: number; // % mensual
  horaRecordatorio: string; // "09:00"
  diasRecordatorio: number[]; // [-1, 0, +3]
  nomenclatura: string; // "MANT-{coto}-{calle}-{numero}-{mes}"
  correoFromName: string;
  whatsappEnabled: boolean;
  emailEnabled: boolean;
}

export interface Ticket {
  id: string;
  userId: string;
  asunto: string;
  estado: 'ABIERTO' | 'EN_PROCESO' | 'CERRADO';
  creadoEn: string;
  mensajes: { autor: 'USER' | 'ADMIN'; texto: string; fecha: string }[];
}
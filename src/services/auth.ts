import { User } from '../models/types'
import { storage, STORAGE_KEYS } from './storage'

interface Session {
  user: User
  token: string
  expiresAt: string
}

export const authService = {
  // Inicializar usuarios por defecto si no existen
  initializeDefaultUsers(): void {
    const existingUsers = storage.get<User[]>(STORAGE_KEYS.USERS) || []
    
    // Si no hay usuarios, crear los usuarios por defecto
    if (existingUsers.length === 0) {
      const defaultUsers: User[] = [
        {
          id: 'admin-default-001',
          nombre: 'Administrador Principal',
          email: 'admin@cotopay.mx',
          telefonoE164: '+52 55 1234 5678',
          role: 'ADMIN',
          propiedades: [],
          notifEmail: true,
          notifWhatsApp: false,
          whatsappOptIn: false,
          activo: true,
          fechaRegistro: new Date('2024-01-15').toISOString(),
          ultimoAcceso: new Date().toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date().toISOString()
        },
        {
          id: 'user-001',
          nombre: 'María Elena Rodríguez',
          email: 'maria.rodriguez@cotopay.mx',
          telefonoE164: '+52 55 9876 5432',
          role: 'USER',
          propiedades: [
            {
              id: 'prop-001',
              coto: 'Coto 1',
              calle: 'Calle de las Flores',
              numero: 'Casa 123',
              cuotaMensual: 1800,
              activa: true
            }
          ],
          notifEmail: true,
          notifWhatsApp: true,
          whatsappOptIn: true,
          activo: true,
          fechaRegistro: new Date('2024-02-10').toISOString(),
          ultimoAcceso: new Date('2025-10-11').toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date('2024-02-10').toISOString()
        },
        {
          id: 'user-002',
          nombre: 'Carlos Alberto Mendoza',
          email: 'carlos.mendoza@gmail.com',
          telefonoE164: '+52 55 5555 1234',
          role: 'USER',
          propiedades: [
            {
              id: 'prop-002',
              coto: 'Coto 2',
              calle: 'Avenida Principal',
              numero: 'Casa 456',
              cuotaMensual: 2200,
              activa: true
            },
            {
              id: 'prop-003',
              coto: 'Coto 1',
              calle: 'Calle Segunda',
              numero: 'Departamento 78',
              cuotaMensual: 1600,
              activa: true
            }
          ],
          notifEmail: true,
          notifWhatsApp: false,
          whatsappOptIn: false,
          activo: true,
          fechaRegistro: new Date('2024-03-05').toISOString(),
          ultimoAcceso: new Date('2025-10-10').toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date('2024-03-05').toISOString()
        },
        {
          id: 'user-003',
          nombre: 'Ana Patricia Vázquez',
          email: 'ana.vazquez@hotmail.com',
          telefonoE164: '+52 55 7777 8888',
          role: 'USER',
          propiedades: [
            {
              id: 'prop-004',
              coto: 'Coto 3',
              calle: 'Privada Los Pinos',
              numero: 'Villa 12',
              cuotaMensual: 2800,
              activa: true
            }
          ],
          notifEmail: true,
          notifWhatsApp: true,
          whatsappOptIn: true,
          activo: true,
          fechaRegistro: new Date('2024-01-20').toISOString(),
          ultimoAcceso: new Date('2025-10-12').toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date('2024-01-20').toISOString()
        },
        {
          id: 'user-004',
          nombre: 'Roberto Silva Morales',
          email: 'roberto.silva@outlook.com',
          telefonoE164: '+52 55 3333 9999',
          role: 'USER',
          propiedades: [
            {
              id: 'prop-005',
              coto: 'Coto 2',
              calle: 'Calle del Bosque',
              numero: 'Casa 89',
              cuotaMensual: 1950,
              activa: true
            }
          ],
          notifEmail: false,
          notifWhatsApp: true,
          whatsappOptIn: true,
          activo: true,
          fechaRegistro: new Date('2024-04-12').toISOString(),
          ultimoAcceso: new Date('2025-10-08').toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date('2024-04-12').toISOString()
        },
        {
          id: 'user-005',
          nombre: 'Sofía Hernández López',
          email: 'sofia.hernandez@yahoo.com',
          telefonoE164: '+52 55 4444 2222',
          role: 'USER',
          propiedades: [
            {
              id: 'prop-006',
              coto: 'Coto 1',
              calle: 'Calle de los Álamos',
              numero: 'Townhouse 34',
              cuotaMensual: 2100,
              activa: true
            }
          ],
          notifEmail: true,
          notifWhatsApp: true,
          whatsappOptIn: true,
          activo: true,
          fechaRegistro: new Date('2024-05-18').toISOString(),
          ultimoAcceso: new Date('2025-10-11').toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date('2024-05-18').toISOString()
        },
        {
          id: 'user-006',
          nombre: 'Fernando García Ruiz',
          email: 'fernando.garcia@gmail.com',
          telefonoE164: '+52 55 6666 7777',
          role: 'USER',
          propiedades: [
            {
              id: 'prop-007',
              coto: 'Coto 3',
              calle: 'Boulevard Central',
              numero: 'Penthouse 5',
              cuotaMensual: 3500,
              activa: true
            }
          ],
          notifEmail: true,
          notifWhatsApp: false,
          whatsappOptIn: false,
          activo: true,
          fechaRegistro: new Date('2024-06-25').toISOString(),
          ultimoAcceso: new Date('2025-10-09').toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date('2024-06-25').toISOString()
        },
        {
          id: 'user-007',
          nombre: 'Alejandra Moreno Castillo',
          email: 'ale.moreno@icloud.com',
          telefonoE164: '+52 55 8888 1111',
          role: 'USER',
          propiedades: [
            {
              id: 'prop-008',
              coto: 'Coto 2',
              calle: 'Calle de la Paz',
              numero: 'Casa 67',
              cuotaMensual: 1750,
              activa: true
            }
          ],
          notifEmail: true,
          notifWhatsApp: true,
          whatsappOptIn: true,
          activo: true,
          fechaRegistro: new Date('2024-07-08').toISOString(),
          ultimoAcceso: new Date('2025-10-12').toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date('2024-07-08').toISOString()
        },
        {
          id: 'user-008',
          nombre: 'Diego Ramírez Soto',
          email: 'diego.ramirez@empresa.com.mx',
          telefonoE164: '+52 55 2222 5555',
          role: 'USER',
          propiedades: [
            {
              id: 'prop-009',
              coto: 'Coto 1',
              calle: 'Calle Norte',
              numero: 'Casa 145',
              cuotaMensual: 1650,
              activa: true
            }
          ],
          notifEmail: false,
          notifWhatsApp: true,
          whatsappOptIn: true,
          activo: true,
          fechaRegistro: new Date('2024-08-14').toISOString(),
          ultimoAcceso: new Date('2025-10-10').toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date('2024-08-14').toISOString()
        },
        {
          id: 'user-009',
          nombre: 'Gabriela Torres Jiménez',
          email: 'gaby.torres@universidad.edu.mx',
          telefonoE164: '+52 55 9999 3333',
          role: 'USER',
          propiedades: [
            {
              id: 'prop-010',
              coto: 'Coto 3',
              calle: 'Calle Sur',
              numero: 'Estudio 22',
              cuotaMensual: 1400,
              activa: true
            }
          ],
          notifEmail: true,
          notifWhatsApp: true,
          whatsappOptIn: true,
          activo: true,
          fechaRegistro: new Date('2024-09-03').toISOString(),
          ultimoAcceso: new Date('2025-10-11').toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date('2024-09-03').toISOString()
        },
        {
          id: 'user-010',
          nombre: 'Luis Miguel Peña',
          email: 'luismiguel.pena@tech.com',
          telefonoE164: '+52 55 1111 6666',
          role: 'USER',
          propiedades: [
            {
              id: 'prop-011',
              coto: 'Coto 2',
              calle: 'Calle Oriente',
              numero: 'Loft 8',
              cuotaMensual: 2400,
              activa: true
            }
          ],
          notifEmail: true,
          notifWhatsApp: false,
          whatsappOptIn: false,
          activo: true,
          fechaRegistro: new Date('2024-10-01').toISOString(),
          ultimoAcceso: new Date('2025-10-12').toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date('2024-10-01').toISOString()
        },
        // Usuario inactivo para mostrar variedad
        {
          id: 'user-011',
          nombre: 'Carmen Delgado Ruiz',
          email: 'carmen.delgado@ejemplo.com',
          telefonoE164: '+52 55 0000 1234',
          role: 'USER',
          propiedades: [
            {
              id: 'prop-012',
              coto: 'Coto 1',
              calle: 'Calle Poniente',
              numero: 'Casa 99',
              cuotaMensual: 1700,
              activa: false
            }
          ],
          notifEmail: false,
          notifWhatsApp: false,
          whatsappOptIn: false,
          activo: false,
          fechaRegistro: new Date('2024-03-15').toISOString(),
          ultimoAcceso: new Date('2025-08-20').toISOString(),
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date('2024-03-15').toISOString()
        }
      ]
      
      storage.set(STORAGE_KEYS.USERS, defaultUsers)
    } else {
      // Verificar si existe el admin, si no, agregarlo
      const adminExists = existingUsers.some(user => user.email === 'admin@cotopay.mx')
      if (!adminExists) {
        const adminUser: User = {
          id: 'admin-default-001',
          nombre: 'Administrador Principal',
          email: 'admin@cotopay.mx',
          telefonoE164: '+52 55 1234 5678',
          role: 'ADMIN',
          propiedades: [],
          notifEmail: true,
          notifWhatsApp: false,
          whatsappOptIn: false,
          activo: true,
          fechaRegistro: new Date().toISOString(),
          ultimoAcceso: '',
          privacyPolicyAccepted: true,
          privacyPolicyDate: new Date().toISOString()
        }
        
        existingUsers.push(adminUser)
        storage.set(STORAGE_KEYS.USERS, existingUsers)
      }
    }
  },

  // Resetear todos los datos a valores por defecto (para casos de emergencia)
  resetToDefaults(): void {
    // Limpiar localStorage
    storage.clear()
    
    // Reinicializar usuarios por defecto
    this.initializeDefaultUsers()
  },

  async login(email: string, password: string): Promise<{ user: User; token: string } | null> {
    const users = storage.get<User[]>(STORAGE_KEYS.USERS) || []
    const user = users.find(u => u.email === email)
    
    if (!user) {
      throw new Error('Usuario no encontrado')
    }
    
    // Verificación de contraseña mock
    const validCredentials = [
      { email: 'admin@cotopay.mx', password: 'Admin123!' },
      { email: 'vecino@cotopay.mx', password: 'Vecino123!' }
    ]
    
    const isValidCredential = validCredentials.some(
      cred => cred.email === email && cred.password === password
    )
    
    if (!isValidCredential) {
      throw new Error('Credenciales incorrectas')
    }
    
    const token = this.generateToken()
    const session: Session = {
      user,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 horas
    }
    
    storage.set(STORAGE_KEYS.SESSION, session)
    
    return { user, token }
  },

  logout(): void {
    storage.remove(STORAGE_KEYS.SESSION)
  },

  getSession(): Session | null {
    const session = storage.get<Session>(STORAGE_KEYS.SESSION)
    
    if (!session) {
      return null
    }
    
    // Verificar si la sesión expiró
    if (new Date() > new Date(session.expiresAt)) {
      this.logout()
      return null
    }
    
    return session
  },

  isAuthenticated(): boolean {
    return this.getSession() !== null
  },

  getCurrentUser(): User | null {
    const session = this.getSession()
    return session?.user || null
  },

  requireRole(requiredRole: 'USER' | 'ADMIN'): boolean {
    const user = this.getCurrentUser()
    return user?.role === requiredRole || false
  },

  generateToken(): string {
    return Math.random().toString(36).substr(2, 16)
  },

  getAllUsers(): User[] {
    return storage.get<User[]>(STORAGE_KEYS.USERS) || []
  },

  updateUsers(users: User[]): void {
    storage.set(STORAGE_KEYS.USERS, users)
  },

  activateInvite(token: string): Promise<{ success: boolean; message: string }> {
    return new Promise((resolve, reject) => {
      // Mock de activación por enlace
      if (token.startsWith('invite-')) {
        resolve({ success: true, message: 'Usuario activado exitosamente' })
      } else {
        reject(new Error('Token de invitación inválido'))
      }
    })
  }
}
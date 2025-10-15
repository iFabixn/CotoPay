// Servicio de almacenamiento local
export const storage = {
  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch (error) {
      console.error('Error reading from localStorage:', error)
      return null
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error('Error writing to localStorage:', error)
    }
  },

  remove(key: string): void {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('Error removing from localStorage:', error)
    }
  },

  clear(): void {
    try {
      localStorage.clear()
    } catch (error) {
      console.error('Error clearing localStorage:', error)
    }
  }
}

// Claves de almacenamiento
export const STORAGE_KEYS = {
  SESSION: 'cotopay.session',
  USERS: 'cotopay.users',
  PAYMENTS: 'cotopay.payments',
  RECEIPTS: 'cotopay.receipts',
  VALIDATION_TASKS: 'cotopay.validationTasks',
  SETTINGS: 'cotopay.settings',
  TICKETS: 'cotopay.tickets',
  PROPERTIES: 'cotopay.properties'
} as const
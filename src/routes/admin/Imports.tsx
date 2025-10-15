import React, { useState, useRef } from 'react'
import { Card, Button, Modal } from '../../components/UI'
import { 
  UploadIcon,
  CheckCircleIcon,
  XMarkIcon,
  UserIcon,
  ClipboardIcon
} from '../../components/UI/Icons'

interface ImportedUser {
  nombre: string
  email: string
  telefono: string
  propiedad: string
  cuotaMensual: number
  errors: string[]
  isValid: boolean
}

const AdminImports: React.FC = () => {
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [importedData, setImportedData] = useState<ImportedUser[]>([])
  const [showPreview, setShowPreview] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [importComplete, setImportComplete] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Plantilla de datos de ejemplo para el Excel
  const templateData = [
    {
      nombre: 'Juan Pérez',
      email: 'juan.perez@email.com',
      telefono: '+52 55 1234-5678',
      propiedad: 'Casa A-1',
      cuotaMensual: 2500
    },
    {
      nombre: 'María González',
      email: 'maria.gonzalez@email.com',
      telefono: '+52 55 9876-5432',
      propiedad: 'Depto B-15',
      cuotaMensual: 2800
    },
    {
      nombre: 'Carlos Rodríguez',
      email: 'carlos.rodriguez@email.com',
      telefono: '+52 55 5555-0000',
      propiedad: 'Casa C-7',
      cuotaMensual: 2500
    }
  ]

  const downloadTemplate = () => {
    // Simular descarga de plantilla Excel
    const csvContent = [
      'nombre,email,telefono,propiedad,cuotaMensual',
      ...templateData.map(row => 
        `${row.nombre},${row.email},${row.telefono},${row.propiedad},${row.cuotaMensual}`
      )
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'plantilla_vecinos_cotopay.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      const selectedFile = files[0]
      if (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.xlsx') || selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile)
      } else {
        alert('Por favor selecciona un archivo Excel (.xlsx) o CSV (.csv)')
      }
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      setFile(files[0])
    }
  }

  const validateUser = (user: any): ImportedUser => {
    const errors: string[] = []
    
    if (!user.nombre || user.nombre.trim().length < 2) {
      errors.push('Nombre debe tener al menos 2 caracteres')
    }
    
    if (!user.email || !/\S+@\S+\.\S+/.test(user.email)) {
      errors.push('Email no válido')
    }
    
    if (!user.telefono || user.telefono.length < 10) {
      errors.push('Teléfono debe tener al menos 10 dígitos')
    }
    
    if (!user.propiedad || user.propiedad.trim().length < 1) {
      errors.push('Propiedad es requerida')
    }
    
    if (!user.cuotaMensual || isNaN(user.cuotaMensual) || user.cuotaMensual <= 0) {
      errors.push('Cuota mensual debe ser un número mayor a 0')
    }

    return {
      nombre: user.nombre || '',
      email: user.email || '',
      telefono: user.telefono || '',
      propiedad: user.propiedad || '',
      cuotaMensual: parseFloat(user.cuotaMensual) || 0,
      errors,
      isValid: errors.length === 0
    }
  }

  const processFile = async () => {
    if (!file) return

    setIsProcessing(true)
    
    // Simular procesamiento de archivo
    setTimeout(() => {
      // Datos de prueba simulando lectura del archivo
      const mockData = [
        {
          nombre: 'Ana Martínez',
          email: 'ana.martinez@email.com',
          telefono: '+52 55 1111-2222',
          propiedad: 'Casa D-3',
          cuotaMensual: 2500
        },
        {
          nombre: 'Roberto Silva',
          email: 'roberto.silva@email.com',
          telefono: '+52 55 3333-4444',
          propiedad: 'Depto E-8',
          cuotaMensual: 2800
        },
        {
          nombre: 'Invalid User', // Este tendrá errores
          email: 'invalid-email',
          telefono: '123',
          propiedad: '',
          cuotaMensual: -100
        },
        {
          nombre: 'Laura Jiménez',
          email: 'laura.jimenez@email.com',
          telefono: '+52 55 5555-6666',
          propiedad: 'Casa F-12',
          cuotaMensual: 2500
        }
      ]

      const processedData = mockData.map(validateUser)
      setImportedData(processedData)
      setIsProcessing(false)
      setShowPreview(true)
    }, 2000)
  }

  const confirmImport = () => {
    const validUsers = importedData.filter(user => user.isValid)
    
    // Simular importación
    console.log('Importando usuarios:', validUsers)
    
    setShowPreview(false)
    setImportComplete(true)
    setFile(null)
    setImportedData([])
    
    setTimeout(() => {
      setImportComplete(false)
    }, 3000)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const validCount = importedData.filter(user => user.isValid).length
  const invalidCount = importedData.filter(user => !user.isValid).length

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-6">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <UploadIcon className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-navy flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-navy truncate">Importar Vecinos</h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 truncate">Importa vecinos masivamente desde Excel</p>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {importComplete && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <CheckCircleIcon className="w-6 h-6 text-green-600" />
          <div>
            <h3 className="font-semibold text-green-800">¡Importación Completada!</h3>
            <p className="text-sm text-green-600">Los vecinos han sido importados exitosamente al sistema.</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Guía de Proceso */}
        <Card className="p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-4">
            <ClipboardIcon className="w-6 h-6 text-navy" />
            <h2 className="text-lg font-bold text-navy">Proceso de Importación</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">1</div>
              <h3 className="font-semibold text-blue-800 mb-1">Descargar Plantilla</h3>
              <p className="text-sm text-blue-600">Descarga la plantilla Excel con el formato correcto</p>
            </div>
            
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="w-8 h-8 bg-yellow-600 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">2</div>
              <h3 className="font-semibold text-yellow-800 mb-1">Llenar Datos</h3>
              <p className="text-sm text-yellow-600">Completa la información de todos los vecinos</p>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold">3</div>
              <h3 className="font-semibold text-green-800 mb-1">Subir Archivo</h3>
              <p className="text-sm text-green-600">Sube el archivo y revisa antes de importar</p>
            </div>
          </div>
        </Card>

        {/* Paso 1: Descargar Plantilla */}
        <Card className="p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-4">
            <ClipboardIcon className="w-6 h-6 text-navy" />
            <h2 className="text-lg font-bold text-navy">Paso 1: Descargar Plantilla</h2>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <h3 className="font-semibold text-gray-800 mb-2">La plantilla incluye las siguientes columnas:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-sm">
              <div className="bg-white p-2 rounded border">
                <strong className="text-navy">nombre</strong>
                <p className="text-gray-600 text-xs">Nombre completo</p>
              </div>
              <div className="bg-white p-2 rounded border">
                <strong className="text-navy">email</strong>
                <p className="text-gray-600 text-xs">Correo electrónico</p>
              </div>
              <div className="bg-white p-2 rounded border">
                <strong className="text-navy">telefono</strong>
                <p className="text-gray-600 text-xs">Número de teléfono</p>
              </div>
              <div className="bg-white p-2 rounded border">
                <strong className="text-navy">propiedad</strong>
                <p className="text-gray-600 text-xs">Casa o departamento</p>
              </div>
              <div className="bg-white p-2 rounded border">
                <strong className="text-navy">cuotaMensual</strong>
                <p className="text-gray-600 text-xs">Cuota en pesos</p>
              </div>
            </div>
          </div>
          
          <Button onClick={downloadTemplate} className="flex items-center gap-2">
            <ClipboardIcon className="w-4 h-4" />
            Descargar Plantilla Excel
          </Button>
        </Card>

        {/* Paso 2: Subir Archivo */}
        <Card className="p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-4">
            <UploadIcon className="w-6 h-6 text-navy" />
            <h2 className="text-lg font-bold text-navy">Paso 2: Subir Archivo Completado</h2>
          </div>
          
          {!file ? (
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragging 
                  ? 'border-navy bg-blue-50' 
                  : 'border-gray-300 hover:border-navy hover:bg-gray-50'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <UploadIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-700 mb-2">
                Arrastra tu archivo aquí o haz clic para seleccionar
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Formatos aceptados: .xlsx, .csv (máximo 5MB)
              </p>
              <Button 
                onClick={() => fileInputRef.current?.click()} 
                variant="secondary"
              >
                Seleccionar Archivo
              </Button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".xlsx,.csv"
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircleIcon className="w-5 h-5 text-green-600" />
                <div className="flex-1">
                  <p className="font-medium text-green-800">{file.name}</p>
                  <p className="text-sm text-green-600">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <Button 
                  variant="secondary" 
                  size="sm"
                  onClick={() => setFile(null)}
                >
                  <XMarkIcon className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  onClick={processFile}
                  disabled={isProcessing}
                  className="flex-1"
                >
                  {isProcessing ? 'Procesando...' : 'Procesar Archivo'}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Modal de Vista Previa */}
      <Modal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        title="Vista Previa de Importación"
        size="xl"
      >
        <div className="p-4">
          {/* Resumen */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="w-5 h-5 text-green-600" />
                <div>
                  <p className="font-semibold text-green-800">{validCount} Válidos</p>
                  <p className="text-sm text-green-600">Listos para importar</p>
                </div>
              </div>
            </div>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <XMarkIcon className="w-5 h-5 text-red-600" />
                <div>
                  <p className="font-semibold text-red-800">{invalidCount} Con Errores</p>
                  <p className="text-sm text-red-600">Requieren corrección</p>
                </div>
              </div>
            </div>
          </div>

          {/* Lista de Usuarios */}
          <div className="max-h-96 overflow-y-auto space-y-2">
            {importedData.map((user, index) => (
              <div 
                key={index}
                className={`p-3 rounded-lg border ${
                  user.isValid 
                    ? 'border-green-200 bg-green-50' 
                    : 'border-red-200 bg-red-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <UserIcon className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="font-medium text-gray-800">{user.nombre}</p>
                      <p className="text-sm text-gray-600">{user.email} • {user.propiedad}</p>
                      <p className="text-sm text-gray-600">{formatCurrency(user.cuotaMensual)}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    {user.isValid ? (
                      <CheckCircleIcon className="w-5 h-5 text-green-600" />
                    ) : (
                      <XMarkIcon className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                </div>
                
                {!user.isValid && (
                  <div className="mt-2 space-y-1">
                    {user.errors.map((error, errorIndex) => (
                      <div key={errorIndex} className="flex items-center gap-2 text-xs text-red-600">
                        <XMarkIcon className="w-3 h-3" />
                        {error}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Acciones */}
          <div className="mt-6 flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowPreview(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={confirmImport}
              disabled={validCount === 0}
              className="flex-1"
            >
              Importar {validCount} Vecinos Válidos
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default AdminImports
import React, { useCallback, useState } from 'react'
import { UploadIcon } from './Icons'

interface FileDropzoneProps {
  onFileSelect: (file: File) => void
  accept?: string
  maxSize?: number // en MB
  className?: string
}

const FileDropzone: React.FC<FileDropzoneProps> = ({
  onFileSelect,
  accept = '.png,.jpg,.jpeg,.pdf',
  maxSize = 5,
  className = ''
}) => {
  const [isDragOver, setIsDragOver] = useState(false)
  const [error, setError] = useState('')

  const validateFile = (file: File): boolean => {
    setError('')

    // Validar tamaño
    const maxSizeBytes = maxSize * 1024 * 1024
    if (file.size > maxSizeBytes) {
      setError(`El archivo no debe superar ${maxSize}MB`)
      return false
    }

    // Validar tipo
    const allowedTypes = ['image/png', 'image/jpg', 'image/jpeg', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
      setError('Solo se permiten archivos PNG, JPG y PDF')
      return false
    }

    return true
  }

  const handleFileSelect = (file: File) => {
    if (validateFile(file)) {
      onFileSelect(file)
    }
  }

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }, [onFileSelect])

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  return (
    <div className={className}>
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer
          ${isDragOver 
            ? 'border-navy bg-navy bg-opacity-5' 
            : 'border-gray-300 hover:border-navy'
          }
        `}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <UploadIcon size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Arrastra tu comprobante aquí
        </h3>
        <p className="text-gray-600 mb-4">
          o haz clic para seleccionar un archivo
        </p>
        <p className="text-sm text-gray-500">
          PNG, JPG o PDF (máximo {maxSize}MB)
        </p>
        
        <input
          id="file-input"
          type="file"
          accept={accept}
          onChange={onInputChange}
          className="hidden"
        />
      </div>
      
      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}

export default FileDropzone
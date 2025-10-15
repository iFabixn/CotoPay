import { useState, useEffect } from 'react'
import { User } from '../../models/types'
import { authService } from '../../services/auth'
import { Button, Card, Input, Select, Modal } from '../../components/UI'
import { UsersIcon, PlusIcon, EyeIcon, PencilIcon, TrashIcon, SearchIcon, UserIcon, EnvelopeIcon, PhoneIcon, XMarkIcon, CheckCircleIcon } from '../../components/UI/Icons'

interface NewUserForm {
  nombre: string
  email: string
  telefonoE164: string
  propiedadesStr: string[] // Array de strings para simplificar
  role: 'USER' | 'ADMIN'
  activo: boolean
  notifEmail: boolean
  notifWhatsApp: boolean
  whatsappOptIn: boolean
}

// Helper para convertir User a formato de edición
interface EditableUser extends Omit<User, 'propiedades'> {
  propiedadesStr: string[]
}

export function AdminUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [newUser, setNewUser] = useState<NewUserForm>({
    nombre: '',
    email: '',
    telefonoE164: '',
    propiedadesStr: [],
    role: 'USER',
    activo: true,
    notifEmail: true,
    notifWhatsApp: true,
    whatsappOptIn: false
  })
  const [editingUser, setEditingUser] = useState<EditableUser | null>(null)
  const [newProperty, setNewProperty] = useState('')

  useEffect(() => {
    loadUsers()
  }, [])

  useEffect(() => {
    filterUsers()
  }, [users, searchTerm, filterRole, filterStatus])

  const loadUsers = () => {
    const allUsers = authService.getAllUsers()
    setUsers(allUsers)
  }

  const filterUsers = () => {
    let filtered = users

    // Filtrar por búsqueda
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.propiedades?.some(prop => 
          (typeof prop === 'string' ? prop : `${prop.coto} ${prop.calle} ${prop.numero}`)
            .toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }

    // Filtrar por rol
    if (filterRole !== 'all') {
      filtered = filtered.filter(user => user.role === filterRole)
    }

    // Filtrar por estado
    if (filterStatus !== 'all') {
      const isActive = filterStatus === 'active'
      filtered = filtered.filter(user => user.activo === isActive)
    }

    setFilteredUsers(filtered)
  }

  const handleCreateUser = () => {
    if (!newUser.nombre || !newUser.email) return

    const user: User = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      nombre: newUser.nombre,
      email: newUser.email,
      telefonoE164: newUser.telefonoE164,
      role: newUser.role,
      propiedades: newUser.propiedadesStr.map(prop => ({
        id: `prop-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        coto: prop.split(' - ')[0] || '',
        calle: prop.split(' - ')[1] || '',
        numero: prop.split(' - ')[2] || '',
        cuotaMensual: 1500,
        activa: true
      })),
      notifEmail: newUser.notifEmail,
      notifWhatsApp: newUser.notifWhatsApp,
      whatsappOptIn: newUser.whatsappOptIn,
      activo: newUser.activo,
      fechaRegistro: new Date().toISOString(),
      ultimoAcceso: '',
      privacyPolicyAccepted: false,
      privacyPolicyDate: ''
    }

    const updatedUsers = [...users, user]
    authService.updateUsers(updatedUsers)
    setUsers(updatedUsers)
    
    // Reset form
    setNewUser({
      nombre: '',
      email: '',
      telefonoE164: '',
      propiedadesStr: [],
      role: 'USER',
      activo: true,
      notifEmail: true,
      notifWhatsApp: true,
      whatsappOptIn: false
    })
    setShowCreateModal(false)
  }

  const handleEditUser = () => {
    if (!editingUser) return

    const updatedUser: User = {
      ...editingUser,
      propiedades: editingUser.propiedadesStr.map(prop => ({
        id: `prop-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        coto: prop.split(' - ')[0] || '',
        calle: prop.split(' - ')[1] || '',
        numero: prop.split(' - ')[2] || '',
        cuotaMensual: 1500,
        activa: true
      }))
    }

    const updatedUsers = users.map(user => 
      user.id === editingUser.id ? updatedUser : user
    )
    authService.updateUsers(updatedUsers)
    setUsers(updatedUsers)
    setShowEditModal(false)
    setEditingUser(null)
  }

  const handleDeleteUser = (userId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
      const updatedUsers = users.filter(user => user.id !== userId)
      authService.updateUsers(updatedUsers)
      setUsers(updatedUsers)
    }
  }

  const handleToggleUserStatus = (userId: string) => {
    const updatedUsers = users.map(user => 
      user.id === userId ? { ...user, activo: !user.activo } : user
    )
    authService.updateUsers(updatedUsers)
    setUsers(updatedUsers)
  }

  const handleViewUser = (user: User) => {
    setSelectedUser(user)
    setShowViewModal(true)
  }

  const handleEditUserClick = (user: User) => {
    const editableUser: EditableUser = {
      ...user,
      propiedadesStr: user.propiedades?.map(prop => 
        typeof prop === 'string' ? prop : `${prop.coto} - ${prop.calle} - ${prop.numero}`
      ) || []
    }
    setEditingUser(editableUser)
    setShowEditModal(true)
  }

  const addProperty = (properties: string[], setProperties: (props: string[]) => void) => {
    if (newProperty.trim() && !properties.includes(newProperty.trim())) {
      setProperties([...properties, newProperty.trim()])
      setNewProperty('')
    }
  }

  const removeProperty = (index: number, properties: string[], setProperties: (props: string[]) => void) => {
    const updated = properties.filter((_, i) => i !== index)
    setProperties(updated)
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Nunca'
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (user: User) => {
    return user.activo ? (
      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Activo</span>
    ) : (
      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Inactivo</span>
    )
  }

  const getRoleBadge = (role: string) => {
    return role === 'ADMIN' ? (
      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Admin</span>
    ) : (
      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">Usuario</span>
    )
  }

  const getPropertiesDisplay = (user: User) => {
    if (!user.propiedades || user.propiedades.length === 0) {
      return <span className="text-gray-400 text-sm">Sin propiedades</span>
    }

    const displayProps = user.propiedades.slice(0, 2).map((prop, index) => (
      <div key={index} className="text-sm bg-gray-100 px-2 py-1 rounded">
        {typeof prop === 'string' ? prop : `${prop.coto} - ${prop.calle} - ${prop.numero}`}
      </div>
    ))

    return (
      <div className="max-w-xs">
        <div className="space-y-1">
          {displayProps}
          {user.propiedades.length > 2 && (
            <div className="text-xs text-gray-500">
              +{user.propiedades.length - 2} más
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3 sm:space-y-4 md:space-y-6 w-full min-w-0 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <UsersIcon className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-navy flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-navy truncate">Gestión de Usuarios</h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 truncate">Administra usuarios y asigna propiedades</p>
          </div>
        </div>
        <Button 
          onClick={() => setShowCreateModal(true)}
          className="w-full sm:w-auto flex items-center justify-center flex-shrink-0"
        >
          <PlusIcon className="w-4 h-4 mr-2" />
          Nuevo Usuario
        </Button>
      </div>

      {/* Filtros */}
      <Card className="p-3 sm:p-4">
        <div className="space-y-3 sm:space-y-4">
          <div className="relative">
            <SearchIcon className="w-4 h-4 sm:w-5 sm:h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Buscar usuarios..."
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              className="pl-10 text-sm sm:text-base"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <Select
              value={filterRole}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterRole(e.target.value)}
              className="text-sm sm:text-base"
            >
              <option value="all">Todos</option>
              <option value="USER">Usuario</option>
              <option value="ADMIN">Admin</option>
            </Select>
            <Select
              value={filterStatus}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterStatus(e.target.value)}
              className="text-sm sm:text-base"
            >
              <option value="all">Estados</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Lista de usuarios - Responsive */}
      <div className="space-y-3 sm:space-y-4 w-full min-w-0">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-semibold text-navy truncate">
            Usuarios ({filteredUsers.length})
          </h2>
        </div>

        {filteredUsers.length === 0 ? (
          <Card className="p-8">
            <div className="text-center">
              <UsersIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No se encontraron usuarios</p>
            </div>
          </Card>
        ) : (
          <div className="space-y-2 sm:space-y-3">
            {filteredUsers.map((user) => (
              <Card key={user.id} className="p-3 sm:p-4 hover:shadow-md transition-shadow w-full">
                <div className="space-y-2 sm:space-y-3">
                  {/* Fila superior: Avatar, nombre y badges */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                      <UserIcon className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-navy truncate text-sm sm:text-base">{user.nombre}</h3>
                        <p className="text-xs text-gray-500">ID: {user.id.slice(-8)}</p>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-1 sm:gap-2 flex-shrink-0">
                      {getRoleBadge(user.role)}
                      {getStatusBadge(user)}
                    </div>
                  </div>

                  {/* Información de contacto */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <EnvelopeIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-xs sm:text-sm text-gray-700 truncate min-w-0">{user.email}</span>
                    </div>
                    {user.telefonoE164 && (
                      <div className="flex items-center gap-2">
                        <PhoneIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                        <span className="text-xs sm:text-sm text-gray-700">{user.telefonoE164}</span>
                      </div>
                    )}
                  </div>

                  {/* Propiedades */}
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Propiedades:</div>
                    <div className="min-w-0">
                      {getPropertiesDisplay(user)}
                    </div>
                  </div>

                  {/* Último acceso */}
                  <div className="text-xs text-gray-500">
                    Último acceso: {formatDate(user.ultimoAcceso)}
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-100">
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleViewUser(user)}
                        className="flex items-center justify-center text-xs sm:text-sm"
                      >
                        <EyeIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        Ver
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleEditUserClick(user)}
                        className="flex items-center justify-center text-xs sm:text-sm"
                      >
                        <PencilIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleToggleUserStatus(user.id)}
                        className={`flex items-center justify-center text-xs sm:text-sm ${user.activo ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'}`}
                        title={user.activo ? 'Desactivar usuario (No podrá acceder al sistema)' : 'Activar usuario (Permitir acceso al sistema)'}
                      >
                        {user.activo ? (
                          <>
                            <XMarkIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                            Desactivar
                          </>
                        ) : (
                          <>
                            <CheckCircleIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                            Activar
                          </>
                        )}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-red-600 hover:text-red-700 flex items-center justify-center text-xs sm:text-sm"
                        title="Eliminar usuario permanentemente"
                      >
                        <TrashIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        Eliminar
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal Crear Usuario */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Crear Nuevo Usuario"
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Input
              label="Nombre completo"
              value={newUser.nombre}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                setNewUser({ ...newUser, nombre: e.target.value })
              }
              placeholder="Nombre del usuario"
            />
            <Input
              label="Email"
              type="email"
              value={newUser.email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                setNewUser({ ...newUser, email: e.target.value })
              }
              placeholder="email@ejemplo.com"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Teléfono (formato internacional)"
              value={newUser.telefonoE164}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                setNewUser({ ...newUser, telefonoE164: e.target.value })
              }
              placeholder="+52 55 1234 5678"
            />
            <Select
              label="Rol"
              value={newUser.role}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => 
                setNewUser({ ...newUser, role: e.target.value as 'USER' | 'ADMIN' })
              }
            >
              <option value="USER">Usuario</option>
              <option value="ADMIN">Administrador</option>
            </Select>
          </div>

          {/* Propiedades */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Propiedades
            </label>
            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  value={newProperty}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProperty(e.target.value)}
                  placeholder="Ej: Coto 1 - Calle A - Casa 123"
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={() => addProperty(newUser.propiedadesStr, (props) => 
                    setNewUser({ ...newUser, propiedadesStr: props })
                  )}
                  variant="secondary"
                  className="w-full sm:w-auto"
                >
                  Agregar
                </Button>
              </div>
              {newUser.propiedadesStr.length > 0 && (
                <div className="space-y-2">
                  {newUser.propiedadesStr.map((prop: string, index: number) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded gap-2">
                      <span className="text-sm flex-1 min-w-0 truncate">{prop}</span>
                      <Button
                        type="button"
                        onClick={() => removeProperty(index, newUser.propiedadesStr, (props) =>
                          setNewUser({ ...newUser, propiedadesStr: props })
                        )}
                        variant="secondary"
                        size="sm"
                        className="text-red-600 flex-shrink-0"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="userActive"
                checked={newUser.activo}
                onChange={(e) => setNewUser({ ...newUser, activo: e.target.checked })}
                className="rounded border-gray-300"
              />
              <label htmlFor="userActive" className="text-sm font-medium text-gray-700">
                Usuario activo
              </label>
            </div>
            
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="notifEmail"
                checked={newUser.notifEmail}
                onChange={(e) => setNewUser({ ...newUser, notifEmail: e.target.checked })}
                className="rounded border-gray-300"
              />
              <label htmlFor="notifEmail" className="text-sm font-medium text-gray-700">
                Notificaciones por email
              </label>
            </div>
            
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="notifWhatsApp"
                checked={newUser.notifWhatsApp}
                onChange={(e) => setNewUser({ ...newUser, notifWhatsApp: e.target.checked })}
                className="rounded border-gray-300"
              />
              <label htmlFor="notifWhatsApp" className="text-sm font-medium text-gray-700">
                Notificaciones por WhatsApp
              </label>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <Button 
              variant="secondary" 
              onClick={() => setShowCreateModal(false)}
              className="w-full sm:w-auto order-2 sm:order-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCreateUser}
              disabled={!newUser.nombre || !newUser.email}
              className="w-full sm:w-auto order-1 sm:order-2"
            >
              Crear Usuario
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal Ver Usuario */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Detalles del Usuario"
        size="lg"
      >
        {selectedUser && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <p className="font-medium">{selectedUser.nombre}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <p className="text-sm break-all">{selectedUser.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                <p>{selectedUser.telefonoE164 || 'No proporcionado'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                <div>{getRoleBadge(selectedUser.role)}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <div>{getStatusBadge(selectedUser)}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Registro</label>
                <p className="text-sm">{formatDate(selectedUser.fechaRegistro)}</p>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Propiedades</label>
              {selectedUser.propiedades && selectedUser.propiedades.length > 0 ? (
                <div className="space-y-2">
                  {selectedUser.propiedades.map((prop, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded text-sm">
                      {typeof prop === 'string' ? prop : `${prop.coto} - ${prop.calle} - ${prop.numero}`}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No tiene propiedades asignadas</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notificaciones Email</label>
                <p className="text-sm">{selectedUser.notifEmail ? 'Habilitadas' : 'Deshabilitadas'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notificaciones WhatsApp</label>
                <p className="text-sm">{selectedUser.notifWhatsApp ? 'Habilitadas' : 'Deshabilitadas'}</p>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button 
                variant="secondary" 
                onClick={() => setShowViewModal(false)}
                className="w-full sm:w-auto"
              >
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Editar Usuario */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Editar Usuario"
        size="lg"
      >
        {editingUser && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nombre completo"
                value={editingUser.nombre}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setEditingUser({ ...editingUser, nombre: e.target.value })
                }
              />
              <Input
                label="Email"
                type="email"
                value={editingUser.email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setEditingUser({ ...editingUser, email: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Teléfono"
                value={editingUser.telefonoE164}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setEditingUser({ ...editingUser, telefonoE164: e.target.value })
                }
              />
              <Select
                label="Rol"
                value={editingUser.role}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => 
                  setEditingUser({ ...editingUser, role: e.target.value as 'USER' | 'ADMIN' })
                }
              >
                <option value="USER">Usuario</option>
                <option value="ADMIN">Administrador</option>
              </Select>
            </div>

            {/* Propiedades */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Propiedades
              </label>
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    value={newProperty}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProperty(e.target.value)}
                    placeholder="Ej: Coto 1 - Calle A - Casa 123"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    onClick={() => addProperty(editingUser.propiedadesStr || [], (props) => 
                      setEditingUser({ ...editingUser, propiedadesStr: props })
                    )}
                    variant="secondary"
                    className="w-full sm:w-auto"
                  >
                    Agregar
                  </Button>
                </div>
                {editingUser.propiedadesStr && editingUser.propiedadesStr.length > 0 && (
                  <div className="space-y-1">
                    {editingUser.propiedadesStr.map((prop: string, index: number) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                        <span className="text-sm flex-1 mr-2">{prop}</span>
                        <Button
                          type="button"
                          onClick={() => removeProperty(index, editingUser.propiedadesStr || [], (props) =>
                            setEditingUser({ ...editingUser, propiedadesStr: props })
                          )}
                          variant="secondary"
                          size="sm"
                          className="text-red-600 flex-shrink-0"
                        >
                          Eliminar
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="editUserActive"
                checked={editingUser.activo}
                onChange={(e) => setEditingUser({ ...editingUser, activo: e.target.checked })}
                className="rounded border-gray-300"
              />
              <label htmlFor="editUserActive" className="text-sm font-medium text-gray-700">
                Usuario activo
              </label>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
              <Button 
                variant="secondary" 
                onClick={() => setShowEditModal(false)}
                className="w-full sm:w-auto order-2 sm:order-1"
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleEditUser}
                className="w-full sm:w-auto order-1 sm:order-2"
              >
                Guardar Cambios
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default AdminUsers
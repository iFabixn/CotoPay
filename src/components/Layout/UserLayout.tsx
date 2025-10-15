import React, { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { 
  HomeIcon, 
  CreditCardIcon, 
  ClipboardIcon, 
  UserIcon, 
  HelpCircleIcon,
  MenuIcon,
  CloseIcon
} from '../UI/Icons'

const UserLayout: React.FC = () => {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navigation = [
    { name: 'Dashboard', href: '/u', icon: HomeIcon },
    { name: 'Pagos', href: '/u/payments', icon: CreditCardIcon },
    { name: 'Historial', href: '/u/history', icon: ClipboardIcon },
    { name: 'Perfil', href: '/u/profile', icon: UserIcon },
    { name: 'Ayuda', href: '/u/help', icon: HelpCircleIcon },
  ]

  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="min-h-screen bg-light">
      {/* Header */}
      <header className="bg-navy shadow-lg sticky top-0 z-40">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              {/* Hamburger menu for mobile */}
              <button
                className="md:hidden p-2 rounded-md text-white hover:bg-navy-700 focus:outline-none focus:bg-navy-700 mr-3"
                onClick={() => setSidebarOpen(true)}
                aria-label="Abrir menú"
              >
                <MenuIcon size={24} />
              </button>
              <h1 className="text-xl sm:text-2xl font-bold text-gold">CotoPay</h1>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <span className="text-white text-sm sm:text-base hidden sm:block">
                Bienvenido, {user?.nombre}
              </span>
              <span className="text-white text-sm sm:hidden">
                {user?.nombre?.split(' ')[0]}
              </span>
              <button
                onClick={logout}
                className="bg-gold hover:bg-gold-700 text-navy px-3 py-2 sm:px-4 rounded-lg font-semibold transition-colors text-sm sm:text-base"
              >
                Salir
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 z-50 md:hidden"
            onClick={closeSidebar}
          >
            <div className="absolute inset-0 bg-black opacity-50"></div>
          </div>
        )}

        {/* Sidebar */}
        <nav className={`
          fixed md:relative inset-y-0 left-0 z-50 md:z-auto
          w-64 bg-white shadow-lg 
          transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
          md:translate-x-0 transition-transform duration-300 ease-in-out
          md:flex md:flex-col
          ${sidebarOpen ? 'min-h-screen' : 'md:min-h-screen'}
        `}>
          {/* Mobile sidebar header */}
          <div className="md:hidden flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-navy">Menú</h2>
            <button
              className="p-2 rounded-md text-gray-600 hover:bg-gray-100 focus:outline-none focus:bg-gray-100"
              onClick={closeSidebar}
              aria-label="Cerrar menú"
            >
              <CloseIcon size={20} />
            </button>
          </div>

          <div className="flex-1 p-4 pt-4 md:pt-4">
            <ul className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.name}>
                    <Link
                      to={item.href}
                      onClick={closeSidebar}
                      className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                        location.pathname === item.href
                          ? 'bg-navy text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon size={20} />
                      <span className="text-sm sm:text-base">{item.name}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </nav>

        {/* Main content */}
        <main className="flex-1 p-4 sm:p-6 md:ml-0">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default UserLayout
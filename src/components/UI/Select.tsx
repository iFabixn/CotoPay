import React from 'react'

interface SelectProps {
  children: React.ReactNode
  className?: string
  label?: string
  [key: string]: any
}

export const Select = ({ children, className = "", label, ...props }: SelectProps) => (
  <div>
    {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
    <select className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-navy ${className}`} {...props}>
      {children}
    </select>
  </div>
)

export default Select
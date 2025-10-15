import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  [key: string]: any
}

export const Card = ({ children, className = "", ...props }: CardProps) => (
  <div className={`bg-white rounded-lg shadow p-3 sm:p-4 md:p-6 w-full min-w-0 overflow-hidden ${className}`} {...props}>
    {children}
  </div>
)

export default Card
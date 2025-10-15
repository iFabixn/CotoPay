interface TextAreaProps {
  className?: string
  label?: string
  [key: string]: any
}

export const TextArea = ({ className = "", label, ...props }: TextAreaProps) => (
  <div>
    {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
    <textarea className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-navy ${className}`} {...props} />
  </div>
)

export default TextArea
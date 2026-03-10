import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react"
import { useEffect } from "react"

const getPositionStyles = (position: ToasterToast["position"]) => {
  switch(position) {
    case 'top-right': return { top: '1rem', right: '1rem' }
    case 'top-center': return { top: '1rem', left: '50%', transform: 'translateX(-50%)' }
    case 'top-left': return { top: '1rem', left: '1rem' }
    case 'bottom-right': return { bottom: '1rem', right: '1rem' }
    case 'bottom-center': return { bottom: '1rem', left: '50%', transform: 'translateX(-50%)' }
    case 'bottom-left': return { bottom: '1rem', left: '1rem' }
    default: return { top: '1rem', right: '1rem' }
  }
}

// Componente individual para cada Toast
const ToastItem = ({ id, title, description, action, variant = "default", duration = 3000, position, dismiss }) => {
  // Mover el useEffect aquí, dentro de un componente estable
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => dismiss(id), duration)
      return () => clearTimeout(timer)
    }
  }, [id, duration, dismiss])

  const toastVariants = {
    success: {
      bg: "bg-green-50",
      border: "border-green-500",
      text: "text-green-800",
      icon: <CheckCircle2 className="h-5 w-5 text-green-500" />
    },
    danger: {
      bg: "bg-red-50",
      border: "border-red-500",
      text: "text-red-800",
      icon: <AlertCircle className="h-5 w-5 text-red-500" />
    },
    warning: {
      bg: "bg-yellow-50",
      border: "border-yellow-500",
      text: "text-yellow-800",
      icon: <AlertTriangle className="h-5 w-5 text-yellow-500" />
    },
    info: {
      bg: "bg-blue-50",
      border: "border-blue-500",
      text: "text-blue-800",
      icon: <Info className="h-5 w-5 text-blue-500" />
    },
    default: {
      bg: "bg-white",
      border: "border-gray-200",
      text: "text-gray-800",
      icon: <Info className="h-5 w-5 text-gray-500" />
    }
  }

  

  const variantStyles = toastVariants[variant] || toastVariants.default

  return (
    <Toast 
      className={`${variantStyles.bg} ${variantStyles.border} ${variantStyles.text} w-auto max-w-xs shadow-lg rounded-md p-4 z-[100]`}
      style={{
        position: 'fixed',
        ...getPositionStyles(position || 'top-right')
      }}
    >
      <div className="flex items-start gap-3 w-full">
        <div className="mt-0.5 flex-shrink-0">
          {variantStyles.icon}
        </div>
        <div className="grid flex-1 gap-1">
          {title && <ToastTitle>{title}</ToastTitle>}
          {description && (
            <ToastDescription>{description}</ToastDescription>
          )}
        </div>
        {action}
        <ToastClose className="text-gray-500 hover:text-gray-700">
          <X className="h-4 w-4" />
        </ToastClose>
      </div>
    </Toast>
  )
}

export function Toaster() {
  const { toasts, dismiss } = useToast()

  return (
    <ToastProvider>
      {toasts.map((toast) => (
        <ToastItem 
          key={toast.id} 
          {...toast}
          dismiss={dismiss}
        />
      ))}
      <ToastViewport className="top-4 right-4" />
    </ToastProvider>
  )
}
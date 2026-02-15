'use client'

import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ToastProps {
  message: string
  type?: 'success' | 'error' | 'info'
  onClose: () => void
}

export function Toast({ message, type = 'info', onClose }: ToastProps) {
  return (
    <div className={cn(
      'fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 border-4 border-black shadow-brutal animate-in slide-in-from-bottom-2',
      type === 'success' && 'bg-green-400',
      type === 'error' && 'bg-red-400',
      type === 'info' && 'bg-accent'
    )}>
      <span className="font-medium text-black">{message}</span>
      <button 
        onClick={onClose}
        className="p-1 hover:bg-black/10 rounded transition-colors"
      >
        <X className="w-4 h-4 text-black" />
      </button>
    </div>
  )
}
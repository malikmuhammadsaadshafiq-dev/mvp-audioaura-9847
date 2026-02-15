'use client'

import { useState, useRef } from 'react'
import { Upload, FileJson } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileUploadProps {
  onFileLoaded: (data: any[]) => void
  onError: (msg: string) => void
}

export function FileUpload({ onFileLoaded, onError }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    if (file.size > 50 * 1024 * 1024) {
      onError('File too large. Max 50MB.')
      return
    }
    if (!file.name.endsWith('.json')) {
      onError('Please upload a JSON file')
      return
    }

    setLoading(true)
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string
        const data = JSON.parse(text)
        if (Array.isArray(data)) {
          onFileLoaded(data)
        } else if (Array.isArray(data.streaming_history)) {
          onFileLoaded(data.streaming_history)
        } else {
          onError('Invalid Spotify data format')
        }
      } catch (err) {
        onError('Failed to parse JSON')
      } finally {
        setLoading(false)
      }
    }
    reader.readAsText(file)
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFile(e.dataTransfer.files[0]) }}
      className={cn(
        'relative border-4 border-dashed border-black p-12 text-center transition-all cursor-pointer',
        dragActive ? 'bg-accent/20 border-accent' : 'bg-white hover:bg-cream',
        loading && 'opacity-50'
      )}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      <div className="flex flex-col items-center gap-4">
        {loading ? (
          <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <div className="p-4 bg-accent border-4 border-black shadow-brutal-sm">
              <Upload className="w-8 h-8 text-black" />
            </div>
            <div>
              <p className="font-bold text-lg uppercase tracking-wide">Drop Spotify JSON here</p>
              <p className="text-sm text-gray-600 mt-1">or click to browse</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
              <FileJson className="w-4 h-4" />
              <span>Supports: Streaming_History_Audio_*.json</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
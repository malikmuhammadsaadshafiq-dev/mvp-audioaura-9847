'use client'

export function SkeletonCard() {
  return (
    <div className="bg-white border-4 border-black p-6 shadow-brutal">
      <div className="h-6 w-1/3 skeleton mb-4" />
      <div className="space-y-2">
        <div className="h-4 w-full skeleton" />
        <div className="h-4 w-3/4 skeleton" />
        <div className="h-4 w-1/2 skeleton" />
      </div>
    </div>
  )
}
'use client'

import { useMemo } from 'react'

interface HeatmapProps {
  data: Array<{ ts: string; ms_played: number }>
}

export function Heatmap({ data }: HeatmapProps) {
  const heatmapData = useMemo(() => {
    const hours = Array(24).fill(0).map((_, i) => i)
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const grid = Array(7).fill(null).map(() => Array(24).fill(0))
    
    data.forEach(item => {
      const date = new Date(item.ts)
      const day = date.getDay()
      const hour = date.getHours()
      grid[day][hour] += item.ms_played
    })

    const maxVal = Math.max(...grid.flat())
    return { hours, days, grid, maxVal }
  }, [data])

  const getIntensity = (val: number) => {
    if (val === 0) return 'bg-gray-100'
    const intensity = val / heatmapData.maxVal
    if (intensity < 0.2) return 'bg-accent/20'
    if (intensity < 0.4) return 'bg-accent/40'
    if (intensity < 0.6) return 'bg-accent/60'
    if (intensity < 0.8) return 'bg-accent/80'
    return 'bg-accent'
  }

  return (
    <div className="bg-white border-4 border-black p-6 shadow-brutal overflow-x-auto">
      <h3 className="font-bold text-lg uppercase mb-4">Listening Heatmap</h3>
      <div className="min-w-[600px]">
        <div className="flex">
          <div className="w-12" />
          <div className="flex-1 grid grid-cols-24 gap-1">
            {heatmapData.hours.map(h => (
              <div key={h} className="text-xs text-center text-gray-500">
                {h % 3 === 0 ? h : ''}
              </div>
            ))}
          </div>
        </div>
        {heatmapData.days.map((day, dayIdx) => (
          <div key={day} className="flex items-center gap-1 mt-1">
            <div className="w-12 text-xs font-medium text-gray-600">{day}</div>
            <div className="flex-1 grid grid-cols-24 gap-1">
              {heatmapData.grid[dayIdx].map((val, hourIdx) => (
                <div
                  key={hourIdx}
                  className={`h-6 border border-black/10 ${getIntensity(val)}`}
                  title={`${day} ${hourIdx}:00 - ${Math.round(val / 60000)} min`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
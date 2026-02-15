'use client'

import { useMemo } from 'react'
import { formatDuration } from '@/lib/utils'

interface ArtistChartProps {
  data: Array<{ master_metadata_album_artist_name: string; ms_played: number }>
}

export function ArtistChart({ data }: ArtistChartProps) {
  const artists = useMemo(() => {
    const map = new Map<string, number>()
    data.forEach(item => {
      const artist = item.master_metadata_album_artist_name || 'Unknown Artist'
      map.set(artist, (map.get(artist) || 0) + item.ms_played)
    })
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
  }, [data])

  const maxVal = artists[0]?.[1] || 1

  return (
    <div className="bg-white border-4 border-black p-6 shadow-brutal">
      <h3 className="font-bold text-lg uppercase mb-4">Top Artists</h3>
      <div className="space-y-3">
        {artists.map(([artist, ms], idx) => (
          <div key={artist} className="flex items-center gap-3">
            <span className="w-6 text-sm font-bold text-gray-500">{idx + 1}</span>
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className="font-medium text-sm truncate max-w-[200px]">{artist}</span>
                <span className="text-sm text-gray-600">{formatDuration(ms)}</span>
              </div>
              <div className="h-3 bg-gray-100 border-2 border-black">
                <div 
                  className="h-full bg-accent transition-all duration-500"
                  style={{ width: `${(ms / maxVal) * 100}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
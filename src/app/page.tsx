'use client'

import { useState, useEffect, useMemo } from 'react'
import { 
  Music, 
  BarChart3, 
  Settings, 
  Trash2, 
  Search, 
  Download,
  Sparkles,
  Moon,
  Sun,
  User,
  Clock,
  Calendar
} from 'lucide-react'
import { FileUpload } from '@/components/FileUpload'
import { Heatmap } from '@/components/Heatmap'
import { ArtistChart } from '@/components/ArtistChart'
import { Toast } from '@/components/Toast'
import { SkeletonCard } from '@/components/SkeletonCard'
import { askAI } from '@/lib/ai'
import { cn, formatDuration, formatDate } from '@/lib/utils'

interface StreamRecord {
  ts: string
  master_metadata_track_name: string
  master_metadata_album_artist_name: string
  master_metadata_album_album_name: string
  ms_played: number
  platform: string
  spotify_track_uri: string
  reason_start: string
  reason_end: string
  shuffle: boolean
  skipped: boolean
  offline: boolean
}

const SAMPLE_DATA: StreamRecord[] = [
  { ts: '2024-03-15T14:23:45Z', master_metadata_track_name: 'Blinding Lights', master_metadata_album_artist_name: 'The Weeknd', master_metadata_album_album_name: 'After Hours', ms_played: 200040, platform: 'iOS', spotify_track_uri: 'spotify:track:0VjIjW4GlUfm5Mv8vyyLtU', reason_start: 'click', reason_end: 'trackdone', shuffle: false, skipped: false, offline: false },
  { ts: '2024-03-15T16:45:12Z', master_metadata_track_name: 'As It Was', master_metadata_album_artist_name: 'Harry Styles', master_metadata_album_album_name: "Harry's House", ms_played: 167000, platform: 'Web', spotify_track_uri: 'spotify:track:4Dvkj6JhhA12EX05fT7y2e', reason_start: 'trackdone', reason_end: 'trackdone', shuffle: true, skipped: false, offline: false },
  { ts: '2024-03-16T09:15:33Z', master_metadata_track_name: 'Anti-Hero', master_metadata_album_artist_name: 'Taylor Swift', master_metadata_album_album_name: 'Midnights', ms_played: 200000, platform: 'Android', spotify_track_uri: 'spotify:track:0V3wPSX9ygMnCmLmlTuXK0', reason_start: 'click', reason_end: 'trackdone', shuffle: false, skipped: false, offline: false },
  { ts: '2024-03-16T11:22:18Z', master_metadata_track_name: 'Rich Flex', master_metadata_album_artist_name: 'Drake', master_metadata_album_album_name: "Her Loss", ms_played: 245000, platform: 'iOS', spotify_track_uri: 'spotify:track:1bDbZmAqZnwx8F2K7d7hGt', reason_start: 'trackdone', reason_end: 'trackdone', shuffle: true, skipped: false, offline: false },
  { ts: '2024-03-17T20:05:44Z', master_metadata_track_name: 'Kill Bill', master_metadata_album_artist_name: 'SZA', master_metadata_album_album_name: 'SOS', ms_played: 153000, platform: 'Web', spotify_track_uri: 'spotify:track:1Qrg8KqiBpWz15hMwgf1xP', reason_start: 'click', reason_end: 'trackdone', shuffle: false, skipped: false, offline: false },
  { ts: '2024-03-18T07:30:12Z', master_metadata_track_name: 'Flowers', master_metadata_album_artist_name: 'Miley Cyrus', master_metadata_album_album_name: 'Endless Summer Vacation', ms_played: 180000, platform: 'iOS', spotify_track_uri: 'spotify:track:7xoUc6TtPi7RW8Wui1L3fJ', reason_start: 'trackdone', reason_end: 'trackdone', shuffle: true, skipped: false, offline: false },
  { ts: '2024-03-18T12:14:55Z', master_metadata_track_name: 'Seven', master_metadata_album_artist_name: 'Jung Kook', master_metadata_album_album_name: 'Seven', ms_played: 186000, platform: 'Android', spotify_track_uri: 'spotify:track:7FtA2DqDTCARdOWnmCEV5g', reason_start: 'click', reason_end: 'trackdone', shuffle: false, skipped: false, offline: false },
  { ts: '2024-03-19T15:45:22Z', master_metadata_track_name: 'Vampire', master_metadata_album_artist_name: 'Olivia Rodrigo', master_metadata_album_album_name: 'GUTS', ms_played: 219000, platform: 'Web', spotify_track_uri: 'spotify:track:1kuGVB7EU95pJObxwvfwKS', reason_start: 'trackdone', reason_end: 'trackdone', shuffle: true, skipped: false, offline: false },
  { ts: '2024-03-19T18:20:10Z', master_metadata_track_name: 'Cruel Summer', master_metadata_album_artist_name: 'Taylor Swift', master_metadata_album_album_name: 'Lover', ms_played: 178000, platform: 'iOS', spotify_track_uri: 'spotify:track:1BxfuPKGuaTgP7aM0Bbdwr', reason_start: 'click', reason_end: 'trackdone', shuffle: false, skipped: false, offline: false },
  { ts: '2024-03-20T21:10:33Z', master_metadata_track_name: 'Paint The Town Red', master_metadata_album_artist_name: 'Doja Cat', master_metadata_album_album_name: 'Scarlet', ms_played: 231000, platform: 'Web', spotify_track_uri: 'spotify:track:4iVioGmiiO7b4xMNTU5jZg', reason_start: 'trackdone', reason_end: 'trackdone', shuffle: true, skipped: false, offline: false },
  { ts: '2024-03-21T08:45:15Z', master_metadata_track_name: 'Sure Thing', master_metadata_album_artist_name: 'Miguel', master_metadata_album_album_name: 'All I Want Is You', ms_played: 195000, platform: 'Android', spotify_track_uri: 'spotify:track:0JXXNGljqupsJaZsgQN8vg', reason_start: 'click', reason_end: 'trackdone', shuffle: false, skipped: false, offline: false },
  { ts: '2024-03-21T14:22:48Z', master_metadata_track_name: 'Last Night', master_metadata_album_artist_name: 'Morgan Wallen', master_metadata_album_album_name: 'One Thing At A Time', ms_played: 163000, platform: 'iOS', spotify_track_uri: 'spotify:track:7K3BhSpAxZBznislvUMV3s', reason_start: 'trackdone', reason_end: 'trackdone', shuffle: true, skipped: false, offline: false },
]

export default function Home() {
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'settings'>('home')
  const [items, setItems] = useState<StreamRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'artist' | 'duration'>('date')
  const [darkMode, setDarkMode] = useState(false)
  const [userName, setUserName] = useState('Music Lover')
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error' | 'info'} | null>(null)
  const [aiInsights, setAiInsights] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem('audioaura_data')
    const savedDark = localStorage.getItem('audioaura_dark')
    const savedName = localStorage.getItem('audioaura_name')
    
    if (saved) {
      try {
        setItems(JSON.parse(saved))
      } catch {
        setItems(SAMPLE_DATA)
      }
    } else {
      setItems(SAMPLE_DATA)
    }
    
    if (savedDark) setDarkMode(savedDark === 'true')
    if (savedName) setUserName(savedName)
    
    const timer = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem('audioaura_data', JSON.stringify(items))
  }, [items])

  useEffect(() => {
    localStorage.setItem('audioaura_dark', String(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('audioaura_name', userName)
  }, [userName])

  const filteredItems = useMemo(() => {
    let filtered = items.filter(item => 
      item.master_metadata_track_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.master_metadata_album_artist_name?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    
    return filtered.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.ts).getTime() - new Date(a.ts).getTime()
      if (sortBy === 'artist') return (a.master_metadata_album_artist_name || '').localeCompare(b.master_metadata_album_artist_name || '')
      return b.ms_played - a.ms_played
    })
  }, [items, searchQuery, sortBy])

  const stats = useMemo(() => {
    const totalPlays = items.length
    const totalTime = items.reduce((acc, item) => acc + item.ms_played, 0)
    const uniqueArtists = new Set(items.map(i => i.master_metadata_album_artist_name)).size
    const uniqueTracks = new Set(items.map(i => i.master_metadata_track_name)).size
    const skippedCount = items.filter(i => i.skipped).length
    const skipRate = totalPlays > 0 ? Math.round((skippedCount / totalPlays) * 100) : 0
    
    return { totalPlays, totalTime, uniqueArtists, uniqueTracks, skipRate }
  }, [items])

  const handleFileLoaded = (data: any[]) => {
    const valid = data.filter(item => item.ts && item.master_metadata_track_name)
    setItems(prev => [...valid, ...prev])
    setToast({ message: `Loaded ${valid.length} records`, type: 'success' })
    setActiveTab('dashboard')
  }

  const handleDelete = (id: string) => {
    setItems(prev => prev.filter(i => i.spotify_track_uri + i.ts !== id))
    setShowDeleteConfirm(null)
    setToast({ message: 'Record deleted', type: 'info' })
  }

  const handleExport = () => {
    const dataStr = JSON.stringify(items, null, 2)
    navigator.clipboard.writeText(dataStr)
    setToast({ message: 'Data copied to clipboard', type: 'success' })
  }

  const generateInsights = async () => {
    if (items.length === 0) return
    setAiLoading(true)
    try {
      const prompt = `Analyze this Spotify listening data and provide personality insights, genre trends, and temporal patterns. Data summary: ${items.length} tracks, ${stats.uniqueArtists} unique artists, ${Math.round(stats.totalTime/3600000)} hours total. Recent artists: ${items.slice(0,5).map(i => i.master_metadata_album_artist_name).join(', ')}.`
      const systemPrompt = "You are a music psychologist analyzing listening patterns. Provide 3-4 sentences of narrative insights about the user's personality based on their music taste, listening times, and variety. Be specific and insightful."
      const result = await askAI(prompt, systemPrompt)
      setAiInsights(result)
    } catch {
      setToast({ message: 'Failed to generate insights', type: 'error' })
    } finally {
      setAiLoading(false)
    }
  }

  const clearAllData = () => {
    setItems([])
    setToast({ message: 'All data cleared', type: 'info' })
  }

  return (
    <div className="min-h-screen bg-cream dark:bg-zinc-900 transition-colors">
      <nav className="sticky top-0 z-40 bg-white dark:bg-zinc-800 border-b-4 border-black px-4 h-14 flex items-center justify-between shadow-brutal-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent border-2 border-black flex items-center justify-center">
            <Music className="w-5 h-5 text-black" />
          </div>
          <span className="font-bold text-lg uppercase tracking-tight">AudioAura</span>
        </div>
        
        <div className="flex items-center gap-1">
          {[
            { id: 'home', label: 'Home', icon: Music },
            { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 text-sm font-medium transition-all',
                activeTab === tab.id 
                  ? 'bg-accent/20 text-black dark:text-white' 
                  : 'hover:bg-black/5 dark:hover:bg-white/10'
              )}
            >
              <tab.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'home' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="text-center space-y-4 py-12">
              <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tight">
                Understand Your
                <span className="block text-accent">Music Psychology</span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Upload your Spotify Extended Streaming History to uncover AI-generated insights about your listening personality, seasonal moods, and genre evolution.
              </p>
            </div>

            <FileUpload onFileLoaded={handleFileLoaded} onError={(msg) => setToast({ message: msg, type: 'error' })} />

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : items.length > 0 ? (
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-xl uppercase">Recent Activity</h2>
                  <button 
                    onClick={() => setActiveTab('dashboard')}
                    className="text-sm font-medium text-accent hover:underline"
                  >
                    View All →
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.slice(0, 6).map((item, idx) => (
                    <div 
                      key={item.spotify_track_uri + item.ts + idx}
                      className="bg-white dark:bg-zinc-800 border-4 border-black p-4 shadow-brutal-sm hover:shadow-brutal hover:-translate-y-1 transition-all"
                    >
                      <div className="font-bold truncate">{item.master_metadata_track_name}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">{item.master_metadata_album_artist_name}</div>
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                        <Clock className="w-3 h-3" />
                        {formatDuration(item.ms_played)}
                        <span className="mx-1">•</span>
                        {formatDate(item.ts)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 mt-8 border-4 border-dashed border-black/20">
                <Music className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 font-medium">No data yet</p>
                <p className="text-sm text-gray-500">Upload your Spotify JSON to get started</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-zinc-800 border-4 border-black p-4 shadow-brutal-sm">
                <div className="text-2xl font-black">{stats.totalPlays.toLocaleString()}</div>
                <div className="text-xs uppercase font-bold text-gray-500">Total Plays</div>
              </div>
              <div className="bg-white dark:bg-zinc-800 border-4 border-black p-4 shadow-brutal-sm">
                <div className="text-2xl font-black">{formatDuration(stats.totalTime)}</div>
                <div className="text-xs uppercase font-bold text-gray-500">Listening Time</div>
              </div>
              <div className="bg-white dark:bg-zinc-800 border-4 border-black p-4 shadow-brutal-sm">
                <div className="text-2xl font-black">{stats.uniqueArtists}</div>
                <div className="text-xs uppercase font-bold text-gray-500">Artists</div>
              </div>
              <div className="bg-white dark:bg-zinc-800 border-4 border-black p-4 shadow-brutal-sm">
                <div className="text-2xl font-black">{stats.skipRate}%</div>
                <div className="text-xs uppercase font-bold text-gray-500">Skip Rate</div>
              </div>
            </div>

            <div className="bg-accent border-4 border-black p-6 shadow-brutal">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  <h3 className="font-bold uppercase">AI Personality Insights</h3>
                </div>
                <button
                  onClick={generateInsights}
                  disabled={aiLoading || items.length === 0}
                  className="bg-black text-white px-4 py-2 text-sm font-bold uppercase border-2 border-black hover:bg-gray-800 disabled:opacity-50 transition-colors"
                >
                  {aiLoading ? 'Analyzing...' : 'Generate'}
                </button>
              </div>
              {aiInsights ? (
                <p className="text-sm leading-relaxed">{aiInsights}</p>
              ) : (
                <p className="text-sm opacity-75">Click Generate to analyze your listening patterns and personality traits.</p>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Heatmap data={items} />
              <ArtistChart data={items} />
            </div>

            <div className="bg-white dark:bg-zinc-800 border-4 border-black p-4 shadow-brutal">
              <div className="flex flex-col sm:flex-row gap-4 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search tracks or artists..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10 pl-10 pr-4 border-2 border-black bg-transparent text-sm focus:border-accent focus:outline-none transition-colors"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="h-10 px-3 border-2 border-black bg-transparent text-sm font-medium cursor-pointer"
                >
                  <option value="date">Sort by Date</option>
                  <option value="artist">Sort by Artist</option>
                  <option value="duration">Sort by Duration</option>
                </select>
              </div>

              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {filteredItems.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No tracks found matching your search.
                  </div>
                ) : (
                  filteredItems.map((item) => (
                    <div 
                      key={item.spotify_track_uri + item.ts}
                      className="flex items-center justify-between p-3 border-2 border-black hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{item.master_metadata_track_name}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                          <span>{item.master_metadata_album_artist_name}</span>
                          <span className="text-gray-400">•</span>
                          <Calendar className="w-3 h-3" />
                          {formatDate(item.ts)}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 ml-4">
                        <span className="text-sm font-mono text-gray-500">{formatDuration(item.ms_played)}</span>
                        <button
                          onClick={() => setShowDeleteConfirm(item.spotify_track_uri + item.ts)}
                          className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-zinc-800 border-4 border-black p-6 shadow-brutal">
              <h2 className="font-bold text-xl uppercase mb-6 flex items-center gap-2">
                <User className="w-5 h-5" />
                Profile Settings
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold uppercase mb-2">Display Name</label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full h-10 px-3 border-2 border-black bg-transparent focus:border-accent focus:outline-none transition-colors"
                    placeholder="Enter your name"
                  />
                </div>

                <div className="flex items-center justify-between py-4 border-t-2 border-black">
                  <div className="flex items-center gap-3">
                    {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                    <div>
                      <div className="font-bold">Dark Mode</div>
                      <div className="text-sm text-gray-500">Toggle between light and dark themes</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setDarkMode(!darkMode)}
                    className={cn(
                      'w-14 h-7 border-2 border-black relative transition-colors',
                      darkMode ? 'bg-accent' : 'bg-gray-200'
                    )}
                  >
                    <div className={cn(
                      'absolute top-0.5 left-0.5 w-5 h-5 bg-white border-2 border-black transition-transform',
                      darkMode && 'translate-x-7'
                    )} />
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-800 border-4 border-black p-6 shadow-brutal">
              <h2 className="font-bold text-xl uppercase mb-6 flex items-center gap-2">
                <Download className="w-5 h-5" />
                Data Management
              </h2>
              
              <div className="space-y-4">
                <button
                  onClick={handleExport}
                  className="w-full flex items-center justify-center gap-2 bg-white dark:bg-zinc-700 border-4 border-black py-3 font-bold uppercase shadow-brutal-sm hover:shadow-brutal hover:-translate-y-1 active:shadow-none active:translate-y-0 transition-all"
                >
                  <Download className="w-4 h-4" />
                  Export Data to Clipboard
                </button>

                <button
                  onClick={clearAllData}
                  className="w-full flex items-center justify-center gap-2 bg-red-50 dark:bg-red-900/30 border-4 border-red-600 text-red-600 py-3 font-bold uppercase hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All Data
                </button>
              </div>
            </div>

            <div className="bg-gray-100 dark:bg-zinc-800/50 border-4 border-black p-6">
              <h3 className="font-bold uppercase mb-2">About AudioAura</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                AudioAura analyzes your Spotify Extended Streaming History to reveal insights about your listening psychology. 
                All processing happens locally in your browser. Your data is never uploaded to our servers.
              </p>
            </div>
          </div>
        )}
      </main>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-800 border-4 border-black p-6 shadow-brutal max-w-sm w-full">
            <h3 className="font-bold text-lg uppercase mb-2">Delete Record?</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 py-2 border-2 border-black font-bold uppercase hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 py-2 bg-red-500 border-2 border-black font-bold uppercase text-white hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  )
}
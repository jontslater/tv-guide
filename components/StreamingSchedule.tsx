"use client"

import { useState, useEffect, useRef } from "react"
import { Play, Pause, Clock, User, Tag, Filter, Calendar } from "lucide-react"

interface Streamer {
  id: string
  name: string
  genre: string
  schedule: string
  description?: string
  mediaItems: MediaItem[]
  user: {
    name?: string
    email: string
  }
}

interface MediaItem {
  id: string
  title: string
  type: string
  url: string
  thumbnail?: string
  duration?: number
  createdAt: string
}

interface StreamingScheduleProps {
  streamers: Streamer[]
}

export default function StreamingSchedule({ streamers }: StreamingScheduleProps) {
  console.log("StreamingSchedule received streamers:", streamers, "Length:", streamers?.length)
  const [currentStreamerIndex, setCurrentStreamerIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(0.5)
  const [previousVolume, setPreviousVolume] = useState(0.5)
  const [videoEnded, setVideoEnded] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isPopupOpen, setIsPopupOpen] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [wasPlayingBeforePopup, setWasPlayingBeforePopup] = useState(false)
  const [filterByToday, setFilterByToday] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  
  // Helper function to check if a schedule includes today
  const isStreamingToday = (schedule: string): boolean => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })
    const scheduleLower = schedule.toLowerCase()
    const todayLower = today.toLowerCase()
    
    // Check for specific day
    if (scheduleLower.includes(todayLower)) {
      return true
    }
    
    // Check for day ranges like "Monday-Friday"
    const dayOrder = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    const todayIndex = dayOrder.indexOf(todayLower)
    
    // Match patterns like "Monday-Friday" or "Mon-Fri"
    const rangeMatch = scheduleLower.match(/(monday|mon|tuesday|tue|wednesday|wed|thursday|thu|friday|fri|saturday|sat|sunday|sun)\s*-\s*(monday|mon|tuesday|tue|wednesday|wed|thursday|thu|friday|fri|saturday|sat|sunday|sun)/i)
    
    if (rangeMatch) {
      const startDay = rangeMatch[1].substring(0, 3).toLowerCase()
      const endDay = rangeMatch[2].substring(0, 3).toLowerCase()
      
      const startIndex = dayOrder.findIndex(d => d.startsWith(startDay))
      const endIndex = dayOrder.findIndex(d => d.startsWith(endDay))
      
      if (startIndex !== -1 && endIndex !== -1) {
        // Handle wrap-around (e.g., Friday-Monday)
        if (startIndex <= endIndex) {
          return todayIndex >= startIndex && todayIndex <= endIndex
        } else {
          return todayIndex >= startIndex || todayIndex <= endIndex
        }
      }
    }
    
    // Check for "daily" or "every day"
    if (scheduleLower.includes('daily') || scheduleLower.includes('every day') || scheduleLower.includes('everyday')) {
      return true
    }
    
    return false
  }
  
  // Filter streamers based on current filter setting
  const filteredStreamers = filterByToday 
    ? streamers.filter(streamer => isStreamingToday(streamer.schedule))
    : streamers
  
  // Get current day name for display
  const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' })

  // Reset to first streamer when filter changes
  useEffect(() => {
    setCurrentStreamerIndex(0)
    setCurrentMediaIndex(0)
  }, [filterByToday])

  const currentStreamer = filteredStreamers[currentStreamerIndex]
  const currentMedia = currentStreamer?.mediaItems[currentMediaIndex]

  // Debug logging
  console.log('Current state:', {
    currentStreamerIndex,
    currentMediaIndex,
    currentStreamer: currentStreamer?.name,
    currentMedia: currentMedia?.title,
    totalStreamers: streamers.length,
    filteredStreamers: filteredStreamers.length,
    filterByToday,
    currentStreamerMediaCount: currentStreamer?.mediaItems.length
  })


  // Create a function to advance to next media that uses current state
  const advanceToNextMedia = () => {
    if (filteredStreamers.length === 0) return

    console.log('Advancing media. Current:', currentStreamerIndex, currentMediaIndex)
    console.log('Current streamer media count:', currentStreamer?.mediaItems.length)

    setCurrentMediaIndex(prevMediaIndex => {
      setCurrentStreamerIndex(prevStreamerIndex => {
        const currentStreamer = filteredStreamers[prevStreamerIndex]
        
        // If current streamer has more media, go to next media
        if (prevMediaIndex < currentStreamer.mediaItems.length - 1) {
          console.log('Staying on same streamer, next media')
          return prevStreamerIndex // Stay on same streamer
        } else {
          // Move to next streamer, first media
          console.log('Moving to next streamer')
          return (prevStreamerIndex + 1) % filteredStreamers.length
        }
      })
      
      // If we're moving to next streamer, reset to first media
      const currentStreamer = filteredStreamers[currentStreamerIndex]
      if (prevMediaIndex >= currentStreamer.mediaItems.length - 1) {
        console.log('Resetting to first media of next streamer')
        return 0 // Reset to first media of next streamer
      }
      
      console.log('Next media of current streamer')
      return prevMediaIndex + 1 // Next media of current streamer
    })
  }

  useEffect(() => {
    if (!isPlaying || filteredStreamers.length === 0) return

    // Only use auto-advance timer for images/gifs, not videos
    // Videos will advance automatically when they end via the 'ended' event
    const isVideo = currentMedia?.type === 'video' || currentMedia?.type === 'clip'
    
    if (isVideo) {
      // For videos, don't use the timer - let the video end event handle advancement
      return
    }

    // For images/gifs, advance after 15 seconds
    const interval = setInterval(() => {
      advanceToNextMedia()
    }, 15000)

    return () => clearInterval(interval)
  }, [isPlaying, filteredStreamers.length, currentMedia?.type])


  // Sync video volume and mute state
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume
      videoRef.current.muted = isMuted
    }
  }, [volume, isMuted, currentMedia])

  // Handle video events for progress tracking and auto-advance
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleVideoEnd = () => {
      setVideoEnded(true)
      advanceToNextMedia()
    }

    const handleVideoLoad = () => {
      setVideoEnded(false)
      setDuration(video.duration || 0)
    }

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime || 0)
    }

    const handleLoadedMetadata = () => {
      setDuration(video.duration || 0)
    }

    const handlePlay = () => {
      setIsPlaying(true)
    }

    const handlePause = () => {
      setIsPlaying(false)
    }

    video.addEventListener('ended', handleVideoEnd)
    video.addEventListener('loadeddata', handleVideoLoad)
    video.addEventListener('timeupdate', handleTimeUpdate)
    video.addEventListener('loadedmetadata', handleLoadedMetadata)
    video.addEventListener('play', handlePlay)
    video.addEventListener('pause', handlePause)
    
    return () => {
      video.removeEventListener('ended', handleVideoEnd)
      video.removeEventListener('loadeddata', handleVideoLoad)
      video.removeEventListener('timeupdate', handleTimeUpdate)
      video.removeEventListener('loadedmetadata', handleLoadedMetadata)
      video.removeEventListener('play', handlePlay)
      video.removeEventListener('pause', handlePause)
    }
  }, [currentStreamer?.mediaItems.length, currentMediaIndex, streamers.length])

  const togglePlayPause = async () => {
    const video = videoRef.current
    if (video) {
      try {
        if (isPlaying) {
          video.pause()
        } else {
          await video.play()
        }
      } catch (error) {
        console.error('Error toggling play/pause:', error)
      }
    }
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current
    if (!video || !duration) return

    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const width = rect.width
    const newTime = (clickX / width) * duration
    
    video.currentTime = newTime
    setCurrentTime(newTime)
  }

  const openPopup = () => {
    // Store current playing state before opening popup
    setWasPlayingBeforePopup(isPlaying)
    
    // Pause the main player
    if (videoRef.current && isPlaying) {
      videoRef.current.pause()
      setIsPlaying(false)
    }
    
    // Open popup
    setIsPopupOpen(true)
  }

  const closePopup = () => {
    // Close popup
    setIsPopupOpen(false)
    
    // Resume main player if it was playing before
    if (wasPlayingBeforePopup && videoRef.current) {
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.play()
          setIsPlaying(true)
        }
      }, 100) // Small delay to ensure popup is closed
    }
  }

  const toggleFullscreen = async () => {
    if (!popupRef.current) return

    try {
      if (!isFullscreen) {
        if (popupRef.current.requestFullscreen) {
          await popupRef.current.requestFullscreen()
        } else if ((popupRef.current as any).webkitRequestFullscreen) {
          await (popupRef.current as any).webkitRequestFullscreen()
        } else if ((popupRef.current as any).msRequestFullscreen) {
          await (popupRef.current as any).msRequestFullscreen()
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen()
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen()
        } else if ((document as any).msExitFullscreen) {
          await (document as any).msExitFullscreen()
        }
      }
    } catch (error) {
      console.error('Error toggling fullscreen:', error)
    }
  }

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.addEventListener('msfullscreenchange', handleFullscreenChange)

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
      document.removeEventListener('msfullscreenchange', handleFullscreenChange)
    }
  }, [])

  if (!streamers || streamers.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg">
        <div className="text-center">
          <User className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Streamers Yet</h3>
          <p className="text-gray-600">Add your first streamer to get started!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Filter and Popup Controls */}
      <div className="mb-4 flex justify-between items-center gap-4">
        {/* Day Filter Toggle */}
        <div className="flex items-center gap-2 bg-white rounded-lg shadow-sm p-2">
          <Filter className="h-4 w-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Show:</span>
          <div className="flex gap-1">
            <button
              onClick={() => setFilterByToday(false)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                !filterByToday
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Streamers ({streamers.length})
            </button>
            <button
              onClick={() => setFilterByToday(true)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1 ${
                filterByToday
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              {currentDay} ({filteredStreamers.length})
            </button>
          </div>
        </div>
        
        {/* Popup Button */}
        <button
          onClick={openPopup}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
          <span>Open TV Guide Player</span>
        </button>
      </div>
      
      {/* No streamers for today message */}
      {filterByToday && filteredStreamers.length === 0 && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center gap-2 text-yellow-800">
            <Calendar className="h-5 w-5" />
            <p className="text-sm font-medium">
              No streamers scheduled for {currentDay}. Showing all streamers instead.
            </p>
          </div>
        </div>
      )}

      {/* Unified TV Guide Box */}
      <div className={`relative bg-gray-800 p-8 rounded-3xl shadow-2xl max-w-6xl mx-auto transition-all duration-300 ${
        isPopupOpen ? 'opacity-50 scale-95' : 'opacity-100 scale-100'
      }`}>
        {/* TV Guide Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2 text-gray-300">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="ml-2 text-sm font-medium">TV Guide</span>
            <div className="ml-4 flex items-center space-x-1 text-xs text-blue-400">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
              <span>Auto-Scroll</span>
            </div>
          </div>
          
          {/* Audio Controls */}
          {currentMedia?.type === 'video' && (
            <div className="flex items-center space-x-2 text-gray-300 text-sm">
              <span className="text-xs">Audio:</span>
              <button
                onClick={() => {
                  if (isMuted) {
                    // Unmute: restore previous volume
                    setVolume(previousVolume)
                    setIsMuted(false)
                    if (videoRef.current) {
                      videoRef.current.volume = previousVolume
                      videoRef.current.muted = false
                    }
                  } else {
                    // Mute: save current volume and set to 0
                    setPreviousVolume(volume)
                    setVolume(0)
                    setIsMuted(true)
                    if (videoRef.current) {
                      videoRef.current.volume = 0
                      videoRef.current.muted = true
                    }
                  }
                }}
                className="px-2 py-1 bg-gray-700 text-white text-xs rounded hover:bg-gray-600 transition-colors"
              >
                {isMuted ? 'Unmute' : 'Mute'}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => {
                  const newVolume = parseFloat(e.target.value)
                  setVolume(newVolume)
                  if (videoRef.current) {
                    videoRef.current.volume = newVolume
                    // Auto-unmute when adjusting volume
                    if (isMuted && newVolume > 0) {
                      setIsMuted(false)
                      videoRef.current.muted = false
                    }
                  }
                }}
                className="w-16 h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-xs text-gray-400">{Math.round(volume * 100)}%</span>
            </div>
          )}
        </div>

        {/* Main Content Area */}
        <div className="bg-black rounded-2xl overflow-hidden">
          {/* Video Preview Section */}
          <div className="relative h-96 bg-gray-900">
            {/* Scanlines Effect */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="h-full w-full bg-gradient-to-b from-transparent via-transparent to-transparent"
                   style={{
                     backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,0,0.03) 2px, rgba(0,255,0,0.03) 4px)',
                     animation: 'scanlines 0.1s linear infinite'
                   }}>
              </div>
            </div>

      {/* Media Display */}
            {currentMedia ? (
              currentMedia.type === "image" || currentMedia.type === "gif" ? (
            <img
              src={currentMedia.url}
              alt={currentMedia.title}
                  className="w-full h-full object-contain bg-black"
            />
          ) : (
            <video
                  ref={videoRef}
              src={currentMedia.url}
                  className="w-full h-full object-contain bg-black"
              poster={currentMedia.thumbnail}
              autoPlay
                  controls
                  preload="metadata"
                  muted={isMuted}
                />
              )
            ) : (
              <div className="flex items-center justify-center h-full text-white/50">
                <div className="text-center">
                  <User className="h-16 w-16 mx-auto mb-4" />
                  <p>No media available</p>
                </div>
              </div>
          )}
          
          {/* Media Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent">
            {/* Popup Active Indicator */}
            {isPopupOpen && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <div className="text-center text-white">
                  <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                  </div>
                  <p className="text-lg font-medium">Playing in Popup</p>
                  <p className="text-sm opacity-80">Close popup to resume here</p>
                </div>
              </div>
            )}
            
            <div className="absolute bottom-4 left-4 right-4">
                <div className="flex items-center justify-between mb-2">
            <div>
                    <h3 className="text-white font-bold text-lg">{currentMedia?.title || 'No Title'}</h3>
                    <p className="text-white/70 text-sm">
                      {currentStreamer?.name} • Media {currentMediaIndex + 1} of {currentStreamer?.mediaItems.length}
                    </p>
              </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={advanceToNextMedia}
                      className="px-3 py-2 bg-blue-500/20 backdrop-blur-sm rounded-full hover:bg-blue-500/30 transition-colors text-white text-sm"
                    >
                      Next
                    </button>
            <button
              onClick={togglePlayPause}
                      className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
            >
              {isPlaying ? (
                        <Pause className="h-5 w-5 text-white" />
              ) : (
                        <Play className="h-5 w-5 text-white" />
              )}
            </button>
                  </div>
          </div>
          
          {currentStreamer?.description && (
                  <p className="text-white/80 text-xs mb-3 line-clamp-2">{currentStreamer.description}</p>
          )}

          {/* Media Navigation Dots */}
          {currentStreamer?.mediaItems.length > 1 && (
                  <div className="flex space-x-1 mb-3">
              {currentStreamer.mediaItems.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentMediaIndex(index)}
                        className={`w-1.5 h-1.5 rounded-full transition-colors ${
                    index === currentMediaIndex ? 'bg-white' : 'bg-white/40'
                  }`}
                />
              ))}
            </div>
          )}

                {/* Video Progress Bar */}
                {currentMedia?.type === 'video' && duration > 0 && (
                  <div className="space-y-2">
                    <div 
                      className="w-full h-1 bg-white/20 rounded-full cursor-pointer hover:h-2 transition-all"
                      onClick={handleProgressClick}
                    >
                      <div 
                        className="h-full bg-white rounded-full transition-all"
                        style={{ width: `${(currentTime / duration) * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-white/80">
                      <span>{formatTime(currentTime)}</span>
                      <span>{formatTime(duration)}</span>
                    </div>
            </div>
          )}
        </div>
      </div>

      {/* Streamer Navigation */}
      {filteredStreamers.length > 1 && (
              <div className="absolute top-3 right-3 flex space-x-1">
          {filteredStreamers.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentStreamerIndex(index)}
                    className={`w-2 h-2 rounded-full transition-colors ${
                index === currentStreamerIndex ? 'bg-white' : 'bg-white/40'
              }`}
            />
          ))}
        </div>
      )}
          </div>

          {/* Schedule Grid Section */}
          <div className="bg-gray-900 border-t border-gray-700">
            {/* Current Time Indicator */}
            <div className="px-4 py-2 border-b border-gray-700">
              <div className="flex items-center space-x-2">
                <span className="text-white font-bold text-lg">{new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</span>
                <div className="flex-1 h-0.5 bg-red-500"></div>
              </div>
            </div>

            {/* Streamer Schedule List */}
            <div className="max-h-64 overflow-hidden relative">
              <div className="space-y-1 p-2 scroll-container">
                {/* First set of streamers */}
                {filteredStreamers.map((streamer, index) => {
                  const isCurrentStreamer = index === currentStreamerIndex
                  
                  return (
                    <div
                      key={`${streamer.id}-1-${index}`}
                      onClick={() => setCurrentStreamerIndex(index)}
                      className={`p-3 rounded-lg cursor-pointer transition-all duration-300 ${
                        isCurrentStreamer
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold ${
                            isCurrentStreamer ? 'bg-blue-500' : 'bg-gray-600'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <h4 className="font-medium text-sm">{streamer.name}</h4>
                            <p className="text-xs opacity-80">{streamer.genre}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs opacity-60">
                            {streamer.schedule}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
                
                {/* Duplicate set for seamless loop */}
                {filteredStreamers.map((streamer, index) => {
                  const isCurrentStreamer = index === currentStreamerIndex
                  
                  return (
                    <div
                      key={`${streamer.id}-2-${index}`}
                onClick={() => setCurrentStreamerIndex(index)}
                      className={`p-3 rounded-lg cursor-pointer transition-all duration-300 ${
                        isCurrentStreamer
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'
                      }`}
              >
                <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold ${
                            isCurrentStreamer ? 'bg-blue-500' : 'bg-gray-600'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <h4 className="font-medium text-sm">{streamer.name}</h4>
                            <p className="text-xs opacity-80">{streamer.genre}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs opacity-60">
                            {streamer.schedule}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
              
            </div>
          </div>
        </div>
      </div>

      {/* Popup Modal */}
      {isPopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div 
            ref={popupRef}
            className={`relative bg-gray-800 rounded-3xl shadow-2xl ${
              isFullscreen 
                ? 'w-full h-full rounded-none' 
                : 'w-[95vw] h-[95vh] max-w-7xl'
            }`}
          >
            {/* Popup Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div className="flex items-center space-x-2 text-gray-300">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="ml-2 text-lg font-medium">TV Guide Player</span>
                <div className="ml-4 flex items-center space-x-1 text-xs text-blue-400">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                  <span>Auto-Scroll</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {/* Audio Controls */}
                {currentMedia?.type === 'video' && (
                  <div className="flex items-center space-x-2 text-gray-300 text-sm">
                    <span className="text-xs">Audio:</span>
                    <button
                      onClick={() => {
                        if (isMuted) {
                          // Unmute: restore previous volume
                          setVolume(previousVolume)
                          setIsMuted(false)
                          if (videoRef.current) {
                            videoRef.current.volume = previousVolume
                            videoRef.current.muted = false
                          }
                        } else {
                          // Mute: save current volume and set to 0
                          setPreviousVolume(volume)
                          setVolume(0)
                          setIsMuted(true)
                          if (videoRef.current) {
                            videoRef.current.volume = 0
                            videoRef.current.muted = true
                          }
                        }
                      }}
                      className="px-2 py-1 bg-gray-700 text-white text-xs rounded hover:bg-gray-600 transition-colors"
                    >
                      {isMuted ? 'Unmute' : 'Mute'}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={volume}
                      onChange={(e) => {
                        const newVolume = parseFloat(e.target.value)
                        setVolume(newVolume)
                        if (videoRef.current) {
                          videoRef.current.volume = newVolume
                          // Auto-unmute when adjusting volume
                          if (isMuted && newVolume > 0) {
                            setIsMuted(false)
                            videoRef.current.muted = false
                          }
                        }
                      }}
                      className="w-16 h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-xs text-gray-400">{Math.round(volume * 100)}%</span>
                  </div>
                )}
                
                {/* Fullscreen Button */}
                <button
                  onClick={toggleFullscreen}
                  className="p-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
                  title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                >
                  {isFullscreen ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9V4.5M9 9H4.5M9 9L3.5 3.5M15 9h4.5M15 9V4.5M15 9l5.5-5.5M9 15v4.5M9 15H4.5M9 15l-5.5 5.5M15 15h4.5M15 15v4.5m0-4.5l5.5 5.5" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                  )}
                </button>
                
                {/* Close Button */}
                <button
                  onClick={closePopup}
                  className="p-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Popup Content */}
            <div className="flex-1 bg-black rounded-b-3xl overflow-hidden" style={{ height: isFullscreen ? 'calc(100vh - 80px)' : 'calc(95vh - 160px)' }}>
              {/* Video Preview Section */}
              <div className="relative bg-gray-900" style={{ height: isFullscreen ? '60%' : '50%' }}>
                {/* Scanlines Effect */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="h-full w-full bg-gradient-to-b from-transparent via-transparent to-transparent"
                       style={{
                         backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,0,0.03) 2px, rgba(0,255,0,0.03) 4px)',
                         animation: 'scanlines 0.1s linear infinite'
                       }}>
                  </div>
                </div>

                {/* Media Display */}
                {currentMedia ? (
                  currentMedia.type === "image" || currentMedia.type === "gif" ? (
                    <img
                      src={currentMedia.url}
                      alt={currentMedia.title}
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <video
                      ref={videoRef}
                      src={currentMedia.url}
                      className="w-full h-full object-contain bg-black"
                      poster={currentMedia.thumbnail}
                      autoPlay
                      controls
                      preload="metadata"
                      muted={isMuted}
                    />
                  )
                ) : (
                  <div className="flex items-center justify-center h-full text-white/50">
                    <div className="text-center">
                      <User className="h-16 w-16 mx-auto mb-4" />
                      <p>No media available</p>
                    </div>
                  </div>
                )}
                
                {/* Media Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent">
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="flex items-center justify-between mb-2">
                  <div>
                        <h3 className="text-white font-bold text-xl">{currentMedia?.title || 'No Title'}</h3>
                        <p className="text-white/70 text-sm">
                          {currentStreamer?.name} • Media {currentMediaIndex + 1} of {currentStreamer?.mediaItems.length}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={advanceToNextMedia}
                          className="px-3 py-2 bg-blue-500/20 backdrop-blur-sm rounded-full hover:bg-blue-500/30 transition-colors text-white text-sm"
                        >
                          Next
                        </button>
                        <button
                          onClick={togglePlayPause}
                          className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                        >
                          {isPlaying ? (
                            <Pause className="h-5 w-5 text-white" />
                          ) : (
                            <Play className="h-5 w-5 text-white" />
                          )}
                        </button>
                      </div>
                    </div>
                    
                    {currentStreamer?.description && (
                      <p className="text-white/80 text-sm mb-3 line-clamp-2">{currentStreamer.description}</p>
                    )}

                    {/* Video Progress Bar */}
                    {currentMedia?.type === 'video' && duration > 0 && (
                      <div className="space-y-2">
                        <div 
                          className="w-full h-1 bg-white/20 rounded-full cursor-pointer hover:h-2 transition-all"
                          onClick={handleProgressClick}
                        >
                          <div 
                            className="h-full bg-white rounded-full transition-all"
                            style={{ width: `${(currentTime / duration) * 100}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-white/80">
                          <span>{formatTime(currentTime)}</span>
                          <span>{formatTime(duration)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Schedule Grid Section */}
              <div className="bg-gray-900 border-t border-gray-700" style={{ height: isFullscreen ? '40%' : '50%' }}>
                {/* Current Time Indicator */}
                <div className="px-4 py-2 border-b border-gray-700">
                  <div className="flex items-center space-x-2">
                    <span className="text-white font-bold text-lg">{new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</span>
                    <div className="flex-1 h-0.5 bg-red-500"></div>
                  </div>
                </div>

                {/* Streamer Schedule List */}
                <div className="overflow-hidden relative" style={{ height: 'calc(100% - 60px)' }}>
                  <div className="space-y-1 p-2 scroll-container h-full">
                    {/* First set of streamers */}
                    {filteredStreamers.map((streamer, index) => {
                      const isCurrentStreamer = index === currentStreamerIndex
                      
                      return (
                        <div
                          key={`${streamer.id}-1-${index}`}
                          onClick={() => setCurrentStreamerIndex(index)}
                          className={`p-3 rounded-lg cursor-pointer transition-all duration-300 ${
                            isCurrentStreamer
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold ${
                                isCurrentStreamer ? 'bg-blue-500' : 'bg-gray-600'
                              }`}>
                                {index + 1}
                              </div>
                              <div>
                                <h4 className="font-medium text-sm">{streamer.name}</h4>
                                <p className="text-xs opacity-80">{streamer.genre}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs opacity-60">
                                {streamer.schedule}
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                    
                    {/* Duplicate set for seamless loop */}
                    {filteredStreamers.map((streamer, index) => {
                      const isCurrentStreamer = index === currentStreamerIndex
                      
                      return (
                        <div
                          key={`${streamer.id}-2-${index}`}
                          onClick={() => setCurrentStreamerIndex(index)}
                          className={`p-3 rounded-lg cursor-pointer transition-all duration-300 ${
                            isCurrentStreamer
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold ${
                                isCurrentStreamer ? 'bg-blue-500' : 'bg-gray-600'
                              }`}>
                                {index + 1}
                              </div>
                              <div>
                                <h4 className="font-medium text-sm">{streamer.name}</h4>
                                <p className="text-xs opacity-80">{streamer.genre}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs opacity-60">
                                {streamer.schedule}
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

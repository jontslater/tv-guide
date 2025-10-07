"use client"

import { useState, useEffect } from "react"
import { X, Plus, Upload, Video, Image, FileText } from "lucide-react"

interface ScheduleDay {
  day: string
  enabled: boolean
  startTime: string
  endTime: string
}

interface StreamerData {
  name: string
  genre: string
  schedule: ScheduleDay[]
  timezone: string
  description: string
}

interface MediaData {
  title: string
  type: string
  url: string
  thumbnail?: string
  duration?: number
}

interface AddStreamerModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (newStreamer?: any) => void
  editStreamer?: any | null
}

export default function AddStreamerModal({ isOpen, onClose, onSuccess, editStreamer = null }: AddStreamerModalProps) {
  const isEditMode = !!editStreamer
  const [streamerData, setStreamerData] = useState<StreamerData>({
    name: "",
    genre: "",
    schedule: [
      { day: "Monday", enabled: false, startTime: "19:00", endTime: "21:00" },
      { day: "Tuesday", enabled: false, startTime: "19:00", endTime: "21:00" },
      { day: "Wednesday", enabled: false, startTime: "19:00", endTime: "21:00" },
      { day: "Thursday", enabled: false, startTime: "19:00", endTime: "21:00" },
      { day: "Friday", enabled: false, startTime: "19:00", endTime: "21:00" },
      { day: "Saturday", enabled: false, startTime: "19:00", endTime: "21:00" },
      { day: "Sunday", enabled: false, startTime: "19:00", endTime: "21:00" }
    ],
    timezone: "America/New_York",
    description: ""
  })
  
  const [mediaData, setMediaData] = useState<MediaData>({
    title: "",
    type: "video",
    url: "",
    thumbnail: "",
    duration: 0
  })
  
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [step, setStep] = useState(1) // 1: Streamer info, 2: Media upload
  const [uploadMethod, setUploadMethod] = useState<"url" | "file">("url") // URL or file upload
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  // Populate form when editing
  useEffect(() => {
    if (editStreamer) {
      setStreamerData({
        name: editStreamer.name,
        genre: editStreamer.genre,
        description: editStreamer.description || "",
        timezone: "America/New_York", // Default, can be enhanced later
        schedule: [
          { day: "Monday", enabled: false, startTime: "19:00", endTime: "21:00" },
          { day: "Tuesday", enabled: false, startTime: "19:00", endTime: "21:00" },
          { day: "Wednesday", enabled: false, startTime: "19:00", endTime: "21:00" },
          { day: "Thursday", enabled: false, startTime: "19:00", endTime: "21:00" },
          { day: "Friday", enabled: false, startTime: "19:00", endTime: "21:00" },
          { day: "Saturday", enabled: false, startTime: "19:00", endTime: "21:00" },
          { day: "Sunday", enabled: false, startTime: "19:00", endTime: "21:00" }
        ]
      })
      setStep(1) // Start at step 1 for editing
    }
  }, [editStreamer])

  // Timezone options
  const timezones = [
    { value: "America/New_York", label: "Eastern Time (ET)" },
    { value: "America/Chicago", label: "Central Time (CT)" },
    { value: "America/Denver", label: "Mountain Time (MT)" },
    { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
    { value: "Europe/London", label: "Greenwich Mean Time (GMT)" },
    { value: "Europe/Paris", label: "Central European Time (CET)" },
    { value: "Asia/Tokyo", label: "Japan Standard Time (JST)" },
    { value: "Australia/Sydney", label: "Australian Eastern Time (AET)" }
  ]

  const updateScheduleDay = (dayIndex: number, field: keyof ScheduleDay, value: any) => {
    setStreamerData(prev => ({
      ...prev,
      schedule: prev.schedule.map((day, index) => 
        index === dayIndex ? { ...day, [field]: value } : day
      )
    }))
  }

  const formatTimeTo12Hour = (time24: string) => {
    const [hours, minutes] = time24.split(':')
    const hour = parseInt(hours, 10)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
    return `${hour12}:${minutes} ${ampm}`
  }

  const formatTimeTo24Hour = (time12: string) => {
    const [time, ampm] = time12.split(' ')
    const [hours, minutes] = time.split(':')
    let hour = parseInt(hours, 10)
    
    if (ampm === 'PM' && hour !== 12) {
      hour += 12
    } else if (ampm === 'AM' && hour === 12) {
      hour = 0
    }
    
    return `${hour.toString().padStart(2, '0')}:${minutes}`
  }

  const formatScheduleForDisplay = (schedule: ScheduleDay[], timezone: string) => {
    const enabledDays = schedule.filter(day => day.enabled)
    if (enabledDays.length === 0) return "No schedule set"
    
    const timezoneLabel = timezones.find(tz => tz.value === timezone)?.label || timezone
    const dayNames = enabledDays.map(day => day.day.substring(0, 3)).join(", ")
    const times = enabledDays[0] ? `${formatTimeTo12Hour(enabledDays[0].startTime)} - ${formatTimeTo12Hour(enabledDays[0].endTime)}` : ""
    
    return `${dayNames} ${times} (${timezoneLabel})`
  }

  const handleStreamerSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    // Validate that at least one day is enabled
    const hasEnabledDays = streamerData.schedule.some(day => day.enabled)
    if (!hasEnabledDays) {
      setError("Please select at least one day for your streaming schedule")
      setIsLoading(false)
      return
    }

    try {
      // Convert schedule to display format for API
      const scheduleDisplay = formatScheduleForDisplay(streamerData.schedule, streamerData.timezone)
      
      const url = "/api/streamers"
      const method = isEditMode ? "PUT" : "POST"
      const body = JSON.stringify({
        ...(isEditMode ? { id: editStreamer.id } : {}),
        name: streamerData.name,
        genre: streamerData.genre,
        description: streamerData.description,
        timezone: streamerData.timezone,
        schedule: scheduleDisplay
      })
      
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body,
      })

      if (response.ok) {
        const streamer = await response.json()
        
        if (isEditMode) {
          // In edit mode, close immediately and refresh
          onSuccess()
          onClose()
          resetForm()
        } else {
          // In create mode, continue to media upload
          setStep(2)
          setMediaData(prev => ({ ...prev, streamerId: streamer.id }))
          setStreamerData(prev => ({ ...prev, id: streamer.id }))
        }
      } else {
        const data = await response.json()
        setError(data.error || `Failed to ${isEditMode ? 'update' : 'create'} streamer`)
      }
    } catch (error) {
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} streamer:`, error)
      setError(`An error occurred while ${isEditMode ? 'updating' : 'creating'} streamer`)
    } finally {
      setIsLoading(false)
    }
  }
  
  const resetForm = () => {
    setStreamerData({ 
      name: "", 
      genre: "", 
      schedule: [
        { day: "Monday", enabled: false, startTime: "19:00", endTime: "21:00" },
        { day: "Tuesday", enabled: false, startTime: "19:00", endTime: "21:00" },
        { day: "Wednesday", enabled: false, startTime: "19:00", endTime: "21:00" },
        { day: "Thursday", enabled: false, startTime: "19:00", endTime: "21:00" },
        { day: "Friday", enabled: false, startTime: "19:00", endTime: "21:00" },
        { day: "Saturday", enabled: false, startTime: "19:00", endTime: "21:00" },
        { day: "Sunday", enabled: false, startTime: "19:00", endTime: "21:00" }
      ],
      timezone: "America/New_York",
      description: "" 
    })
    setMediaData({ title: "", type: "video", url: "", thumbnail: "", duration: 0 })
    setSelectedFile(null)
    setUploadMethod("url")
    setStep(1)
    setError("")
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      // Auto-detect media type based on file extension
      const extension = file.name.split('.').pop()?.toLowerCase()
      let detectedType = "video"
      
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) {
        detectedType = "image"
      } else if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(extension || '')) {
        detectedType = "video"
      } else if (['gif'].includes(extension || '')) {
        detectedType = "gif"
      }
      
      setMediaData(prev => ({ 
        ...prev, 
        title: file.name.split('.')[0], // Use filename without extension as title
        type: detectedType,
        url: URL.createObjectURL(file) // Create temporary URL for preview
      }))
    }
  }

  const handleMediaSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      let mediaUrl = mediaData.url
      
      // If file upload, upload to server first
      if (uploadMethod === "file" && selectedFile) {
        const formData = new FormData()
        formData.append("file", selectedFile)
        
        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })
        
        if (!uploadResponse.ok) {
          setError("Failed to upload file")
          setIsLoading(false)
          return
        }
        
        const uploadData = await uploadResponse.json()
        mediaUrl = uploadData.url
      }

      const response = await fetch("/api/media", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...mediaData,
          url: mediaUrl
        }),
      })

      if (response.ok) {
        // Create a complete streamer object with the media item
        const scheduleDisplay = formatScheduleForDisplay(streamerData.schedule, streamerData.timezone)
        const newStreamer = {
          id: streamerData.id || Date.now().toString(),
          name: streamerData.name,
          genre: streamerData.genre,
          schedule: scheduleDisplay,
          description: streamerData.description,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          userId: "mock-user",
          mediaItems: [{
            id: Date.now().toString(),
            title: mediaData.title,
            type: mediaData.type,
            url: mediaUrl,
            thumbnail: mediaData.thumbnail,
            duration: mediaData.duration,
            createdAt: new Date().toISOString(),
            streamerId: streamerData.id || Date.now().toString()
          }],
          user: {
            name: "Mock User",
            email: "mock@example.com"
          }
        }
        
        onSuccess(newStreamer)
        onClose()
        // Reset form
        setStreamerData({ 
          name: "", 
          genre: "", 
          schedule: [
            { day: "Monday", enabled: false, startTime: "19:00", endTime: "21:00" },
            { day: "Tuesday", enabled: false, startTime: "19:00", endTime: "21:00" },
            { day: "Wednesday", enabled: false, startTime: "19:00", endTime: "21:00" },
            { day: "Thursday", enabled: false, startTime: "19:00", endTime: "21:00" },
            { day: "Friday", enabled: false, startTime: "19:00", endTime: "21:00" },
            { day: "Saturday", enabled: false, startTime: "19:00", endTime: "21:00" },
            { day: "Sunday", enabled: false, startTime: "19:00", endTime: "21:00" }
          ],
          timezone: "America/New_York",
          description: "" 
        })
        setMediaData({ title: "", type: "video", url: "", thumbnail: "", duration: 0 })
        setSelectedFile(null)
        setUploadMethod("url")
        setStep(1)
      } else {
        const data = await response.json()
        setError(data.error || "Failed to upload media")
      }
    } catch (error) {
      console.error("Error uploading media:", error)
      setError("An error occurred while uploading media")
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">
            {isEditMode 
              ? "Edit Streamer" 
              : (step === 1 ? "Add Streamer" : "Add Media Content")
            }
          </h2>
          <button
            onClick={() => {
              onClose()
              resetForm()
            }}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {/* Progress indicator */}
          <div className="flex items-center mb-6">
            <div className={`flex items-center ${step >= 1 ? 'text-primary-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>
                1
              </div>
              <span className="ml-2 text-sm font-medium">Streamer Info</span>
            </div>
            <div className={`flex-1 h-0.5 mx-4 ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center ${step >= 2 ? 'text-primary-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>
                2
              </div>
              <span className="ml-2 text-sm font-medium">Media Upload</span>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleStreamerSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Streamer Name *
                </label>
                <input
                  type="text"
                  value={streamerData.name}
                  onChange={(e) => setStreamerData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                  placeholder="Enter streamer name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Genre *
                </label>
                <select
                  value={streamerData.genre}
                  onChange={(e) => setStreamerData(prev => ({ ...prev, genre: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
                  required
                >
                  <option value="">Select genre</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Just Chatting">Just Chatting</option>
                  <option value="Music">Music</option>
                  <option value="Art">Art</option>
                  <option value="Sports">Sports</option>
                  <option value="Education">Education</option>
                  <option value="Cooking">Cooking</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Timezone Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Timezone *
                </label>
                <select
                  value={streamerData.timezone}
                  onChange={(e) => setStreamerData(prev => ({ ...prev, timezone: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
                  required
                >
                  {timezones.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Schedule Builder */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Streaming Schedule *
                </label>
                <div className="space-y-3">
                  {streamerData.schedule.map((day, index) => (
                    <div key={day.day} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={day.enabled}
                          onChange={(e) => updateScheduleDay(index, 'enabled', e.target.checked)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <label className="ml-2 text-sm font-medium text-gray-700 min-w-[80px]">
                          {day.day}
                        </label>
                      </div>
                      
                      {day.enabled && (
                        <div className="flex items-center space-x-2">
                          <div>
                            <label className="text-xs text-gray-500">Start</label>
                            <div className="flex items-center space-x-1">
                              <input
                                type="time"
                                value={day.startTime}
                                onChange={(e) => updateScheduleDay(index, 'startTime', e.target.value)}
                                className="ml-1 px-2 py-1 border border-gray-300 rounded text-sm text-gray-900"
                              />
                              <span className="text-xs text-gray-500">
                                ({formatTimeTo12Hour(day.startTime)})
                              </span>
                            </div>
                          </div>
                          <span className="text-gray-400">-</span>
                          <div>
                            <label className="text-xs text-gray-500">End</label>
                            <div className="flex items-center space-x-1">
                              <input
                                type="time"
                                value={day.endTime}
                                onChange={(e) => updateScheduleDay(index, 'endTime', e.target.value)}
                                className="ml-1 px-2 py-1 border border-gray-300 rounded text-sm text-gray-900"
                              />
                              <span className="text-xs text-gray-500">
                                ({formatTimeTo12Hour(day.endTime)})
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                {/* Schedule Preview */}
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    <strong>Preview:</strong> {formatScheduleForDisplay(streamerData.schedule, streamerData.timezone) || "No schedule set"}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={streamerData.description}
                  onChange={(e) => setStreamerData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                  placeholder="Optional description about the streamer"
                  rows={3}
                />
              </div>

              <div className="flex justify-between">
                {!isEditMode && (
                  <button
                    type="button"
                    onClick={() => {
                      // Create streamer without media
                      const scheduleDisplay = formatScheduleForDisplay(streamerData.schedule, streamerData.timezone)
                      const newStreamer = {
                        id: Date.now().toString(),
                        name: streamerData.name,
                        genre: streamerData.genre,
                        schedule: scheduleDisplay,
                        description: streamerData.description,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        userId: "mock-user",
                        mediaItems: [],
                        user: {
                          name: "Mock User",
                          email: "mock@example.com"
                        }
                      }
                      onSuccess(newStreamer)
                      onClose()
                      resetForm()
                    }}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Skip Media
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
                >
                  {isLoading 
                    ? (isEditMode ? "Updating..." : "Creating...") 
                    : (isEditMode ? "Save Changes" : "Next: Add Media")
                  }
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleMediaSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Media Title *
                </label>
                <input
                  type="text"
                  value={mediaData.title}
                  onChange={(e) => setMediaData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                  placeholder="Enter media title"
                  required
                />
              </div>

              {/* Upload Method Toggle */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Upload Method *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setUploadMethod("url")}
                    className={`p-4 border rounded-lg flex items-center justify-center space-x-2 ${
                      uploadMethod === "url"
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-300 hover:border-gray-400 text-gray-700'
                    }`}
                  >
                    <FileText className="h-5 w-5" />
                    <span className="font-medium">URL Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadMethod("file")}
                    className={`p-4 border rounded-lg flex items-center justify-center space-x-2 ${
                      uploadMethod === "file"
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-300 hover:border-gray-400 text-gray-700'
                    }`}
                  >
                    <Upload className="h-5 w-5" />
                    <span className="font-medium">File Upload</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Media Type *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "video", label: "Video", icon: Video },
                    { value: "clip", label: "Clip", icon: FileText },
                    { value: "gif", label: "GIF", icon: Image },
                    { value: "image", label: "Image", icon: Image },
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setMediaData(prev => ({ ...prev, type: value }))}
                      className={`p-4 border rounded-lg flex items-center justify-center space-x-2 ${
                        mediaData.type === value
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-300 hover:border-gray-400 text-gray-700'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="font-medium">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Media URL or File Upload */}
              {uploadMethod === "url" ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Media URL *
                  </label>
                  <input
                    type="url"
                    value={mediaData.url}
                    onChange={(e) => setMediaData(prev => ({ ...prev, url: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                    placeholder="https://example.com/video.mp4"
                    required
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload File *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept="image/*,video/*,.gif"
                      className="hidden"
                      id="file-upload"
                      required
                    />
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer flex flex-col items-center space-y-2"
                    >
                      <Upload className="h-8 w-8 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {selectedFile ? selectedFile.name : "Click to upload or drag and drop"}
                      </span>
                      <span className="text-xs text-gray-500">
                        Images, videos, and GIFs supported
                      </span>
                    </label>
                  </div>
                  {selectedFile && (
                    <div className="mt-2 text-sm text-gray-600">
                      <p>File: {selectedFile.name}</p>
                      <p>Size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  )}
                </div>
              )}

              {/* Thumbnail - only show for URL method or as optional for file upload */}
              {uploadMethod === "url" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Thumbnail URL (optional)
                  </label>
                  <input
                    type="url"
                    value={mediaData.thumbnail || ""}
                    onChange={(e) => setMediaData(prev => ({ ...prev, thumbnail: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                    placeholder="https://example.com/thumbnail.jpg"
                  />
                </div>
              )}

              {/* Media Preview */}
              {mediaData.url && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preview
                  </label>
                  <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                    {mediaData.type === "image" || mediaData.type === "gif" ? (
                      <img
                        src={mediaData.url}
                        alt="Media preview"
                        className="max-w-full h-48 object-cover rounded"
                      />
                    ) : (
                      <video
                        src={mediaData.url}
                        controls
                        className="max-w-full h-48 rounded"
                      />
                    )}
                    <p className="mt-2 text-sm text-gray-600">
                      {mediaData.title} ({mediaData.type})
                    </p>
                  </div>
                </div>
              )}

              {(mediaData.type === "video" || mediaData.type === "clip") && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (seconds)
                  </label>
                  <input
                    type="number"
                    value={mediaData.duration || ""}
                    onChange={(e) => setMediaData(prev => ({ ...prev, duration: parseInt(e.target.value) || 0 }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                    placeholder="120"
                    min="0"
                  />
                </div>
              )}

              <div className="flex justify-between">
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      // Create streamer without media
                      const scheduleDisplay = formatScheduleForDisplay(streamerData.schedule, streamerData.timezone)
                      const newStreamer = {
                        id: streamerData.id || Date.now().toString(),
                        name: streamerData.name,
                        genre: streamerData.genre,
                        schedule: scheduleDisplay,
                        description: streamerData.description,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        userId: "mock-user",
                        mediaItems: [],
                        user: {
                          name: "Mock User",
                          email: "mock@example.com"
                        }
                      }
                      onSuccess(newStreamer)
                      onClose()
                      setStreamerData({ 
                        name: "", 
                        genre: "", 
                        schedule: [
                          { day: "Monday", enabled: false, startTime: "19:00", endTime: "21:00" },
                          { day: "Tuesday", enabled: false, startTime: "19:00", endTime: "21:00" },
                          { day: "Wednesday", enabled: false, startTime: "19:00", endTime: "21:00" },
                          { day: "Thursday", enabled: false, startTime: "19:00", endTime: "21:00" },
                          { day: "Friday", enabled: false, startTime: "19:00", endTime: "21:00" },
                          { day: "Saturday", enabled: false, startTime: "19:00", endTime: "21:00" },
                          { day: "Sunday", enabled: false, startTime: "19:00", endTime: "21:00" }
                        ],
                        timezone: "America/New_York",
                        description: "" 
                      })
                      setMediaData({ title: "", type: "video", url: "", thumbnail: "", duration: 0 })
                      setSelectedFile(null)
                      setUploadMethod("url")
                      setStep(1)
                    }}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Skip Media
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Uploading..." : "Add to Schedule"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

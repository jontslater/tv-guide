"use client"

// Authentication removed for development
// import { useSession, signOut } from "next-auth/react"
// import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Tv, User, Settings, LogOut, Plus, Upload, Edit2, Trash2, X } from "lucide-react"
import AddStreamerModal from "@/components/AddStreamerModal"
import StreamingSchedule from "@/components/StreamingSchedule"

export default function Dashboard() {
  // Authentication removed for development
  // const { data: session, status } = useSession()
  // const router = useRouter()
  const [streamers, setStreamers] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [editingStreamer, setEditingStreamer] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [selectedStreamer, setSelectedStreamer] = useState(null)
  const [editingMedia, setEditingMedia] = useState(null)
  const [deleteMediaConfirm, setDeleteMediaConfirm] = useState(null)
  const [uploadingFile, setUploadingFile] = useState<File | null>(null)

  // Authentication checks removed for development
  // useEffect(() => {
  //   if (status === "unauthenticated") {
  //     router.push("/auth/signin")
  //   }
  // }, [status, router])

  useEffect(() => {
    // Always fetch streamers now (no auth required)
    fetchStreamers()
  }, [])

  const fetchStreamers = async () => {
    try {
      const response = await fetch("/api/streamers")
      if (response.ok) {
        const data = await response.json()
        console.log("Received streamers data:", data)
        setStreamers(data)
      } else {
        console.error("Failed to fetch streamers:", response.status)
      }
    } catch (error) {
      console.error("Error fetching streamers:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStreamerAdded = (newStreamer?: any) => {
    if (newStreamer) {
      // If we have a new streamer from the modal, add it to the local state
      setStreamers(prev => [newStreamer, ...prev])
    } else {
      // Otherwise, refetch from API
      fetchStreamers()
    }
  }

  const handleEdit = (streamer: any) => {
    setEditingStreamer(streamer)
    setIsModalOpen(true)
  }

  const handleDelete = async (streamerId: string) => {
    try {
      const response = await fetch(`/api/streamers?id=${streamerId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        // Remove from local state
        setStreamers(prev => prev.filter(s => s.id !== streamerId))
        setDeleteConfirm(null)
      } else {
        console.error("Failed to delete streamer")
      }
    } catch (error) {
      console.error("Error deleting streamer:", error)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingStreamer(null)
  }

  const handleMediaEdit = (media: any) => {
    setEditingMedia(media)
  }

  const handleMediaDelete = async (mediaId: string, streamerId: string) => {
    try {
      const response = await fetch(`/api/media?id=${mediaId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        // Update streamers state to remove the media item
        setStreamers(prev => prev.map(streamer => {
          if (streamer.id === streamerId) {
            return {
              ...streamer,
              mediaItems: streamer.mediaItems.filter(m => m.id !== mediaId)
            }
          }
          return streamer
        }))
        setDeleteMediaConfirm(null)
      } else {
        console.error("Failed to delete media")
      }
    } catch (error) {
      console.error("Error deleting media:", error)
    }
  }

  const handleMediaUpdate = async (updatedMedia: any) => {
    try {
      let finalUrl = updatedMedia.url
      
      // If a new file was selected, upload it first
      if (uploadingFile) {
        const formData = new FormData()
        formData.append("file", uploadingFile)
        
        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })
        
        if (!uploadResponse.ok) {
          console.error("Failed to upload file")
          return
        }
        
        const uploadData = await uploadResponse.json()
        finalUrl = uploadData.url
      }

      const response = await fetch("/api/media", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...updatedMedia,
          url: finalUrl
        }),
      })

      if (response.ok) {
        // Update streamers state with the updated media
        setStreamers(prev => prev.map(streamer => {
          if (streamer.id === selectedStreamer?.id) {
            return {
              ...streamer,
              mediaItems: streamer.mediaItems.map(m => 
                m.id === updatedMedia.id ? { ...m, ...updatedMedia, url: finalUrl } : m
              )
            }
          }
          return streamer
        }))
        setEditingMedia(null)
        setUploadingFile(null)
      } else {
        console.error("Failed to update media")
      }
    } catch (error) {
      console.error("Error updating media:", error)
    }
  }

  // Authentication loading and session checks removed for development
  // if (status === "loading") {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center">
  //       <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
  //     </div>
  //   )
  // }

  // if (!session) {
  //   return null
  // }

  // const handleSignOut = () => {
  //   signOut({ callbackUrl: "/" })
  // }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Tv className="h-8 w-8 text-primary-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">TV Guide</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">
                  TV Guide Dashboard
                </span>
              </div>
              {/* Sign out button removed for development */}
              {/* <button
                onClick={handleSignOut}
                className="text-gray-500 hover:text-gray-700 p-2 rounded-md"
              >
                <LogOut className="h-5 w-5" />
              </button> */}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Streaming Schedule
              </h1>
              <p className="text-gray-600">
                Manage your streamers and their content. Information scrolls from bottom to top.
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 flex items-center space-x-2"
            >
              <Plus className="h-5 w-5" />
              <span>Add Streamer</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-primary-100 p-3 rounded-lg">
                <Tv className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Streamers</p>
                <p className="text-2xl font-bold text-gray-900">{streamers?.length || 0}</p>
              </div>
            </div>
          </div>


          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-yellow-100 p-3 rounded-lg">
                <User className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Genres</p>
                <p className="text-2xl font-bold text-gray-900">
                  {streamers ? new Set(streamers.map(s => s.genre)).size : 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Streaming Schedule Display */}
        <div className="mb-8">
          {isLoading ? (
            <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <StreamingSchedule streamers={streamers || []} />
          )}
        </div>

        {/* Streamers List */}
        {streamers && streamers.length > 0 && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">All Streamers</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {streamers?.map((streamer) => (
                  <div key={streamer.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow relative">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-gray-900">{streamer.name}</h3>
                      <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded-full">
                        {streamer.genre}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{streamer.schedule}</p>
                    {streamer.description && (
                      <p className="text-sm text-gray-500 mb-3">{streamer.description}</p>
                    )}
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                      <span>{streamer.mediaItems.length} media items</span>
                      <span>Added {new Date(streamer.createdAt).toLocaleDateString()}</span>
                    </div>
                    
                    {/* Edit/Delete Buttons */}
                    <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
                      <button
                        onClick={() => handleEdit(streamer)}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => setSelectedStreamer(streamer)}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                      >
                        <Upload className="h-4 w-4" />
                        Media ({streamer.mediaItems.length})
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(streamer.id)}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Streamer Modal */}
      <AddStreamerModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSuccess={handleStreamerAdded}
        editStreamer={editingStreamer}
      />

      {/* Delete Streamer Confirmation Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Delete Streamer?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this streamer? This action cannot be undone and will remove all associated media.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Media Management Modal */}
      {selectedStreamer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-900">
                Media for {selectedStreamer.name}
              </h2>
              <button
                onClick={() => setSelectedStreamer(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6">
              {selectedStreamer.mediaItems && selectedStreamer.mediaItems.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedStreamer.mediaItems.map((media) => (
                    <div key={media.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      {/* Media Preview */}
                      <div className="mb-3 bg-gray-100 rounded-lg overflow-hidden" style={{ height: '150px' }}>
                        {media.type === 'image' || media.type === 'gif' ? (
                          <img
                            src={media.url}
                            alt={media.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <video
                            src={media.url}
                            className="w-full h-full object-cover"
                            poster={media.thumbnail}
                          />
                        )}
                      </div>
                      
                      <h4 className="font-semibold text-gray-900 mb-1">{media.title}</h4>
                      <p className="text-sm text-gray-600 mb-3">
                        Type: <span className="capitalize">{media.type}</span>
                        {media.duration && ` • ${Math.floor(media.duration / 60)}:${(media.duration % 60).toString().padStart(2, '0')}`}
                      </p>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleMediaEdit(media)}
                          className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteMediaConfirm({ mediaId: media.id, streamerId: selectedStreamer.id })}
                          className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Upload className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No media items yet</p>
                  <p className="text-sm">Add media to this streamer to see them here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Media Modal */}
      {editingMedia && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Edit Media</h3>
              <button
                onClick={() => setEditingMedia(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault()
              handleMediaUpdate(editingMedia)
            }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={editingMedia.title}
                  onChange={(e) => setEditingMedia({ ...editingMedia, title: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Media Source
                </label>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setUploadingFile(null)
                        document.getElementById('media-url-input')?.focus()
                      }}
                      className={`flex-1 px-4 py-2 border rounded-lg ${
                        !uploadingFile
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      Use URL
                    </button>
                    <label className={`flex-1 px-4 py-2 border rounded-lg text-center cursor-pointer ${
                      uploadingFile
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}>
                      <input
                        type="file"
                        accept="image/*,video/*,.gif"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) {
                            setUploadingFile(file)
                          }
                        }}
                        className="hidden"
                      />
                      Upload File
                    </label>
                  </div>
                  
                  {uploadingFile ? (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-900">
                        📁 {uploadingFile.name} ({(uploadingFile.size / 1024 / 1024).toFixed(2)} MB)
                      </p>
                      <p className="text-xs text-blue-700 mt-1">
                        This file will be uploaded when you save
                      </p>
                    </div>
                  ) : (
                    <input
                      id="media-url-input"
                      type="url"
                      value={editingMedia.url}
                      onChange={(e) => setEditingMedia({ ...editingMedia, url: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
                      placeholder="https://example.com/media.mp4"
                      required={!uploadingFile}
                    />
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type
                </label>
                <select
                  value={editingMedia.type}
                  onChange={(e) => setEditingMedia({ ...editingMedia, type: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
                >
                  <option value="video">Video</option>
                  <option value="clip">Clip</option>
                  <option value="image">Image</option>
                  <option value="gif">GIF</option>
                </select>
              </div>
              
              {(editingMedia.type === 'video' || editingMedia.type === 'clip') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (seconds)
                  </label>
                  <input
                    type="number"
                    value={editingMedia.duration || ''}
                    onChange={(e) => setEditingMedia({ ...editingMedia, duration: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
                  />
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Thumbnail URL (optional)
                </label>
                <input
                  type="url"
                  value={editingMedia.thumbnail || ''}
                  onChange={(e) => setEditingMedia({ ...editingMedia, thumbnail: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
                />
              </div>
              
              <div className="flex items-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setEditingMedia(null)
                    setUploadingFile(null)
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  {uploadingFile ? 'Upload & Save' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Media Confirmation Dialog */}
      {deleteMediaConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Delete Media?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this media item? This action cannot be undone.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDeleteMediaConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleMediaDelete(deleteMediaConfirm.mediaId, deleteMediaConfirm.streamerId)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

"use client"

// Authentication removed for development
// import { useSession, signOut } from "next-auth/react"
// import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Tv, User, Settings, LogOut, Plus, Upload } from "lucide-react"
import AddStreamerModal from "@/components/AddStreamerModal"
import StreamingSchedule from "@/components/StreamingSchedule"

export default function Dashboard() {
  // Authentication removed for development
  // const { data: session, status } = useSession()
  // const router = useRouter()
  const [streamers, setStreamers] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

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
                  <div key={streamer.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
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
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>{streamer.mediaItems.length} media items</span>
                      <span>Added {new Date(streamer.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Streamer Modal */}
      <AddStreamerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleStreamerAdded}
      />
    </div>
  )
}

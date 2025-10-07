import { NextRequest, NextResponse } from "next/server"
// Authentication removed for development
// import { getServerSession } from "next-auth"
// import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    // For development, always use dummy data
    console.log("Using dummy data for development")
    
    // Dummy data for development
      const streamers = [
        {
          id: "1",
          name: "GamingPro",
          genre: "Gaming",
          schedule: "Monday, Wednesday, Friday 7:00 PM - 10:00 PM EST",
          description: "Professional gaming streamer specializing in FPS games and strategy",
          createdAt: new Date("2024-01-15").toISOString(),
          updatedAt: new Date("2024-01-15").toISOString(),
          userId: "user1",
          mediaItems: [
            {
              id: "media1",
              title: "Epic Headshot Compilation",
              type: "video",
              url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
              thumbnail: "https://via.placeholder.com/300x200/4F46E5/FFFFFF?text=Gaming+Clip",
              duration: 120,
              createdAt: new Date("2024-01-16").toISOString(),
              streamerId: "1"
            },
            {
              id: "media2",
              title: "Gaming Setup Tour",
              type: "image",
              url: "https://via.placeholder.com/800x600/10B981/FFFFFF?text=Gaming+Setup",
              thumbnail: "https://via.placeholder.com/300x200/10B981/FFFFFF?text=Setup",
              duration: null,
              createdAt: new Date("2024-01-17").toISOString(),
              streamerId: "1"
            },
            {
              id: "media3",
              title: "Pro Gaming Tips",
              type: "video",
              url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
              thumbnail: "https://via.placeholder.com/300x200/EF4444/FFFFFF?text=Tips",
              duration: 300,
              createdAt: new Date("2024-01-18").toISOString(),
              streamerId: "1"
            }
          ],
          user: {
            name: "John Doe",
            email: "john@example.com"
          }
        },
        {
          id: "2",
          name: "ArtMaster",
          genre: "Art",
          schedule: "Tuesday, Thursday 2:00 PM - 5:00 PM EST",
          description: "Digital artist creating amazing illustrations and character designs",
          createdAt: new Date("2024-01-10").toISOString(),
          updatedAt: new Date("2024-01-10").toISOString(),
          userId: "user2",
          mediaItems: [
            {
              id: "media4",
              title: "Speed Drawing: Fantasy Character",
              type: "video",
              url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
              thumbnail: "https://via.placeholder.com/300x200/F59E0B/FFFFFF?text=Art+Process",
              duration: 1800,
              createdAt: new Date("2024-01-12").toISOString(),
              streamerId: "2"
            },
            {
              id: "media5",
              title: "Finished Artwork Gallery",
              type: "image",
              url: "https://via.placeholder.com/800x600/8B5CF6/FFFFFF?text=Art+Gallery",
              thumbnail: "https://via.placeholder.com/300x200/8B5CF6/FFFFFF?text=Gallery",
              duration: null,
              createdAt: new Date("2024-01-13").toISOString(),
              streamerId: "2"
            }
          ],
          user: {
            name: "Jane Smith",
            email: "jane@example.com"
          }
        },
        {
          id: "3",
          name: "CookingQueen",
          genre: "Cooking",
          schedule: "Monday, Wednesday, Friday 6:00 PM - 8:00 PM EST",
          description: "Professional chef sharing cooking techniques and delicious recipes",
          createdAt: new Date("2024-01-08").toISOString(),
          updatedAt: new Date("2024-01-08").toISOString(),
          userId: "user3",
          mediaItems: [
            {
              id: "media6",
              title: "Italian Pasta Masterclass",
              type: "video",
              url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
              thumbnail: "https://via.placeholder.com/300x200/DC2626/FFFFFF?text=Cooking",
              duration: 2400,
              createdAt: new Date("2024-01-09").toISOString(),
              streamerId: "3"
            },
            {
              id: "media7",
              title: "Kitchen Setup",
              type: "image",
              url: "https://via.placeholder.com/800x600/F97316/FFFFFF?text=Kitchen",
              thumbnail: "https://via.placeholder.com/300x200/F97316/FFFFFF?text=Kitchen",
              duration: null,
              createdAt: new Date("2024-01-10").toISOString(),
              streamerId: "3"
            }
          ],
          user: {
            name: "Maria Garcia",
            email: "maria@example.com"
          }
        },
        {
          id: "4",
          name: "TechReviewer",
          genre: "Technology",
          schedule: "Tuesday, Thursday 3:00 PM - 6:00 PM EST",
          description: "Latest tech reviews, unboxings, and gadget comparisons",
          createdAt: new Date("2024-01-05").toISOString(),
          updatedAt: new Date("2024-01-05").toISOString(),
          userId: "user4",
          mediaItems: [
            {
              id: "media8",
              title: "iPhone 15 Pro Review",
              type: "video",
              url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
              thumbnail: "https://via.placeholder.com/300x200/1F2937/FFFFFF?text=iPhone+Review",
              duration: 1800,
              createdAt: new Date("2024-01-06").toISOString(),
              streamerId: "4"
            },
            {
              id: "media9",
              title: "Gaming Laptop Setup",
              type: "image",
              url: "https://via.placeholder.com/800x600/6366F1/FFFFFF?text=Gaming+Laptop",
              thumbnail: "https://via.placeholder.com/300x200/6366F1/FFFFFF?text=Laptop",
              duration: null,
              createdAt: new Date("2024-01-07").toISOString(),
              streamerId: "4"
            }
          ],
          user: {
            name: "Alex Chen",
            email: "alex@example.com"
          }
        },
        {
          id: "5",
          name: "FitnessGuru",
          genre: "Fitness",
          schedule: "Monday, Wednesday, Friday 7:00 AM - 8:00 AM EST",
          description: "Morning workout routines and fitness motivation",
          createdAt: new Date("2024-01-03").toISOString(),
          updatedAt: new Date("2024-01-03").toISOString(),
          userId: "user5",
          mediaItems: [
            {
              id: "media10",
              title: "HIIT Workout Session",
              type: "video",
              url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
              thumbnail: "https://via.placeholder.com/300x200/059669/FFFFFF?text=HIIT+Workout",
              duration: 1800,
              createdAt: new Date("2024-01-04").toISOString(),
              streamerId: "5"
            },
            {
              id: "media11",
              title: "Home Gym Setup",
              type: "image",
              url: "https://via.placeholder.com/800x600/7C3AED/FFFFFF?text=Home+Gym",
              thumbnail: "https://via.placeholder.com/300x200/7C3AED/FFFFFF?text=Gym",
              duration: null,
              createdAt: new Date("2024-01-05").toISOString(),
              streamerId: "5"
            }
          ],
          user: {
            name: "Sarah Johnson",
            email: "sarah@example.com"
          }
        },
        {
          id: "6",
          name: "MusicMaker",
          genre: "Music",
          schedule: "Tuesday, Thursday 8:00 PM - 11:00 PM EST",
          description: "Live music production and instrument tutorials",
          createdAt: new Date("2024-01-01").toISOString(),
          updatedAt: new Date("2024-01-01").toISOString(),
          userId: "user6",
          mediaItems: [
            {
              id: "media12",
              title: "Piano Tutorial: Jazz Chords",
              type: "video",
              url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
              thumbnail: "https://via.placeholder.com/300x200/EC4899/FFFFFF?text=Piano+Tutorial",
              duration: 2400,
              createdAt: new Date("2024-01-02").toISOString(),
              streamerId: "6"
            },
            {
              id: "media13",
              title: "Studio Equipment",
              type: "image",
              url: "https://via.placeholder.com/800x600/F59E0B/FFFFFF?text=Music+Studio",
              thumbnail: "https://via.placeholder.com/300x200/F59E0B/FFFFFF?text=Studio",
              duration: null,
              createdAt: new Date("2024-01-03").toISOString(),
              streamerId: "6"
            }
          ],
          user: {
            name: "Mike Wilson",
            email: "mike@example.com"
          }
        },
        {
          id: "7",
          name: "TravelVlogger",
          genre: "Travel",
          schedule: "Saturday, Sunday 10:00 AM - 2:00 PM EST",
          description: "Exploring amazing destinations and sharing travel tips",
          createdAt: new Date("2023-12-28").toISOString(),
          updatedAt: new Date("2023-12-28").toISOString(),
          userId: "user7",
          mediaItems: [
            {
              id: "media14",
              title: "Tokyo Food Tour",
              type: "video",
              url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
              thumbnail: "https://via.placeholder.com/300x200/0891B2/FFFFFF?text=Tokyo+Food",
              duration: 3600,
              createdAt: new Date("2023-12-29").toISOString(),
              streamerId: "7"
            },
            {
              id: "media15",
              title: "Travel Gear Setup",
              type: "image",
              url: "https://via.placeholder.com/800x600/0D9488/FFFFFF?text=Travel+Gear",
              thumbnail: "https://via.placeholder.com/300x200/0D9488/FFFFFF?text=Gear",
              duration: null,
              createdAt: new Date("2023-12-30").toISOString(),
              streamerId: "7"
            }
          ],
          user: {
            name: "Emma Davis",
            email: "emma@example.com"
          }
        },
        {
          id: "8",
          name: "CodeNinja",
          genre: "Programming",
          schedule: "Monday, Wednesday, Friday 9:00 PM - 11:00 PM EST",
          description: "Live coding sessions and programming tutorials",
          createdAt: new Date("2023-12-25").toISOString(),
          updatedAt: new Date("2023-12-25").toISOString(),
          userId: "user8",
          mediaItems: [
            {
              id: "media16",
              title: "React Tutorial: Building Apps",
              type: "video",
              url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
              thumbnail: "https://via.placeholder.com/300x200/3B82F6/FFFFFF?text=React+Tutorial",
              duration: 5400,
              createdAt: new Date("2023-12-26").toISOString(),
              streamerId: "8"
            },
            {
              id: "media17",
              title: "Coding Setup",
              type: "image",
              url: "https://via.placeholder.com/800x600/1E40AF/FFFFFF?text=Coding+Setup",
              thumbnail: "https://via.placeholder.com/300x200/1E40AF/FFFFFF?text=Setup",
              duration: null,
              createdAt: new Date("2023-12-27").toISOString(),
              streamerId: "8"
            }
          ],
        user: {
            name: "David Lee",
            email: "david@example.com"
          }
        }
      ]
    return NextResponse.json(streamers)
  } catch (error) {
    console.error("Error fetching streamers:", error)
    return NextResponse.json(
      { error: "Failed to fetch streamers" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // Authentication removed for development
    // const session = await getServerSession(authOptions)
    
    // if (!session?.user?.id) {
    //   return NextResponse.json(
    //     { error: "Unauthorized" },
    //     { status: 401 }
    //   )
    // }

    const { name, genre, schedule, description } = await request.json()

    if (!name || !genre || !schedule) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    try {
      // Try to create in database first
    const streamer = await prisma.streamer.create({
      data: {
        name,
        genre,
        schedule,
        description,
          userId: "mock-user", // Using mock user ID for development
      },
      include: {
        mediaItems: true,
        user: {
          select: {
            name: true,
            email: true,
          }
        }
      }
    })
      return NextResponse.json(streamer, { status: 201 })
    } catch (dbError) {
      console.log("Database not available, using mock response:", dbError)
      
      // Fallback mock response for development
      const newStreamer = {
        id: Date.now().toString(),
        name,
        genre,
        schedule,
        description,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userId: "mock-user",
        mediaItems: [],
        user: {
          name: "Mock User",
          email: "mock@example.com"
        }
      }
      return NextResponse.json(newStreamer, { status: 201 })
    }
  } catch (error) {
    console.error("Error creating streamer:", error)
    return NextResponse.json(
      { error: "Failed to create streamer" },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, name, genre, schedule, description } = await request.json()

    if (!id || !name || !genre || !schedule) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    try {
      const streamer = await prisma.streamer.update({
        where: { id },
        data: {
          name,
          genre,
          schedule,
          description,
          updatedAt: new Date(),
        },
        include: {
          mediaItems: true,
          user: {
            select: {
              name: true,
              email: true,
            }
          }
        }
      })
      return NextResponse.json(streamer)
    } catch (dbError) {
      console.log("Database not available, using mock response:", dbError)
      
      const updatedStreamer = {
        id,
        name,
        genre,
        schedule,
        description,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userId: "mock-user",
        mediaItems: [],
        user: {
          name: "Mock User",
          email: "mock@example.com"
        }
      }
      return NextResponse.json(updatedStreamer)
    }
  } catch (error) {
    console.error("Error updating streamer:", error)
    return NextResponse.json(
      { error: "Failed to update streamer" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: "Streamer ID is required" },
        { status: 400 }
      )
    }

    try {
      await prisma.streamer.delete({
        where: { id }
      })
      return NextResponse.json({ success: true, message: "Streamer deleted successfully" })
    } catch (dbError) {
      console.log("Database not available, using mock response:", dbError)
      return NextResponse.json({ success: true, message: "Streamer deleted successfully (mock)" })
    }
  } catch (error) {
    console.error("Error deleting streamer:", error)
    return NextResponse.json(
      { error: "Failed to delete streamer" },
      { status: 500 }
    )
  }
}

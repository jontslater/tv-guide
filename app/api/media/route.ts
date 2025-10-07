import { NextRequest, NextResponse } from "next/server"
// Authentication and database removed for development
// import { getServerSession } from "next-auth"
// import { authOptions } from "@/lib/auth"
// import { prisma } from "@/lib/prisma"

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

    const { title, type, url, thumbnail, duration, streamerId } = await request.json()

    if (!title || !type || !url || !streamerId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Mock media item creation for development
    const newMediaItem = {
      id: Date.now().toString(),
      title,
      type,
      url,
      thumbnail,
      duration,
      streamerId,
      userId: "mock-user",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      streamer: {
        id: streamerId,
        name: "Mock Streamer",
        user: {
          name: "Mock User",
          email: "mock@example.com"
        }
      }
    }

    return NextResponse.json(newMediaItem, { status: 201 })
  } catch (error) {
    console.error("Error creating media item:", error)
    return NextResponse.json(
      { error: "Failed to create media item" },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Return empty array for now since media items are included with streamers
    return NextResponse.json([])
  } catch (error) {
    console.error("Error fetching media items:", error)
    return NextResponse.json(
      { error: "Failed to fetch media items" },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, title, type, url, thumbnail, duration } = await request.json()

    if (!id || !title || !type || !url) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Mock media item update for development
    const updatedMediaItem = {
      id,
      title,
      type,
      url,
      thumbnail,
      duration,
      updatedAt: new Date().toISOString(),
    }

    return NextResponse.json(updatedMediaItem)
  } catch (error) {
    console.error("Error updating media item:", error)
    return NextResponse.json(
      { error: "Failed to update media item" },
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
        { error: "Media ID is required" },
        { status: 400 }
      )
    }

    // Mock deletion - in production, would delete from database
    return NextResponse.json({ success: true, message: "Media deleted successfully" })
  } catch (error) {
    console.error("Error deleting media item:", error)
    return NextResponse.json(
      { error: "Failed to delete media item" },
      { status: 500 }
    )
  }
}

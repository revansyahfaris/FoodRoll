import { NextRequest, NextResponse } from "next/server";
import { getPlaceDetails } from "@/lib/places";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ placeId: string }> }
) {
  try {
    const { placeId } = await params;
    
    if (!placeId) {
      return NextResponse.json(
        { success: false, error: "placeId is required" },
        { status: 400 }
      );
    }

    const restaurant = await getPlaceDetails(placeId);

    return NextResponse.json({
      success: true,
      restaurant
    });
  } catch (error) {
    console.error("Get restaurant error:", error);
    return NextResponse.json(
      { success: false, error: "Restaurant not found or error fetching details" },
      { status: 404 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { SpinRequestSchema } from "@/types/schemas";
import { nearbySearch, getPlaceDetails } from "@/lib/places";
import { getCache, setCache } from "@/lib/redis";
import { recordRestaurantShown, createTables } from "@/lib/db";
import { extractMenuPrices, analyzeReviewPriceSentiment } from "@/lib/gemini";
import { Restaurant, PriceEstimate } from "@/types";

export async function POST(req: NextRequest) {
  try {
    // Ensure tables exist in database
    await createTables();

    const body = await req.json();
    const validated = SpinRequestSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.format() },
        { status: 400 }
      );
    }

    const { lat, lng, radius, minRating, maxBudget, openNow, category, skipIds } = validated.data;

    // 1. Check Cache for Nearby Search
    const cacheKey = `places:${lat.toFixed(2)}:${lng.toFixed(2)}:${radius}:${category}:${openNow}`;
    let candidates = await getCache<Partial<Restaurant>[]>(cacheKey);

    if (!candidates) {
      candidates = await nearbySearch(lat, lng, radius, category, openNow);
      await setCache(cacheKey, candidates, 900); // 15 mins
    }

    // 2. Filter by SkipIds only (Rating will be checked after fetching details in the loop)
    const filtered = candidates.filter(
      (c) => !skipIds.includes(c.place_id!)
    );

    if (filtered.length === 0) {
      return NextResponse.json({
        success: true,
        restaurant: null,
        meta: { total_candidates: candidates.length, filtered_count: 0, budget_filter_source: "none" }
      });
    }

    // 3. Shuffle and pick a few to check budget and actual rating
    const shuffled = filtered.sort(() => 0.5 - Math.random());
    
    let selectedRestaurant: Restaurant | null = null;
    let budgetSource = "none";

    // Limit the loop to avoid too many API calls
    const maxAttempts = Math.min(shuffled.length, 10);

    for (let i = 0; i < maxAttempts; i++) {
      const candidate = shuffled[i];
      const details = await getPlaceDetails(candidate.place_id!);
      
      // Check if this restaurant matches our rating filter
      if (details.rating < minRating) {
        continue;
      }

      if (!maxBudget) {
        selectedRestaurant = details;
        budgetSource = "none";
        break;
      }

      // Budget check logic
      const estimate = await getBudgetEstimate(details);
      
      if (estimate.min === null || estimate.min <= maxBudget) {
        selectedRestaurant = { ...details, price_estimate: estimate };
        budgetSource = estimate.source;
        break;
      }
    }

    if (selectedRestaurant) {
      await recordRestaurantShown(selectedRestaurant.place_id, selectedRestaurant.name);
      return NextResponse.json({
        success: true,
        restaurant: selectedRestaurant,
        meta: {
          total_candidates: candidates.length,
          filtered_count: filtered.length,
          budget_filter_source: budgetSource
        }
      });
    }

    return NextResponse.json({
      success: true,
      restaurant: null,
      meta: {
        total_candidates: candidates.length,
        filtered_count: filtered.length,
        budget_filter_source: "none",
        message: "No restaurant found within your budget."
      }
    });

  } catch (error) {
    console.error("Spin error:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

async function getBudgetEstimate(restaurant: Restaurant): Promise<PriceEstimate> {
  // 1. Try Cache
  const cacheKey = `budget:${restaurant.place_id}`;
  const cached = await getCache<PriceEstimate>(cacheKey);
  if (cached) return cached;

  // 2. Try Gemini Vision (if photos available)
  const menuPhoto = restaurant.photos?.[0]; // Simplified: just take first photo for now
  if (menuPhoto) {
    const items = await extractMenuPrices(menuPhoto.url);
    if (items.length > 0) {
      const prices = items.map(i => i.price);
      const estimate: PriceEstimate = {
        min: Math.min(...prices),
        max: Math.max(...prices),
        source: 'gemini_vision',
        confidence: 'high'
      };
      await setCache(cacheKey, estimate, 604800); // 7 days
      return estimate;
    }
  }

  // 3. Fallback to Review Sentiment
  // @ts-expect-error - reviews might not exist in type yet but Google returns it
  const reviews = (restaurant.reviews || []).map((r: { text: string }) => r.text).filter(Boolean);
  if (reviews.length > 0) {
    const sentiment = await analyzeReviewPriceSentiment(reviews);
    if (sentiment.source !== 'none') {
      const estimate: PriceEstimate = {
        min: sentiment.min || null,
        max: sentiment.max || null,
        source: 'gemini_review',
        confidence: sentiment.confidence as 'high' | 'medium' | 'low' || 'low'
      };
      await setCache(cacheKey, estimate, 172800); // 2 days
      return estimate;
    }
  }

  // 4. Fallback to price_level
  if (restaurant.price_level !== undefined) {
    // Map price_level (0-4) to rough IDR ranges
    const mapping: Record<number, { min: number, max: number }> = {
      0: { min: 0, max: 10000 },
      1: { min: 10000, max: 30000 },
      2: { min: 30000, max: 100000 },
      3: { min: 100000, max: 300000 },
      4: { min: 300000, max: 1000000 },
    };
    const range = mapping[restaurant.price_level];
    return {
      min: range.min,
      max: range.max,
      source: 'price_level',
      confidence: 'low'
    };
  }

  return { min: null, max: null, source: 'none', confidence: 'low' };
}

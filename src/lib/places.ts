import { Restaurant } from "../types";

const GOOGLE_PLACES_KEY = process.env.GOOGLE_PLACES_KEY;
const USE_MOCK_DATA = process.env.USE_MOCK_DATA === "true";

// Data simulasi yang menyerupai format asli Google Places API
const MOCK_RESTAURANTS: Restaurant[] = [
  {
    place_id: "ChIJN1t_tDeuEmsRUsoyG83frY4", // Format ID asli Google
    name: "Warteg Bahari Jaya",
    address: "Jl. Ngesrep Timur V No.12, Semarang",
    rating: 4.5,
    user_ratings_total: 128,
    price_level: 1,
    distance_meters: 350,
    open_now: true,
    opening_hours: {
      weekday_text: [
        "Senin: 07.00–21.00",
        "Selasa: 07.00–21.00",
        "Rabu: 07.00–21.00",
        "Kamis: 07.00–21.00",
        "Jumat: 07.00–21.00",
        "Sabtu: 07.00–21.00",
        "Minggu: Tutup"
      ],
      open_now: true,
    },
    photos: [
      {
        url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
        width: 800,
        height: 600,
      },
      {
        url: "https://i.pinimg.com/736x/8a/92/7d/8a927d63d0825313f8c8728d689658f3.jpg",
        width: 800,
        height: 1200,
        is_menu_photo: true
      }
    ],
    maps_url: "https://maps.google.com/?q=Warteg+Bahari+Jaya+Semarang",
  },
  {
    place_id: "ChIJvX_V5v_sQS4RzG_vL_XvXvX",
    name: "Mie Ayam Gajah Jaya",
    address: "Jl. Sultan Agung No.129, Semarang",
    rating: 4.2,
    user_ratings_total: 540,
    price_level: 1,
    distance_meters: 850,
    open_now: true,
    photos: [
      {
        url: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80",
        width: 800,
        height: 600,
      }
    ],
    maps_url: "https://maps.google.com/?q=Mie+Ayam+Gajah+Jaya+Semarang",
  }
];

/**
 * Mencari restoran terdekat.
 * Menggunakan Google Places API jika key tersedia, 
 * atau jatuh ke Mock Data untuk tujuan demonstrasi.
 */
export async function nearbySearch(
  lat: number,
  lng: number,
  radius: number,
  category: string,
  openNow: boolean
): Promise<Partial<Restaurant>[]> {
  // Gunakan Mock Data jika diaktifkan atau jika API key tidak ada
  if (USE_MOCK_DATA || !GOOGLE_PLACES_KEY) {
    console.log("Mock Mode: Returning simulated Google Places data.");
    return MOCK_RESTAURANTS.map(r => ({
      place_id: r.place_id,
      name: r.name,
      rating: r.rating,
      price_level: r.price_level,
      distance_meters: r.distance_meters,
      photos: r.photos
    }));
  }

  // Real Google Places implementation
  const type = category === "all" ? "restaurant" : category;
  const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=${type}&opennow=${openNow}&key=${GOOGLE_PLACES_KEY}`;

  const res = await fetch(url);
  const data = await res.json();

  if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    throw new Error(`Google Places API error: ${data.status}`);
  }

  return (data.results || []).map((item: any) => ({
    place_id: item.place_id,
    name: item.name,
    address: item.vicinity,
    rating: item.rating,
    user_ratings_total: item.user_ratings_total,
    price_level: item.price_level,
    photos: (item.photos || []).map((p: any) => ({
      url: `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${p.photo_reference}&key=${GOOGLE_PLACES_KEY}`,
      width: p.width,
      height: p.height,
    })),
  }));
}

/**
 * Mengambil detail lengkap satu restoran.
 */
export async function getPlaceDetails(placeId: string): Promise<Restaurant> {
  if (USE_MOCK_DATA || placeId.startsWith("ChIJ")) {
    const mock = MOCK_RESTAURANTS.find(r => r.place_id === placeId);
    if (mock) return mock;
    if (USE_MOCK_DATA) return MOCK_RESTAURANTS[0];
  }

  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,formatted_address,rating,user_ratings_total,price_level,opening_hours,photos,reviews,url&key=${GOOGLE_PLACES_KEY}`;

  const res = await fetch(url);
  const data = await res.json();

  if (data.status !== "OK") {
    throw new Error(`Google Places API error: ${data.status}`);
  }

  const result = data.result;

  return {
    place_id: placeId,
    name: result.name,
    address: result.formatted_address,
    rating: result.rating,
    user_ratings_total: result.user_ratings_total,
    price_level: result.price_level,
    opening_hours: result.opening_hours,
    photos: (result.photos || []).map((p: any) => ({
      url: `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${p.photo_reference}&key=${GOOGLE_PLACES_KEY}`,
      width: p.width,
      height: p.height,
    })),
    maps_url: result.url,
  };
}

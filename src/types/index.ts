export interface MenuItem {
  name: string;
  price: number;
}

export interface PriceEstimate {
  min: number | null;
  max: number | null;
  source: 'gemini_vision' | 'gemini_review' | 'price_level' | 'none';
  confidence: 'high' | 'medium' | 'low';
}

export interface Photo {
  url: string;
  width: number;
  height: number;
  is_menu_photo?: boolean;
}

export interface Restaurant {
  place_id: string;
  name: string;
  address: string;
  rating: number;
  user_ratings_total: number;
  price_level?: number;
  distance_meters?: number;
  open_now?: boolean;
  opening_hours?: {
    weekday_text: string[];
    open_now?: boolean;
  };
  photos: Photo[];
  maps_url: string;
  price_estimate?: PriceEstimate;
}

export interface SpinResponse {
  success: boolean;
  restaurant: Restaurant | null;
  meta: {
    total_candidates: number;
    filtered_count: number;
    budget_filter_source: string;
    message?: string;
  };
}

export interface ExtractionResult {
  is_menu_found: boolean;
  items: MenuItem[];
  min_price: number | null;
  max_price: number | null;
  source: string;
  photos_analyzed?: number;
  menu_photos_found?: number;
  cached?: boolean;
}

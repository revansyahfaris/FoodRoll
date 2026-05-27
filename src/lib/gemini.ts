import { GoogleGenerativeAI } from "@google/generative-ai";
import { MenuItem, PriceEstimate } from "../types";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

/**
 * Ekstrak daftar item menu beserta harganya dari URL foto.
 * Mengembalikan array kosong jika tidak ada harga terdeteksi.
 */
export async function extractMenuPrices(photoUrl: string): Promise<MenuItem[]> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });


  const prompt = `
    Kamu adalah sistem ekstraksi data menu restoran.
    Perhatikan gambar ini. Jika ini adalah foto menu atau daftar harga makanan:
    - Ekstrak semua item makanan/minuman beserta harganya dalam Rupiah (IDR).
    - Abaikan foto yang bukan menu (foto makanan jadi, interior, dll).
    
    Kembalikan HANYA JSON dengan format berikut, tanpa teks lain:
    {
      "is_menu": true,
      "items": [
        { "name": "Nama Makanan", "price": 25000 },
        { "name": "Nama Minuman", "price": 8000 }
      ]
    }
    
    Jika bukan foto menu, kembalikan: { "is_menu": false, "items": [] }
  `;

  try {
    const base64Data = await fetchImageAsBase64(photoUrl);
    
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Data,
        },
      },
    ]);

    const text = result.response.text();
    // Clean up potential markdown code blocks
    const cleanedText = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleanedText);
    return parsed.is_menu ? parsed.items : [];
  } catch (error) {
    console.error("Gemini extraction failed:", error);
    return [];
  }
}

/**
 * Analisis teks review untuk mendeteksi sentimen harga.
 * Berguna ketika foto menu tidak tersedia.
 */
export async function analyzeReviewPriceSentiment(
  reviews: string[]
): Promise<Partial<PriceEstimate>> {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });


  const combinedReview = reviews.join("\n---\n");

  const prompt = `
    Analisis review berikut dari sebuah restoran.
    Fokus pada informasi harga dan value for money.
    
    Review:
    ${combinedReview}
    
    Kembalikan HANYA JSON:
    {
      "sentiment": "cheap" | "moderate" | "expensive" | "unknown",
      "estimated_min_price": number | null,
      "estimated_max_price": number | null,
      "confidence": "high" | "medium" | "low"
    }
    
    Contoh: jika review menyebut "harganya 15-25 ribu", 
    estimated_min_price: 15000, estimated_max_price: 25000.
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanedText = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleanedText);
    
    return {
      min: parsed.estimated_min_price,
      max: parsed.estimated_max_price,
      source: 'gemini_review',
      confidence: parsed.confidence
    };
  } catch {
    return {
      source: 'none',
      confidence: 'low'
    };
  }
}

async function fetchImageAsBase64(url: string): Promise<string> {
  const res = await fetch(url);
  const buffer = await res.arrayBuffer();
  return Buffer.from(buffer).toString("base64");
}

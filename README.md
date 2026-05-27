# FoodRoll 🎲 — Restaurant Roulette

**FoodRoll** adalah aplikasi web modern yang dirancang untuk mengatasi "decision fatigue" saat memilih tempat makan. Cukup atur filter budget, jarak, dan rating, lalu biarkan roda roulette memilihkan satu restoran terbaik untukmu.

Aplikasi ini menggunakan **Google Gemini AI** untuk membaca foto menu dan memastikan harga makanan benar-benar sesuai dengan budgetmu.

---

## ✨ Fitur Utama

- **Automatic Location**: Deteksi lokasi pengguna secara real-time untuk mencari restoran terdekat.
- **Roulette Picker**: Animasi roda keberuntungan yang seru untuk memilih satu restoran secara acak.
- **AI-Powered Budget Check**: Menggunakan Gemini Vision untuk mengekstrak harga dari foto menu jika tersedia.
- **Smart Fallback**: Jika foto menu tidak ada, AI akan menganalisis sentimen review pengguna untuk memperkirakan harga.
- **Advanced Filters**: Atur radius pencarian (500m - 5km), kategori makanan, dan rating minimum.
- **Dual Mode**: Mendukung integrasi penuh dengan **Google Places API** dan sistem **Mock Data** untuk keperluan testing/demo.

---

## 🚀 Tech Stack

- **Frontend**: [Next.js](https://nextjs.org/) (App Router), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/)
- **State Management**: [Zustand](https://docs.pmnd.rs/zustand/getting-started/introduction)
- **Animation**: [Framer Motion](https://www.framer.com/motion/)
- **AI Layer**: [Google Gemini API](https://ai.google.dev/) (gemini-1.5-flash)
- **Data Provider**: [Google Places API](https://developers.google.com/maps/documentation/places/web-service/overview) (Primary)
- **Cache**: [Upstash Redis](https://upstash.com/)
- **Database**: [Turso](https://turso.tech/) (LibSQL)

---

## 🛠️ Instalasi

### 1. Clone Repository
```bash
git clone https://github.com/USERNAME/RestaurantRandomizer.git
cd RestaurantRandomizer
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Konfigurasi Environment Variables
Buat file `.env.local` di root directory dan isi dengan kunci berikut:

```bash
# Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Foursquare API (v2)
FOURSQUARE_CLIENT_ID=your_client_id
FOURSQUARE_CLIENT_SECRET=your_client_secret

# Upstash Redis (Cache)
UPSTASH_REDIS_REST_URL=your_redis_url
UPSTASH_REDIS_REST_TOKEN=your_redis_token

# Turso SQLite (Analytics)
TURSO_DATABASE_URL=your_turso_url
TURSO_AUTH_TOKEN=your_turso_token

# Mock Mode (Set to true if you don't have API keys yet)
USE_MOCK_DATA=true
```

### 4. Jalankan Aplikasi
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browsermu.

---

## 🧪 Mock Mode
Jika kamu belum memiliki API key Foursquare, kamu bisa mengaktifkan `USE_MOCK_DATA=true`. Aplikasi akan menggunakan data simulasi restoran populer di Semarang/Jakarta yang sudah dilengkapi dengan URL foto menu asli untuk mengetes fitur ekstraksi AI.

---

## 📁 Struktur Folder

- `src/app`: Routing Next.js dan API Endpoints.
- `src/components`: UI Components (Filter, Roulette, Card).
- `src/lib`: Wrapper untuk Places API, Gemini AI, dan Database.
- `src/store`: State management menggunakan Zustand.
- `src/types`: Definisi TypeScript interfaces dan schemas.

---

## 📄 Lisensi
Proyek ini dibuat untuk tujuan edukasi dan portofolio. Bebas digunakan dan dimodifikasi.

**Dibuat dengan ❤️ oleh [Faris](https://github.com/USERNAME)**

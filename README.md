# Pine Script v6 Strategy Builder

Aplikasi web sederhana untuk membuat strategi TradingView Pine Script v6 secara visual. Tidak perlu install apa pun, cukup buka di browser.

## Fitur

- **28 indikator** siap pakai: RSI, MACD, Stochastic, CCI, Williams %R, Momentum, SMA, EMA, Cross MA, SuperTrend, ADX, Parabolic SAR, Bollinger Bands, ATR, Keltner Channel, Donchian Channel, Volume, VWAP, OBV, Engulfing, Hammer/Shooting Star, Doji, Inside Bar, Pin Bar, Higher High/Lower Low, Pivot Points, Swing High/Low, dan Custom Expression.
- **Sidebar kategori collapsible** — klik header kategori untuk sembunyikan/tampilkan daftar indikator.
- **Output panel bisa hide/show** — klik tombol ▼/▶ di output panel untuk menghemat area layar.
- **Kombinasi kondisi** dengan grup AND/OR.
- **Entry/Exit** untuk long dan short.
- **Generate kode Pine Script v6** yang siap copy-paste ke TradingView.
- **Multi-panel output** — otomatis dipisah jadi 2 script: *Main Strategy* (overlay di chart) dan *Support Panel* untuk indikator oscillator (RSI, MACD, Stochastic, ADX, ATR, CCI, Williams %R, Momentum, OBV, Volume) agar chart utama tidak penuh.
- **Marker pola candlestick** — pola seperti Engulfing, Pin Bar, Hammer/Shooting Star, Doji, dan Inside Bar di-plot sebagai marker (`plotshape`) di candle.
- **Rekomendasi Strategi Pro** — 8 preset strategi populer dengan disclaimer edukasi.
- **Simpan & muat** strategi di browser (localStorage).
- **Export/Import** strategi sebagai file JSON.
- **Dukung project** via Saweria: https://saweria.co/chipulaja
- **Kamus Indikator** — penjelasan detail, rumus sederhana, kapan pakai, cara pakai, pitfalls, dan ilustrasi SVG untuk tiap indikator.
- **Tanpa backend** — HTML/CSS/JS murni + Tailwind CDN.

## Cara Pakai

1. Buka `index.html` di browser, atau jalankan server lokal:
   ```bash
   python -m http.server 8080
   ```
   lalu buka `http://localhost:8080`.
2. Klik indikator di sidebar kiri untuk menambahkan ke kanvas Entry/Exit.
3. Klik tombol **Edit** di setiap blok untuk mengubah parameter.
4. Klik **+ Grup** untuk menggabungkan beberapa indikator dengan AND/OR.
5. Klik **Generate Pine v6** untuk mendapatkan kode.
6. Copy kode dan paste ke Pine Editor di TradingView.
7. Simpan strategi dengan tombol **Simpan** untuk disimpan di browser.

> Butuh panduan lengkap? Lihat **[TUTORIAL.md](TUTORIAL.md)** untuk langkah membuat strategi dari nol beserta contoh-contohnya.

## Deploy ke GitHub Pages

1. Buat repository baru di GitHub.
2. Upload semua file di folder ini ke repository.
3. Buka **Settings > Pages** di repository.
4. Pilih **Deploy from a branch** > pilih `main` / `master` dan folder `/ (root)`.
5. Klik **Save**. Website akan live di `https://username.github.io/nama-repo`.

## Struktur File

```
pinescript-builder/
├── index.html          # UI utama
├── README.md           # Dokumentasi ini
├── TUTORIAL.md         # Panduan langkah demi langkah
├── css/
│   └── style.css       # Styling custom
├── images/             # Ikon aplikasi
├── js/
│   ├── indicators.js   # Definisi indikator & parameter
│   ├── dictionary.js   # Kamus edukasi indikator
│   ├── generator.js    # Generator kode Pine Script v6
│   ├── storage.js      # localStorage & export/import
│   └── app.js          # Logika UI dan drag-drop builder
```

## Catatan

- Aplikasi ini menghasilkan kode Pine Script v6 yang perlu dicoba di TradingView. Beberapa kombinasi indikator mungkin perlu disesuaikan.
- Semua data tersimpan di browser pengguna (localStorage), tidak dikirim ke server manapun.
- Untuk user TradingView gratis, gunakan aplikasi ini untuk eksplorasi strategi sebelum copy-paste ke Pine Editor.

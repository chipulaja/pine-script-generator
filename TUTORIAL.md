# Tutorial: Membuat Strategi Trading dari Nol

Panduan ini akan membantu kamu membuat strategi TradingView Pine Script v6 secara visual menggunakan **Pine Script v6 Strategy Builder**. Tidak perlu menulis kode Pine Script manual; cukup drag-and-drop indikator, atur kondisi, lalu klik **Generate Pine v6**.

---

## 1. Mengenal Antarmuka

Saat membuka aplikasi, kamu akan melihat tiga area utama:

| Area | Fungsi |
|------|--------|
| **Sidebar kiri (Daftar Indikator)** | Tempat semua indikator dikelompokkan berdasarkan kategori: Trend, Momentum, Volatilitas, Volume, Support/Resistance, Price Action. Klik atau drag indikator ke kanvas. |
| **Kanvas tengah** | Empat zona untuk menyusun logika: **Entry Long**, **Exit Long**, **Short Entry**, **Short Exit**. |
| **Toolbar atas** | Tombol **Baru**, **Simpan**, **Muat**, **Export**, **Import**, dan **Generate Pine v6**. |

Jangan lupa tombol **Kamus Indikator** di sidebar untuk membaca penjelasan, rumus, kapan pakai, dan risiko setiap indikator.

---

## 2. Konsep Dasar Strategi

Sebuah strategi trading di builder ini disusun dari empat bagian:

1. **Entry Long** — kapan buka posisi beli (long).
2. **Exit Long** — kapan tutup posisi beli.
3. **Short Entry** — kapan buka posisi jual short (opsional).
4. **Short Exit** — kapan tutup posisi short (opsional).

Setiap kanvas berisi **indikator** dan/atau **grup**. Grup memungkinkan kamu menggabungkan beberapa indikator dengan logika:

- **AND** — semua kondisi harus benar bersamaan.
- **OR** — salah satu kondisi benar saja sudah cukup.

Contoh:
- Entry Long = `EMA 9 crossover EMA 21` **AND** `ADX > 25`
- Entry Long = `RSI < 30` **OR** `Stochastic %K cross over %D`

---

## 3. Langkah Membuat Strategi dari Nol

Ikuti langkah-langkah berikut untuk membuat strategi pertama kamu:

1. Klik **Baru** di toolbar untuk memulai dari strategi kosong.
2. Isi **Nama Strategi** di bagian atas kanan (misalnya "Trend Following EMA + ADX").
3. (Opsional) Atur **Overlay**, **Quantity Type**, dan **Quantity Value**.
4. Cari indikator di sidebar, lalu **drag** ke kanvas **Entry Long**.
5. Klik indikator yang sudah masuk kanvas untuk membuka modal konfigurasi. Atur parameter seperti panjang EMA, kondisi (bullish cross, oversold, dll), lalu klik **Simpan**.
6. Jika ingin kombinasi, klik **+ Grup** di kanvas, lalu drag beberapa indikator ke dalam grup. Ubah operator AND/OR dengan tombol **⇄**.
7. Ulangi langkah 4-6 untuk kanvas **Exit Long**.
8. Klik **Generate Pine v6**.
9. Copy kode Pine Script yang muncul, lalu paste ke Pine Editor di TradingView.
10. Klik **Add to Chart** di TradingView dan periksa hasilnya di Strategy Tester.

> Tip: Selalu **backtest** strategi di akun demo/paper trading sebelum dipakai dengan uang nyata. Hasil masa lalu tidak menjamin hasil masa depan.

---

## 4. Contoh Strategi

### Contoh 1: Trend Following — EMA Cross + ADX Filter

Tujuan: mengikuti trend yang sedang kuat.

**Entry Long:**
- Drag **Cross MA** ke Entry Long.
  - `MA Type`: EMA
  - `Fast Length`: 9
  - `Slow Length`: 21
  - `Direction`: bullish
- Drag **ADX** ke Entry Long.
  - `DI Length`: 14
  - `ADX Smoothing`: 14
  - `Threshold`: 25
  - `Condition`: above

Hasil logika: beli hanya saat EMA 9 memotong ke atas EMA 21 **DAN** ADX di atas 25 (trend cukup kuat).

**Exit Long:**
- Drag **Cross MA** lagi ke Exit Long.
  - Parameter sama, tapi `Direction`: bearish.

Cocok untuk: time frame harian/4H, market trending.

---

### Contoh 2: Swing Momentum — MACD + RSI

Tujuan: menangkap momentum swing di area oversold.

**Entry Long:**
- **MACD**
  - `Condition`: bullish_cross
- **RSI**
  - `Condition`: crosses_up
  - `Oversold`: 30

Hasil logika: beli saat MACD bullish crossover dan RSI keluar dari area oversold (cross di atas 30).

**Exit Long (grup OR):**
- Buat grup OR di Exit Long.
- Dalam grup, tambahkan:
  - **MACD** `Condition`: bearish_cross
  - **RSI** `Condition`: overbought, `Overbought`: 70

Hasil logika: tutup posisi jika MACD bearish crossover **ATAU** RSI masuk area overbought di atas 70.

Cocok untuk: swing trading di time frame 1H–4H.

---

### Contoh 3: Pivot Point Bounce — S1/S2 + Stochastic

Tujuan: memanfaatkan bounce dari level support Pivot Point.

**Entry Long:**
- **Pivot Points**
  - `Anchor`: D
  - `Condition`: support_zone_bounce
- **Stochastic %K %D**
  - `Condition`: oversold_cross
  - `%K Length`: 14
  - `%K Smoothing`: 1
  - `%D Smoothing`: 3
  - `Oversold`: 20

Hasil logika: beli saat harga bounce dari zona S1/S2 Pivot Point dan Stochastic %K cross over %D di area oversold.

**Exit Long (grup OR):**
- Buat grup OR di Exit Long.
- Dalam grup, tambahkan:
  - **Pivot Points** `Condition`: target_r1_r2
  - **Pivot Points** `Condition`: stop_s3

Hasil logika: tutup posisi saat harga mencapai target R1/R2 **ATAU** menembus stop loss S3.

Cocok untuk: intraday dan swing trading dengan level support/resistance yang jelas.

---

### Contoh 4: Volume-Based Accumulation — OBV + Volume + Candlestick

Tujuan: mendeteksi akumulasi lewat volume dan candlestick bullish.

**Entry Long:**
- **OBV**
  - `Condition`: rising
- **Volume**
  - `Condition`: above_ma
  - `Length`: 20
- Buat grup OR di Entry Long, lalu tambahkan:
  - **Engulfing** `Direction`: bullish
  - **Pin Bar** `Direction`: bullish

Hasil logika: beli saat OBV naik, volume di atas rata-rata, **DAN** muncul bullish engulfing **ATAU** bullish pin bar.

**Exit Long (grup OR):**
- Buat grup OR di Exit Long.
- Dalam grup, tambahkan:
  - **EMA**
    - `Length`: 20
    - `Direction`: crosses_down
  - Buat sub-grup AND, lalu tambahkan:
    - **Volume** `Condition`: above_ma
    - **Engulfing** `Direction`: bearish

Hasil logika: tutup posisi jika harga cross under EMA 20 **ATAU** volume tinggi disertai bearish engulfing.

Cocok untuk: market sideways/ranging yang menunjukkan akumulasi.

---

### Contoh 5: Mean Reversion — RSI + Bollinger Bands

Tujuan: mencari peluang pembalikan dari kondisi oversold (sama dengan preset **Rekomendasi Pro** "Mean Reversion: RSI + Bollinger Bands").

**Entry Long:**
- **Bollinger Bands**
  - `Condition`: lower_cross
  - `Length`: 20
  - `Multiplier`: 2
  - `Source`: close
- **RSI**
  - `Condition`: oversold
  - `Oversold`: 30

Hasil logika: beli saat harga cross up dari lower band Bollinger Bands **DAN** RSI di bawah 30.

**Exit Long (grup OR):**
- Buat grup OR di Exit Long.
- Dalam grup, tambahkan:
  - **Bollinger Bands** `Condition`: middle_cross
  - **RSI** `Condition`: overbought, `Overbought`: 70

Hasil logika: tutup posisi saat harga balik ke garis tengah / middle band (cross up basis) **ATAU** RSI di atas 70.

Cocok untuk: market ranging, time frame 1H–4H.

---

## 5. Visualisasi Marker di Chart

Indikator garis seperti Moving Average, Bollinger Bands, VWAP, OBV, dan sebagainya akan otomatis di-plot sebagai garis di chart.

Indikator pola candlestick (Engulfing, Pin Bar, Hammer / Shooting Star, Doji, Inside Bar) tidak menghasilkan garis, melainkan **marker berbentuk simbol** di candle tempat kondisi terpenuhi. Builder akan otomatis menambahkan `plotshape()` di generated code, misalnya:

```pinescript
plotshape((engulfing_xxx > 0) and (engulfing_xxx[1] < 0) and (close > open[1]) and (open < close[1]), title="Bullish Engulfing", text="Eng", location=location.belowbar, color=color.green, style=shape.triangleup, size=size.small)
```

Jenis marker yang muncul:

| Indikator | Arah | Marker | Warna | Teks |
|-----------|------|--------|-------|------|
| Bullish Engulfing | bullish | segitiga ke atas di bawah candle | hijau | Eng |
| Bearish Engulfing | bearish | segitiga ke bawah di atas candle | merah | Eng |
| Hammer | bullish | segitiga ke atas di bawah candle | hijau | Ham |
| Shooting Star | bearish | segitiga ke bawah di atas candle | merah | SS |
| Bullish Pin Bar | bullish | segitiga ke atas di bawah candle | hijau | Pin |
| Bearish Pin Bar | bearish | segitiga ke bawah di atas candle | merah | Pin |
| Doji | netral | tanda X di atas candle | abu-abu | Doji |
| Inside Bar | netral | kotak di atas candle | oranye | IB |

> Catatan: Jika indikator candlestick yang sama dipakai di entry dan exit dengan parameter identik, marker tetap hanya muncul sekali karena sistem deduplikasi.

---

## 6. Multi-Panel: Main dan Support Panel

Pine Script `strategy()` hanya bisa dijalankan di **satu panel** saja. Agar indikator seperti RSI, MACD, Stochastic, Volume, ADX, OBV, ATR, CCI, Williams %R, dan Momentum tidak memadati chart utama, builder menghasilkan **dua script terpisah**:

1. **Main Strategy** — script `strategy(..., overlay=true)` untuk chart utama. Berisi semua indikator yang dibutuhkan logika entry/exit, tapi hanya mem-plot indikator yang berada di **Main Panel**.
2. **Support Panel** — script `indicator(..., overlay=false)` untuk panel bawah. Berisi indikator yang kamu pindahkan ke **Support Panel**, hanya untuk visualisasi.

### Cara pindahkan indikator ke Support Panel

1. Klik indikator di kanvas untuk membuka modal konfigurasi.
2. Di bagian bawah modal, ubah **Panel** dari *Main Panel* menjadi *Support Panel*.
3. Simpan. Indikator akan mendapat badge **Support** di kanvas, dan logikanya tetap masuk di script Main Strategy.

### Indikator yang disarankan ke Support Panel

Builder akan menampilkan tanda `?` di indikator yang lebih cocok di panel bawah. Indikator yang disarankan adalah:

- **Momentum**: RSI, MACD, Stochastic, CCI, Williams %R, Momentum
- **Trend**: ADX
- **Volatilitas**: ATR
- **Volume**: Volume, OBV

Indikator lain seperti Moving Average, Bollinger Bands, VWAP, SuperTrend, Parabolic SAR, Pivot Points, Swing High/Low, dan pola candlestick sebaiknya tetap di Main Panel.

### Cara pakai di TradingView

1. Klik **Generate Pine v6**.
2. Buka tab **Main Strategy**, klik **Copy** (atau **Download**), lalu paste ke Pine Editor TradingView. Klik **Save** dan **Add to Chart**.
3. Buka tab **Support Panel**, klik **Copy** (atau **Download**), lalu buka tab Pine Editor baru, paste, save, dan **Add to Chart** ke panel bawah.
4. Keduanya akan berjalan bersamaan: Main Strategy mengeksekusi logika trading, Support Panel menampilkan indikator bawah.

> Catatan: Indikator di Support Panel tetap ikut dihitung dalam logika Main Strategy. Jadi entry/exit tetap bisa bergantung pada RSI, MACD, Volume, dll. yang berada di support.

---

## 7. Tips Menggunakan Grup AND/OR

Grup adalah kunci membuat strategi yang fleksibel. Berikut pola umum yang sering dipakai:

- **Filter trend + sinyal momentum**: Entry Long = `ADX > 25` (AND) `MACD bullish cross`.
- **Beberapa sinyal entry alternatif**: Entry Long = `RSI crosses up 30` (OR) `Stochastic oversold cross`.
- **Exit multi-layer**: Exit Long = `Take profit target` (OR) `Stop loss` (OR) `Reversal signal`.

Klik tombol **⇄** pada grup untuk berganti antara AND dan OR. Indikator bisa di-drag masuk atau keluar grup.

---

## 8. Dari Builder ke TradingView

Setelah strategi selesai:

1. Klik **Generate Pine v6**.
2. Buka tab **Main Strategy**, lalu klik **Copy** atau **Download**. Paste ke tab **Pine Editor** baru di TradingView, klik **Save**, lalu **Add to Chart**.
3. Jika strategi menggunakan **Support Panel**, buka tab **Support Panel**, klik **Copy** atau **Download**. Buka tab Pine Editor baru, paste, save, lalu **Add to Chart**. Indikator support akan muncul di panel bawah terpisah.
4. Buka **Strategy Tester** untuk melihat equity curve, win rate, profit factor, dan daftar trade.
5. Jika ingin mengubah, kembali ke builder, edit, dan generate ulang.

---

## 9. Catatan Penting

- Semua strategi di builder ini adalah **template edukasi**. Bukan sinyal beli/jual langsung.
- Gunakan **Rekomendasi Pro** untuk memulai dari preset yang sudah divalidasi, lalu modifikasi sesuai kebutuhan.
- Hasil backtest yang bagus di masa lalu tidak menjamin profit di masa depan. Selalu gunakan manajemen risiko (position sizing, stop loss, risk/reward ratio).
- Untuk pertanyaan tentang rumus atau kapan memakai indikator, buka **Kamus Indikator**.

Selamat membuat strategi! 🚀

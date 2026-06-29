/**
 * Pine Script v6 Strategy Builder - Indicator Dictionary
 * Educational reference so users understand each indicator before using it.
 */
const IndicatorDictionary = (function() {
    'use strict';

    const entries = [
        {
            id: 'sma',
            title: 'SMA (Simple Moving Average)',
            category: 'trend',
            what: 'SMA adalah rata-rata harga penutupan selama periode tertentu. Garis ini memperhalus pergerakan harga agar arah trend lebih mudah terbaca.',
            formula: 'SMA = (Harga 1 + Harga 2 + ... + Harga n) / n',
            whenToUse: 'Gunakan SMA untuk melihat arah trend jangka menengah/panjang. Cocok sebagai filter trend sebelum entry.',
            howToUse: 'Jika harga di atas SMA dan SMA menanjak → bias bullish. Jika harga di bawah SMA dan SMA menurun → bias bearish. Jangan entry melawan arah SMA.',
            pitfalls: 'SMA lambat merespons perubahan harga. Sinyal sering terlambat pada market yang volatil.',
            illustration: 'sma'
        },
        {
            id: 'ema',
            title: 'EMA (Exponential Moving Average)',
            category: 'trend',
            what: 'EMA mirip SMA, tapi memberikan bobot lebih besar pada harga terbaru. Hasilnya lebih responsif terhadap perubahan harga.',
            formula: 'EMA_hari_ini = (Harga_hari_ini × k) + (EMA_kemarin × (1 − k)), di mana k = 2/(n+1)',
            whenToUse: 'Pilih EMA jika Anda ingin sinyal lebih cepat dari SMA. Cocok untuk swing trading dan trend following.',
            howToUse: 'EMA dapat digunakan sebagai dynamic support/resistance. Cross EMA cepat vs lambat sering dipakai untuk entry/exit.',
            pitfalls: 'EMA lebih sensitif, jadi bisa menghasilkan sinyal palsu (whipsaw) saat market sideways.',
            illustration: 'ema'
        },
        {
            id: 'cross_ma',
            title: 'Cross MA (Moving Average Crossover)',
            category: 'trend',
            what: 'Cross MA membandingkan dua moving average dengan periode berbeda. Sinyal muncul ketika MA cepat menyeberangi MA lambat.',
            formula: 'Fast MA vs Slow MA. Bullish: Fast MA naik memotong Slow MA dari bawah. Bearish: Fast MA turun memotong Slow MA dari atas.',
            whenToUse: 'Gunakan untuk menangkap awal perubahan trend. Cocok untuk trend following dan swing trading.',
            howToUse: 'Entry long saat fast MA crossover ke atas slow MA. Exit long saat crossunder ke bawah. Tambahkan filter seperti ADX untuk menghindari sinyal palsu.',
            pitfalls: 'Di market sideways, crossover terjadi bolak-balik dan menyebabkan banyak loss. Selalu gunakan filter trend.',
            illustration: 'cross'
        },
        {
            id: 'supertrend',
            title: 'SuperTrend',
            category: 'trend',
            what: 'SuperTrend menggabungkan ATR dengan harga untuk membuat garis trailing stop yang berubah warna sesuai arah trend.',
            formula: 'Upper Band = (High + Low)/2 + (ATR × factor). Lower Band = (High + Low)/2 − (ATR × factor). Warna berubah saat harga menembus band.',
            whenToUse: 'Cocok untuk trend following dengan stop level yang jelas. Bekerja baik di market yang trending kuat.',
            howToUse: 'Entry long saat SuperTrend berubah ke hijau/bawah. Exit saat berubah ke merah/atas. Gunakan sebagai trailing stop.',
            pitfalls: 'Di market ranging/choppy, SuperTrend sering berubah warna terlalu sering. Naikkan factor atau ATR length untuk mengurangi noise.',
            illustration: 'supertrend'
        },
        {
            id: 'adx',
            title: 'ADX (Average Directional Index)',
            category: 'trend',
            what: 'ADX mengukur kekuatan trend, bukan arahnya. Nilai tinggi artinya trend kuat, nilai rendah artinya market lemah atau ranging. Di builder ini ADX dihitung lewat ta.dmi yang mengembalikan +DI, −DI, dan ADX sekaligus.',
            formula: 'ADX = smoothing rata-rata dari DX. DX = 100 × |(+DI) − (−DI)| / ((+DI) + (−DI)). +DI/−DI berasal dari Directional Movement.',
            whenToUse: 'Gunakan ADX sebagai filter sebelum mengikuti sinyal trend. Ideal untuk menghindari entry saat market sideway.',
            howToUse: 'ADX > 25 artinya trend cukup kuat untuk diikuti. ADX < 20 artinya market lemah, sebaiknya tidak entry.',
            pitfalls: 'ADX tidak menunjukkan arah. Hanya mengukur kekuatan. Jangan pakai ADX sendiri sebagai sinyal entry.',
            illustration: 'adx'
        },
        {
            id: 'parabolic_sar',
            title: 'Parabolic SAR',
            category: 'trend',
            what: 'Parabolic SAR menempatkan titik di atas atau di bawah harga untuk menunjukkan arah trend dan titik potensi pembalikan.',
            formula: 'SAR_tomorrow = SAR_today + AF × (EP − SAR_today). AF (Acceleration Factor) meningkat saat trend berlanjut.',
            whenToUse: 'Cocok untuk trailing stop dan menentukan kapan trend berakhir. Biasanya dipakai bersama indikator arah.',
            howToUse: 'Titik di bawah candle = uptrend. Titik di atas candle = downtrend. Entry saat titik pindah posisi.',
            pitfalls: 'Parabolic SAR sangat buruk di market ranging. Titik terus berpindah dan menghasilkan sinyal palsu.',
            illustration: 'sar'
        },
        {
            id: 'rsi',
            title: 'RSI (Relative Strength Index)',
            category: 'momentum',
            what: 'RSI mengukur kecepatan dan perubahan pergerakan harga. Skala 0-100. Mengidentifikasi kondisi overbought dan oversold.',
            formula: 'RSI = 100 − (100 / (1 + RS)), di mana RS = rata-rata gain / rata-rata loss selama n periode.',
            whenToUse: 'Gunakan untuk menemukan area overbought/oversold atau divergensi. Cocok untuk mean reversion.',
            howToUse: 'RSI < 30 = oversold, potensi bounce. RSI > 70 = overbought, potensi turun. Divergensi RSI vs harga bisa sinyal reversal.',
            pitfalls: 'Dalam trend kuat, RSI bisa tetap overbought/oversold lama. Jangan counter-trend tanpa konfirmasi.',
            illustration: 'rsi'
        },
        {
            id: 'macd',
            title: 'MACD (Moving Average Convergence Divergence)',
            category: 'momentum',
            what: 'MACD membandingkan dua EMA untuk melihat momentum. Terdiri dari MACD line, signal line, dan histogram.',
            formula: 'MACD Line = EMA(12) − EMA(26). Signal Line = EMA(9) dari MACD Line. Histogram = MACD − Signal.',
            whenToUse: 'Cocok untuk melihat momentum, perubahan trend, dan divergensi. Bisa dipakai untuk trend following maupun reversal.',
            howToUse: 'Bullish saat MACD crossover ke atas signal. Bearish saat crossunder. Histogram membesar artinya momentum meningkat.',
            pitfalls: 'MACD lagging karena berbasis EMA. Sinyal bisa terlambat saat market bergerak cepat.',
            illustration: 'macd'
        },
        {
            id: 'stochastic',
            title: 'Stochastic Oscillator',
            category: 'momentum',
            what: 'Stochastic membandingkan harga penutupan dengan rentang harga selama periode tertentu. Skala 0-100. Builder memakai ta.stoch untuk %K raw, lalu SMA(%K_raw, kSmoothing) untuk %K dan SMA(%K, dSmoothing) untuk %D.',
            formula: '%K_raw = 100 × (Close − Low_n) / (High_n − Low_n). %K = SMA(%K_raw, kSmoothing). %D = SMA(%K, dSmoothing).',
            whenToUse: 'Gunakan untuk menemukan kondisi overbought/oversold di market ranging. Cocok untuk mean reversion.',
            howToUse: 'Beli saat %K memotong %D dari bawah di area oversold. Jual saat %K memotong %D dari atas di area overbought.',
            pitfalls: 'Sangat buruk di trend kuat. Stochastic bisa tetap di overbought/oversold saat trend berlanjut.',
            illustration: 'stochastic'
        },
        {
            id: 'cci',
            title: 'CCI (Commodity Channel Index)',
            category: 'momentum',
            what: 'CCI mengukur seberapa jauh harga menyimpang dari rata-rata statistik. Biasa digunakan untuk siklus.',
            formula: 'CCI = (Typical Price − SMA Typical Price) / (0.015 × Mean Deviation). Typical Price = (High + Low + Close)/3.',
            whenToUse: 'Cocok untuk menemukan kondisi overbought/oversold dan siklus. Sering dipakai di komoditas.',
            howToUse: 'CCI > 100 overbought, CCI < −100 oversold. Cross 0 ke atas/bawah bisa sinyal arah.',
            pitfalls: 'Sama seperti RSI/Stochastic, bisa salah di trend kuat. Gunakan sebagai pelengkap, bukan sinyal utama.',
            illustration: 'cci'
        },
        {
            id: 'williams_r',
            title: 'Williams %R',
            category: 'momentum',
            what: 'Williams %R mengukur posisi harga penutupan relatif terhadap rentang high-low periode tertentu. Mirip Stochastic tapi invert.',
            formula: '%R = −100 × (High_n − Close) / (High_n − Low_n)',
            whenToUse: 'Gunakan untuk identifikasi overbought/oversold. Rentang −100 sampai 0.',
            howToUse: '%R dekat −100 = oversold. %R dekat 0 = overbought. Cross level −80/−20 bisa sinyal.',
            pitfalls: 'Sangat sensitif. Banyak noise di timeframe rendah. Kombinasikan dengan filter trend.',
            illustration: 'williams'
        },
        {
            id: 'momentum',
            title: 'Momentum',
            category: 'momentum',
            what: 'Momentum indikator mengukur perubahan harga absolut selama n periode. Positif artinya harga naik, negatif artinya turun. Builder ini memakai selisih harga (bukan rasio).',
            formula: 'Momentum = Source_sekarang − Source_n_bar_lalu (di builder: source - source[length]).',
            whenToUse: 'Cocok untuk melihat kekuatan pergerakan harga. Bisa dipakai untuk konfirmasi arah.',
            howToUse: 'Momentum positif dan meningkat = bullish. Momentum negatif dan menurun = bearish. Cross 0 bisa sinyal perubahan.',
            pitfalls: 'Sangat rawan noise. Periode pendek menghasilkan sinyal banyak, periode panjang terlambat.',
            illustration: 'momentum'
        },
        {
            id: 'bollinger',
            title: 'Bollinger Bands',
            category: 'volatility',
            what: 'Bollinger Bands terdiri dari middle SMA dan dua band di atas/bawah berdasarkan standar deviasi. Mengukur volatilitas.',
            formula: 'Middle = SMA(20). Upper = Middle + (2 × StdDev). Lower = Middle − (2 × StdDev).',
            whenToUse: 'Gunakan untuk mean reversion (harga kembali ke tengah), breakout, atau squeeze (volatilitas rendah).',
            howToUse: 'Di builder tersedia kondisi: cross lower/upper band, cross middle band (garis tengah), squeeze, dan expansion. Harga cross up lower band → potensi bounce; cross middle band sering dipakai sebagai target exit mean reversion; squeeze (band menyempit) = persiapan breakout; expansion (band melebar) = volatilitas meningkat.',
            pitfalls: 'Dalam trend kuat, harga bisa terus berjalan di atas/bawah band. Jangan selalu counter-trend saat band tersentuh. Squeeze/expansion hanya mengukur lebar band (volatilitas), bukan arah — butuh konfirmasi.',
            illustration: 'bollinger'
        },
        {
            id: 'atr',
            title: 'ATR (Average True Range)',
            category: 'volatility',
            what: 'ATR mengukur volatilitas rata-rata dari pergerakan harga. Bukan indikator arah, tapi ukuran "seberapa besar" pergerakan.',
            formula: 'TR = max(High−Low, |High−Close_prev|, |Low−Close_prev|). ATR = rata-rata TR selama n periode.',
            whenToUse: 'Gunakan untuk menentukan stop loss, position sizing, atau filter volatilitas. Wajib untuk manajemen risiko.',
            howToUse: 'ATR tinggi = volatilitas tinggi, stop loss perlu lebih lebar. ATR rendah = market tenang, stop loss bisa lebih ketat.',
            pitfalls: 'ATR tidak menunjukkan arah. ATR tinggi bisa terjadi di reversal maupun breakout.',
            illustration: 'atr'
        },
        {
            id: 'keltner',
            title: 'Keltner Channel',
            category: 'volatility',
            what: 'Keltner Channel mirip Bollinger Bands, tapi menggunakan EMA dan ATR sebagai band. Lebih halus dan kurang reaktif terhadap outlier. Builder memakai versi EMA + ATR (bukan versi klasik berbasis typical price).',
            formula: 'Middle = EMA(length). Upper = Middle + (multiplier × ATR(atrLength)). Lower = Middle − (multiplier × ATR(atrLength)).',
            whenToUse: 'Cocok untuk trend following dan breakout. Lebih stabil dibanding Bollinger Bands.',
            howToUse: 'Breakout di atas upper = bullish. Breakout di bawah lower = bearish. Harga di tengah = konsolidasi.',
            pitfalls: 'Sama seperti channel lain, kurang efektif saat market ranging. Sering false breakout.',
            illustration: 'keltner'
        },
        {
            id: 'donchian',
            title: 'Donchian Channel',
            category: 'volatility',
            what: 'Donchian Channel mengambil high dan low tertinggi/terendah selama n periode. Digunakan untuk breakout.',
            formula: 'Upper = Highest High(n). Lower = Lowest Low(n). Middle = (Upper + Lower)/2.',
            whenToUse: 'Sangat populer untuk breakout trading (sistem Turtle). Cocok untuk trend following.',
            howToUse: 'Entry long saat harga breakout atas upper band. Entry short saat breakout bawah lower band.',
            pitfalls: 'Sering terjadi false breakout. Butuh filter trend atau volume untuk konfirmasi.',
            illustration: 'donchian'
        },
        {
            id: 'volume',
            title: 'Volume',
            category: 'volume',
            what: 'Volume adalah jumlah kontrak/saham yang diperdagangkan dalam satu periode. Mengkonfirmasi kekuatan pergerakan.',
            formula: 'Volume = total transaksi periode. Bisa dibandingkan dengan rata-rata volume (Volume MA) atau volume sebelumnya.',
            whenToUse: 'Gunakan untuk konfirmasi breakout, reversal, atau kekuatan trend. Volume tinggi = partisipasi besar.',
            howToUse: 'Breakout dengan volume tinggi = lebih valid. Breakout dengan volume rendah = curigakan. Divergensi volume bisa sinyal melemah.',
            pitfalls: 'Volume tidak selalu tersedia untuk semua instrumen (forex, crypto spot tertentu). Interpretasi relatif terhadap rata-rata.',
            illustration: 'volume'
        },
        {
            id: 'vwap',
            title: 'VWAP (Volume Weighted Average Price)',
            category: 'volume',
            what: 'VWAP adalah harga rata-rata tertimbang volume sejak titik anchor. Digunakan sebagai acuan harga "fair" intraday. Builder memakai typical price (HLC3) dan anchor session, weekly, atau monthly.',
            formula: 'VWAP = Σ(Price × Volume) / Σ(Volume), dengan Price = HLC3 = (High + Low + Close)/3, dijumlahkan sejak awal periode anchor.',
            whenToUse: 'Sangat populer untuk trading intraday. Menunjukkan apakah harga di atas atau di bawah harga rata-rata tertimbang volume sejak anchor.',
            howToUse: 'Harga di atas VWAP = bias bullish. Di bawah VWAP = bias bearish. Bounce dari VWAP = konfirmasi. Pilih anchor sesuai gaya trading.',
            pitfalls: 'VWAP reset di setiap awal periode anchor (mis. tiap sesi). Anchor session kurang relevan untuk analisa swing jangka panjang.',
            illustration: 'vwap'
        },
        {
            id: 'obv',
            title: 'OBV (On Balance Volume)',
            category: 'volume',
            what: 'OBV mengakumulasikan volume berdasarkan arah harga sehingga membentuk satu garis kumulatif yang terus berjalan. Naik saat harga naik, turun saat harga turun. Builder juga menghitung MA dari OBV untuk perbandingan.',
            formula: 'Jika Close > Close[1]: OBV += Volume. Jika Close < Close[1]: OBV −= Volume. Jika sama: OBV tetap. OBV bersifat kumulatif (running total).',
            whenToUse: 'Gunakan untuk melihat konfirmasi volume terhadap trend. Divergensi OBV vs harga bisa sinyal reversal.',
            howToUse: 'OBV naik bersama harga = trend valid. OBV turun saat harga naik = momentum melemah.',
            pitfalls: 'OBV akumulatif, jadi nilai absolut tidak penting. Fokus pada arah dan divergensi.',
            illustration: 'obv'
        },
        {
            id: 'engulfing',
            title: 'Engulfing Candle',
            category: 'price_action',
            what: 'Engulfing adalah pola candlestick di mana body candle saat ini "menelan" body candle sebelumnya. Bullish engulfing (candle hijau menelan candle merah), bearish engulfing (candle merah menelan candle hijau).',
            formula: 'Bullish: candle sekarang hijau (close>open), candle sebelumnya merah (close[1]<open[1]), close > open[1] dan open < close[1]. Bearish: kebalikannya.',
            whenToUse: 'Gunakan di area support/resistance atau ujung trend. Sinyal reversal yang cukup kuat.',
            howToUse: 'Entry long setelah bullish engulfing di support. Entry short setelah bearish engulfing di resistance.',
            pitfalls: 'Engulfing di tengah trend/tanpa konteks harga bisa salah. Tunggu konfirmasi close.',
            illustration: 'engulfing'
        },
        {
            id: 'hammer',
            title: 'Hammer / Shooting Star',
            category: 'price_action',
            what: 'Hammer adalah candle dengan body kecil di atas dan shadow bawah panjang. Shooting Star adalah kebalikannya. Sinyal reversal. Builder memakai parameter Shadow Factor (default 2×).',
            formula: 'Hammer: candle hijau (close>open), lower shadow (open − low) ≥ Shadow Factor × body, body tidak nol. Shooting Star: candle merah (close<open), upper shadow (high − open) ≥ Shadow Factor × body.',
            whenToUse: 'Hammer di downtrend = potensi reversal naik. Shooting Star di uptrend = potensi reversal turun.',
            howToUse: 'Entry long setelah hammer dengan konfirmasi bullish candle berikutnya. Entry short setelah shooting star dengan konfirmasi.',
            pitfalls: 'Banyak candle berbentuk palu tetapi bukan sinyal valid. Perlu konfirmasi dan konteks.',
            illustration: 'hammer'
        },
        {
            id: 'doji',
            title: 'Doji',
            category: 'price_action',
            what: 'Doji adalah candle dengan body sangat kecil karena open dan close hampir sama. Menunjukkan keragu-raguan pasar.',
            formula: 'Body candle hampir nol. Shadow bisa panjang atau pendek.',
            whenToUse: 'Gunakan di area support/resistance atau setelah trend panjang. Sinyal indecision.',
            howToUse: 'Doji di uptrend = waspada. Jika diikuti bearish candle = reversal. Doji di bawah = bounce potensial.',
            pitfalls: 'Doji sering terjadi dan sering tidak berarti. Tunggu konfirmasi candle berikutnya.',
            illustration: 'doji'
        },
        {
            id: 'inside_bar',
            title: 'Inside Bar',
            category: 'price_action',
            what: 'Inside Bar adalah candle yang high-low sepenuhnya berada di dalam range candle induk (mother bar). Sinyal konsolidasi.',
            formula: 'High_inside < High_mother dan Low_inside > Low_mother.',
            whenToUse: 'Gunakan untuk breakout continuation. Sering muncul sebelum pergerakan besar.',
            howToUse: 'Entry saat harga breakout di atas mother bar untuk bullish, atau di bawah untuk bearish.',
            pitfalls: 'Banyak inside bar yang tidak breakout. Sering terjadi di ranging market.',
            illustration: 'inside'
        },
        {
            id: 'pin_bar',
            title: 'Pin Bar',
            category: 'price_action',
            what: 'Pin Bar adalah candle dengan shadow (wick) panjang di satu sisi dan body kecil. Menunjukkan rejection harga. Builder mengukurnya sebagai persentase terhadap range candle.',
            formula: 'Body < Max Body % dari range (default 25%) DAN wick dominan > Min Wick % dari range (default 60%). Bullish: wick bawah dominan. Bearish: wick atas dominan.',
            whenToUse: 'Gunakan untuk menemukan rejection di level penting. Sinyal reversal.',
            howToUse: 'Bullish pin bar (shadow bawah panjang) di support = buy. Bearish pin bar (shadow atas panjang) di resistance = sell.',
            pitfalls: 'Pin bar yang terlalu sering muncul di area noise kurang valid. Cari di area supply/demand.',
            illustration: 'pin'
        },
        {
            id: 'higher_high_lower_low',
            title: 'Higher High / Lower Low',
            category: 'price_action',
            what: 'Mengidentifikasi struktur market swing. Higher High dan Higher Low = uptrend. Lower High dan Lower Low = downtrend. Builder mendeteksi titik ekstrem dalam jendela Lookback.',
            formula: 'Higher High: high == highest(high, Lookback) DAN highest itu > highest sebelumnya. Lower Low: low == lowest(low, Lookback) DAN lowest itu < lowest sebelumnya.',
            whenToUse: 'Gunakan untuk konfirmasi struktur trend. Membantu menentukan arah market.',
            howToUse: 'Entry long saat HH dan HL terbentuk. Exit/cut loss saat struktur rusak (break LL).',
            pitfalls: 'Nilai Lookback menentukan sensitivitas: terlalu kecil = banyak noise, terlalu besar = sinyal terlambat. Struktur bisa subjektif.',
            illustration: 'swing'
        },
        {
            id: 'pivot_points',
            title: 'Pivot Points',
            category: 'support_resistance',
            what: 'Pivot Points adalah level support/resistance yang dihitung dari high, low, close periode sebelumnya. Digunakan untuk trading intraday dan menentukan area bounce/break.',
            formula: 'PP = (High_prev + Low_prev + Close_prev) / 3. R1 = 2×PP − Low_prev, S1 = 2×PP − High_prev. Range = High_prev − Low_prev. R2 = PP + Range, S2 = PP − Range. R3 = R1 + Range, S3 = S1 − Range.',
            whenToUse: 'Populer untuk trading intraday, menentukan level kemungkinan bounce/break, target profit, dan stop loss.',
            howToUse: 'Harga mendekati S1/S2 = perhatikan potensi bounce. Harga mendekati R1/R2 = area target/take profit. Break S3 atau R3 = sinyal trend kuat. Bisa dikombinasikan dengan indikator momentum seperti Stochastic untuk konfirmasi bounce.',
            pitfalls: 'Di market trending kuat, pivot points bisa dilewati terus. Jangan counter-trend tanpa konfirmasi momentum. Level S3/R3 jarang tersentuh; stop loss di S3 bisa terlalu lebar.',
            illustration: 'pivot'
        },
        {
            id: 'swing_levels',
            title: 'Swing High / Swing Low',
            category: 'support_resistance',
            what: 'Swing High/Low adalah titik ekstrem lokal yang menandai potensi perubahan arah. Digunakan untuk menentukan support/resistance dinamis.',
            formula: 'Swing High = ta.pivothigh(high, N, N): high lebih tinggi dari N bar kiri dan N bar kanan. Swing Low = ta.pivotlow(low, N, N).',
            whenToUse: 'Gunakan untuk menemukan level support/resistance, trailing stop, atau titik entry.',
            howToUse: 'Harga bounce dari swing low = support. Harga ditolak di swing high = resistance.',
            pitfalls: 'PENTING: pivot baru terkonfirmasi N bar SETELAH titiknya terbentuk, jadi sinyal selalu telat N bar. Semakin besar N, semakin telat tapi makin sedikit noise.',
            illustration: 'swing'
        },
        {
            id: 'custom',
            title: 'Custom Pine Expression',
            category: 'custom',
            what: 'Custom Expression memungkinkan Anda menulis kondisi Pine Script v6 sendiri. Cocok untuk indikator atau logika yang tidak tersedia di builder.',
            formula: 'Apapun ekspresi valid Pine Script v6, contoh: close > open and ta.rsi(close,14) > 50.',
            whenToUse: 'Gunakan ketika Anda punya logika khusus yang tidak tersedia di indikator bawaan.',
            howToUse: 'Pastikan ekspresi mengembalikan nilai boolean (true/false). Builder akan memasukkan langsung ke dalam blok if.',
            pitfalls: 'Kesalahan sintaks akan membuat seluruh script gagal compile. Uji di Pine Editor TradingView terlebih dahulu.',
            illustration: 'custom'
        }
    ];

    function getById(id) {
        return entries.find(e => e.id === id) || null;
    }

    function getAll() {
        return entries.slice();
    }

    function getByCategory(category) {
        return entries.filter(e => e.category === category);
    }

    return {
        getById,
        getAll,
        getByCategory,
        entries
    };
})();

if (typeof window !== 'undefined') {
    window.IndicatorDictionary = IndicatorDictionary;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { IndicatorDictionary };
}

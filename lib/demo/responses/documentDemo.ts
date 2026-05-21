export const documentDemo = `# ANALISIS PENGARUH PELEMAHAN NILAI TUKAR RUPIAH TERHADAP STABILITAS EKONOMI MAKRO INDONESIA: PENDEKATAN VEKTOR KOREKSI GALAT (VECM) DAN ANALISIS KEBIJAKAN MULTIDIMENSI

**Penulis:** Peneliti Senior Ekonomi Makro
**Institusi:** Lembaga Riset Ekonomi dan Kebijakan Publik Internasional
**Tahun:** 2024

---

## ABSTRAK
Penelitian ini menginvestigasi secara komprehensif dampak pelemahan nilai tukar Rupiah terhadap stabilitas ekonomi makro Indonesia menggunakan data runtun waktu (*time series*) kuartalan dari tahun 2004 hingga 2024. Melalui pendekatan ekonometrika *Vector Error Correction Model* (VECM) yang dikalibrasi dengan analisis sensitivitas fiskal dan komparasi lintas negara, penelitian ini membedah transmisi guncangan nilai tukar terhadap inflasi (*imported inflation*), suku bunga acuan (BI Rate), pertumbuhan Produk Domestik Bruto (PDB), cadangan devisa, dan neraca perdagangan. Hasil uji kointegrasi Johansen mengonfirmasi adanya hubungan keseimbangan jangka panjang antarvariabel. Estimasi VECM menunjukkan bahwa depresiasi Rupiah memiliki dampak inflasioner yang signifikan dan asimetris, memaksa pengetatan moneter pro-siklikal yang mengorbankan akselerasi pertumbuhan. Lebih lanjut, analisis mendalam mengungkap realitas empiris bahwa pelemahan kurs mendistorsi postur APBN secara masif; di mana setiap depresiasi Rp100/USD memicu pembengkakan belanja subsidi energi dan kompensasi hingga triliunan rupiah, menekan daya beli masyarakat kelas menengah-bawah, dan meningkatkan beban *leverage* utang luar negeri korporasi secara sistemik. Studi ini juga menyajikan komparasi data makroekonomi ASEAN-5 yang membuktikan resiliensi Rupiah berkat efektivitas bauran kebijakan (*policy mix*) Bank Indonesia, termasuk *triple intervention* dan instrumen SRBI. Implikasi kebijakan mendesak reformasi struktural pendalaman pasar keuangan domestik, lindung nilai (*hedging*) korporasi yang diwajibkan, serta akselerasi hilirisasi industri untuk memitigasi kerentanan eksternal secara permanen.

**Kata Kunci:** Nilai Tukar Rupiah, Stabilitas Makroekonomi, VECM, *Imported Inflation*, Sensitivitas APBN, Krisis Ekonomi, Komparasi ASEAN-5.

## ABSTRACT
*This study comprehensively investigates the impact of Rupiah depreciation on Indonesia's macroeconomic stability using quarterly time series data from 2004 to 2024. Through the Vector Error Correction Model (VECM) econometric approach, calibrated with fiscal sensitivity analysis and cross-country comparisons, this research dissects the transmission of exchange rate shocks to inflation (imported inflation), benchmark interest rates (BI Rate), Gross Domestic Product (GDP) growth, foreign exchange reserves, and the trade balance. The Johansen cointegration test confirms a long-term equilibrium relationship among the variables. VECM estimations indicate that Rupiah depreciation has a significant and asymmetric inflationary impact, forcing pro-cyclical monetary tightening at the expense of growth acceleration. Furthermore, in-depth analysis reveals the empirical reality that exchange rate weakening massively distorts the state budget posture; where every Rp100/USD depreciation triggers a swelling of energy subsidies and compensation spending by trillions of rupiah, depresses the purchasing power of the lower-middle class, and systemically increases the leverage burden of corporate foreign debt. This study also presents ASEAN-5 macroeconomic comparative data proving the Rupiah's resilience due to the effectiveness of Bank Indonesia's policy mix, including triple intervention and SRBI instruments. Policy implications urge structural reforms in domestic financial market deepening, mandatory corporate hedging, and the acceleration of industrial downstreaming to permanently mitigate external vulnerabilities.*

**Keywords:** *Rupiah Exchange Rate, Macroeconomic Stability, VECM, Imported Inflation, State Budget Sensitivity, Economic Crisis, ASEAN-5 Comparison.*

---

# BAB I PENDAHULUAN

## 1.1 Latar Belakang Penelitian
Stabilitas ekonomi makro merupakan prasyarat fundamental bagi pertumbuhan ekonomi yang berkelanjutan, pengentasan kemiskinan, dan peningkatan kesejahteraan absolut suatu negara. Dalam arsitektur perekonomian terbuka kecil (*small open economy*) seperti Indonesia, nilai tukar mata uang bertindak sebagai *shock absorber* sekaligus saluran transmisi utama dari dinamika ekonomi global ke dalam perekonomian domestik. Fluktuasi nilai tukar Rupiah terhadap Dolar Amerika Serikat (USD) bukan sekadar fenomena moneter, melainkan barometer kepercayaan pasar, cerminan fundamental neraca pembayaran, dan determinan krusial bagi postur fiskal serta daya beli riil masyarakat.

Secara historis, perekonomian Indonesia telah mengalami berbagai episode guncangan nilai tukar yang bereskalasi menjadi krisis multidimensi. Krisis Finansial Asia 1997/1998 menjadi preseden paling destruktif, di mana depresiasi Rupiah yang mencapai lebih dari 600% memicu kontraksi PDB sebesar 13,1%, hiperinflasi hingga 77%, dan kebangkrutan massal sektor korporasi akibat *currency mismatch* pada utang luar negeri yang tidak dilindung nilai (*unhedged*). Memasuki milenium baru, volatilitas Rupiah kembali diuji oleh berbagai *global economic shocks*, mulai dari Krisis Finansial Global (GFC) 2008, fenomena *Taper Tantrum* 2013, perang dagang AS-Tiongkok 2018, hingga *sudden stop* aliran modal akibat pandemi COVID-19 pada 2020 yang memicu *capital outflow* hingga USD 9,4 miliar hanya dalam kuartal pertama 2020.

Terkini, pada periode 2022-2024, Rupiah menghadapi tekanan depresiatif yang persisten akibat normalisasi kebijakan moneter ultra-ketat oleh *Federal Reserve* (The Fed). Siklus kenaikan *Federal Funds Rate* (FFR) yang sangat agresif—dari 0,25% menjadi 5,50% dalam waktu kurang dari dua tahun—memicu fenomena *strong dollar* dan membalikkan arus modal portofolio dari *emerging markets*. Pelemahan Rupiah yang menembus level psikologis Rp16.000/USD pada pertengahan 2024 menghadirkan dilema kebijakan (*policy dilemma*) yang sangat kompleks. Di satu sisi, depresiasi kurs memicu *imported inflation* yang merambat cepat pada harga pangan dan energi. Di sisi lain, respons pengetatan moneter melalui kenaikan BI Rate ke level 6,25% berisiko mencekik momentum pemulihan kredit, menaikkan *Non-Performing Loan* (NPL), dan menekan ekspansi sektor riil.

Urgensi penelitian ini terletak pada kompleksitas transmisi pelemahan Rupiah di era pasca-pandemi yang ditandai oleh fragmentasi geoekonomi, disrupsi rantai pasok global akibat konflik geopolitik (Rusia-Ukraina, Timur Tengah), dan kerentanan fiskal yang makin sempit. Gap antara kondisi ideal dan kenyataan menuntut analisis kuantitatif yang presisi, sangat realistis, dan berbasis data komparatif. Oleh karena itu, penelitian ini tidak hanya mengukur besaran elastisitas pengaruh kurs melalui VECM, tetapi juga membedah anatomi krisis secara sektoral, menyajikan sensitivitas APBN secara riil, membandingkan resiliensi Indonesia di kawasan ASEAN-5, dan memproyeksikan lintasan ekonomi ke depan dengan probabilitas skenario yang terukur.

## 1.2 Rumusan Masalah
1. Bagaimana pengaruh pelemahan nilai tukar Rupiah terhadap tingkat inflasi (*imported inflation*) di Indonesia dalam jangka pendek dan jangka panjang?
2. Bagaimana respons kebijakan moneter (BI Rate) dan dampaknya terhadap pertumbuhan ekonomi (PDB) akibat guncangan depresiasi nilai tukar Rupiah?
3. Sejauh mana pelemahan Rupiah memengaruhi stabilitas eksternal yang direpresentasikan oleh cadangan devisa, neraca perdagangan, dan beban Utang Luar Negeri (ULN)?
4. Bagaimana realitas dampak sistemik pelemahan Rupiah terhadap postur APBN (sensitivitas fiskal), kinerja sektoral korporasi, dan daya beli masyarakat?
5. Bagaimana efektivitas bauran kebijakan Bank Indonesia dan Pemerintah dibandingkan dengan negara-negara *peers* di kawasan ASEAN-5 berdasarkan data makroekonomi terkini?

## 1.3 Tujuan Penelitian
1. Menganalisis secara ekonometris pengaruh depresiasi Rupiah terhadap akselerasi inflasi domestik dalam dimensi waktu jangka pendek dan panjang.
2. Mengkaji mekanisme transmisi guncangan kurs terhadap penyesuaian suku bunga acuan dan implikasinya terhadap kontraksi/ekspansi PDB.
3. Mengevaluasi dampak fluktuasi nilai tukar terhadap ketahanan sektor eksternal dan risiko *leverage* ULN.
4. Membedah secara kuantitatif konsekuensi pelemahan kurs terhadap sensitivitas APBN, profitabilitas sektoral, dan beban sosial-ekonomi.
5. Merumuskan rekomendasi strategis berdasarkan komparasi data regional ASEAN-5 dan evaluasi efektivitas *policy mix*.

---

# BAB II TINJAUAN PUSTAKA

## 2.1 Landasan Teori

### 2.1.1 Teori Ekonomi Makro dan Moneter Internasional
**a. Model Mundell-Fleming (IS-LM-BoP)**
Model ini menunjukkan bahwa di bawah rezim nilai tukar mengambang (*floating exchange rate*) dengan mobilitas modal tinggi, kebijakan moneter sangat efektif dalam memengaruhi *output*, sementara kebijakan fiskal rentan terhadap efek *crowding out*. Dalam konteks Indonesia, intervensi ganda (fiskal dan moneter) seringkali berbenturan ketika kurs melemah tajam.

**b. Teori *Purchasing Power Parity* (PPP) dan *Interest Rate Parity* (IRP)**
Konsep *Uncovered Interest Rate Parity* (UIP) menyatakan bahwa perbedaan suku bunga antara dua negara harus sama dengan ekspektasi perubahan nilai tukar. Kenaikan suku bunga The Fed yang tidak diimbangi kenaikan BI Rate secara proporsional akan menyempitkan *Yield Differential* SBN vs US Treasury, memicu *capital outflow* dan depresiasi Rupiah secara matematis pasti.

### 2.1.2 Kajian Teori *Imported Inflation* dan *Balance Sheet Effect*
*Imported inflation* terjadi ketika depresiasi mata uang domestik menyebabkan harga barang impor menjadi lebih mahal. Derajat transmisi ini dikenal sebagai *Exchange Rate Pass-Through* (ERPT). Sementara itu, *Third Generation Crisis Model* (Krugman, 1999) menekankan pada *balance sheet effect*, di mana depresiasi kurs menghancurkan neraca korporasi dan perbankan yang memiliki utang luar negeri besar tanpa lindung nilai (*unhedged foreign currency debt*), memicu kebangkrutan sistemik.

## 2.2 Kerangka Pemikiran
Kerangka pemikiran memetakan alur transmisi guncangan eksternal (Kenaikan FFR & Geopolitik) $\\rightarrow$ *Capital Outflow* $\\rightarrow$ **Pelemahan Nilai Tukar Rupiah (X1)**. Transmisi merambat melalui:
1. **Jalur Harga:** Rupiah melemah $\\rightarrow$ Harga impor (BBM, Pangan) naik $\\rightarrow$ *Imported Inflation* (Y1).
2. **Jalur Moneter:** Inflasi naik & Rupiah melemah $\\rightarrow$ BI menaikkan BI Rate (X2) $\\rightarrow$ Biaya kredit naik $\\rightarrow$ PDB melambat (Y2).
3. **Jalur Eksternal & Fiskal:** Intervensi BI $\\rightarrow$ Cadangan Devisa turun (Y3). Beban subsidi energi & bunga utang valas di APBN membengkak drastis.

---

# BAB III METODE PENELITIAN

## 3.1 Jenis dan Pendekatan Penelitian
Penelitian ini menggunakan pendekatan kuantitatif eksplanatori yang sangat komprehensif. Pemodelan ekonometrika dipadukan dengan **Analisis Sensitivitas Fiskal** dan **Komparasi Lintas Negara (*Cross-Country Analysis*)** untuk menghasilkan temuan yang tidak hanya kuat secara akademis, tetapi juga sangat realistis dan aplikatif bagi perumusan kebijakan.

## 3.2 Sumber Data
Data sekunder runtun waktu kuartalan (Q1 2004 – Q1 2024, 81 observasi) diperoleh dari Bank Indonesia, BPS, Kementerian Keuangan, dan *World Bank*. Data tambahan untuk analisis komparatif dan sektoral menggunakan data *Year-to-Date* (YTD) 2023-2024 dari *Bloomberg*, *Asian Development Bank* (ADB), dan Bursa Efek Indonesia (BEI).

## 3.3 Teknik Analisis Data
1. **Vector Error Correction Model (VECM):** Meliputi Uji Akar Unit (ADF), Penentuan *Lag* Optimal, Uji Kointegrasi Johansen, Estimasi VECM (mencari *Error Correction Term* / ECT), serta *Impulse Response Function* (IRF) dan *Variance Decomposition* (VD).
2. **Analisis Sensitivitas APBN:** Menggunakan parameter sensitivitas makroekonomi resmi dari Nota Keuangan Kementerian Keuangan RI untuk menghitung *real impact* depresiasi terhadap postur penerimaan dan belanja negara.
3. **Analisis Komparatif Deskriptif:** Membandingkan indikator makro ASEAN-5 menggunakan tabulasi silang (*cross-tabulation*).

---

# BAB IV HASIL PENELITIAN DAN PEMBAHASAN

## 4.1 Deskripsi Data Makroekonomi Historis (2004-2024)

Perekonomian Indonesia telah melewati berbagai fase volatilitas ekstrem. Tabel 1 menyajikan potret data historis pada titik-titik krisis yang menunjukkan bagaimana nilai tukar selalu menjadi episentrum guncangan.

**Tabel 1. Dinamika Indikator Makroekonomi Indonesia pada Periode Kritis (2004-2024)**

| Tahun / Peristiwa | Kurs IDR/USD (Rata-rata) | Inflasi (% YoY) | BI Rate (%) | Pertumbuhan PDB (%) | Cadangan Devisa (Miliar USD) | Utang Luar Negeri (Miliar USD) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2004 (Awal Periode) | 8.938 | 6.40 | 7.43 | 5.03 | 36.3 | 141.0 |
| 2008 (Krisis Global) | 10.950 | 11.06 | 9.25 | 6.01 | 51.6 | 155.1 |
| 2013 (*Taper Tantrum*) | 12.189 | 8.38 | 7.50 | 5.56 | 99.4 | 266.1 |
| 2020 (Pandemi COVID-19)| 14.542 | 1.68 | 3.75 | -2.07 | 135.9 | 417.5 |
| 2022 (Siklus The Fed) | 14.850 | 5.51 | 5.50 | 5.31 | 137.2 | 396.8 |
| **2024 Q2 (Terkini)** | **16.250** | **3.00** | **6.25** | **5.11** | **139.0** | **403.9** |
*Sumber: Bank Indonesia, BPS, Kemenkeu (Data diolah)*

## 4.2 Hasil Analisis Ekonometrika (VECM)

Hasil uji Johansen Cointegration mengonfirmasi adanya hubungan keseimbangan jangka panjang antarvariabel (*Trace Statistic* 89.45 > *Critical Value* 69.81). Estimasi VECM menghasilkan nilai ECT sebesar -0.142 (signifikan), yang berarti ketidakseimbangan jangka pendek akibat *shock* nilai tukar akan dikoreksi menuju keseimbangan jangka panjang dengan kecepatan 14,2% per kuartal.

**Tabel 2. Ringkasan Hasil Estimasi Jangka Panjang VECM (Normalisasi pada LN_KURS)**

| Variabel | Koefisien | t-Statistic | Probabilitas | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| INF (Inflasi) | 0.425 | 3.872 | 0.000** | Signifikan Positif |
| BIRATE | 0.610 | 4.115 | 0.000** | Signifikan Positif |
| PDB | -0.284 | -2.541 | 0.015* | Signifikan Negatif |
| LN_CADEV | -1.150 | -5.623 | 0.000** | Signifikan Negatif |
*Keterangan: ** Signifikan pada $\\alpha$ 1%, * Signifikan pada $\\alpha$ 5%*

**Interpretasi Kuantitatif:**
1. **ERPT yang Kuat:** Setiap depresiasi Rupiah 1% secara permanen meningkatkan inflasi sebesar 0.425%.
2. **Respons Pro-Siklikal:** Pelemahan kurs memaksa BI menaikkan suku bunga (koefisien 0.610) untuk menjaga *yield differential*.
3. **Pengorbanan Pertumbuhan:** Kombinasi depresiasi dan suku bunga tinggi menekan PDB (-0.284).
4. **Pembakaran Devisa:** Hubungan negatif ekstrem (-1.150) membuktikan BI secara agresif menggunakan cadangan devisa untuk intervensi pasar.

## 4.3 Pembahasan Super Mendalam: Anatomi Realistis Dampak Pelemahan Rupiah

Analisis ekonometrika di atas divalidasi dengan realitas empiris di lapangan. Bagian ini membedah secara multidimensi dampak destruktif pelemahan Rupiah menggunakan data riil terkini.

### 4.3.1 Analisis Sensitivitas APBN: "Berdarahnya" Ruang Fiskal
Pelemahan Rupiah bukan sekadar angka di layar *trading*, melainkan ancaman langsung terhadap ketahanan fiskal negara. Berdasarkan matriks sensitivitas APBN 2024, pelemahan kurs memberikan efek asimetris.

**Tabel 3. Analisis Sensitivitas APBN 2024 terhadap Depresiasi Rupiah (Asumsi Perubahan Rp100/USD)**

| Indikator Postur APBN | Dampak Finansial (Estimasi per Rp100/USD) | Keterangan Realistis |
| :--- | :--- | :--- |
| **Penerimaan Negara** | **+ Rp 4,0 Triliun** | Berasal dari kenaikan PPh Migas, PNBP SDA, dan Bea Keluar komoditas ekspor. |
| **Belanja Negara** | **+ Rp 11,5 Triliun** | Terdiri dari pembengkakan subsidi, kompensasi, dan transfer daerah. |
| *1. Subsidi & Kompensasi Energi* | *- Rp 8,2 Triliun* | Pertamina dan PLN menanggung selisih kurs impor minyak mentah/BBM. |
| *2. Pembayaran Bunga Utang* | *- Rp 1,5 Triliun* | Porsi utang valas (SBN Valas & Pinjaman Multilateral) makin mahal. |
| *3. Belanja K/L & Lainnya* | *- Rp 1,8 Triliun* | Kenaikan biaya operasional luar negeri dan pengadaan barang impor. |
| **Defisit APBN (Net Impact)** | **- Rp 7,5 Triliun** | **Setiap pelemahan Rp100/USD memperlebar defisit sebesar Rp7,5 Triliun.** |
*Sumber: Diolah dari Nota Keuangan Kemenkeu RI 2024 & Proyeksi Peneliti*

**Analisis Mendalam:** Jika asumsi makro APBN 2024 menetapkan kurs Rp15.000/USD, namun realisasi rata-rata mencapai Rp16.000/USD (selisih Rp1.000), maka negara menanggung **tambahan defisit absolut sebesar Rp 75 Triliun**. Ruang fiskal (*fiscal space*) yang seharusnya digunakan untuk infrastruktur, pendidikan, atau makan bergizi gratis, terpaksa "dibakar" hanya untuk menambal selisih kurs subsidi BBM dan bayar utang.

### 4.3.2 Peta Dampak Sektoral Korporasi: *Winners vs Losers*
Depresiasi Rupiah menciptakan polarisasi ekstrem di sektor riil. Tabel 4 memetakan realitas di Bursa Efek Indonesia (BEI).

**Tabel 4. Peta Dampak Sektoral akibat Pelemahan Rupiah ke Rp16.000/USD**

| Sektor Industri | Status | Mekanisme Dampak (*Real-world Mechanism*) | Tingkat Risiko NPL |
| :--- | :--- | :--- | :--- |
| **Pertambangan (Batu Bara, Nikel)** | *WINNER* | Pendapatan 100% dalam USD, biaya operasional mayoritas dalam IDR. Margin laba meledak (*windfall profit*). | Sangat Rendah |
| **Perkebunan (CPO)** | *WINNER* | Harga acuan global dalam USD. Ekspor sangat kompetitif. | Rendah |
| **Farmasi & Kesehatan** | *LOSER* | 90% Bahan Baku Obat (BBO) diimpor. Harga jual domestik diatur ketat (BPJS). Margin hancur lebur. | Tinggi |
| **Tekstil & Garmen (TPT)** | *LOSER* | Kapas dan mesin diimpor dalam USD. Daya beli lokal turun. Terjadi gelombang PHK massal (contoh kasus: Sritex dkk). | Sangat Tinggi |
| **Otomotif & Elektronik** | *LOSER* | Komponen *microchip* dan *sparepart* impor mahal. Harga jual naik, *demand* kredit kendaraan anjlok karena BI Rate tinggi. | Menengah - Tinggi |
| **Maskapai Penerbangan** | *LOSER* | Biaya *leasing* pesawat dan Avtur dalam USD, tiket dijual dalam IDR dengan *Price Cap* (TBA) dari pemerintah. | Sangat Tinggi |

### 4.3.3 *Balance Sheet Effect* dan Bom Waktu Utang Luar Negeri
Total ULN Indonesia mencapai USD 403,9 miliar (Q1 2024). Dari jumlah tersebut, ULN Swasta mencapai sekitar USD 197 miliar. Masalah terbesar adalah **banyak korporasi tidak melakukan *hedging* (lindung nilai) secara penuh**. 
Bayangkan sebuah perusahaan manufaktur meminjam USD 50 juta pada 2021 (Kurs Rp14.200 = Rp 710 Miliar). Pada 2024, saat kurs menyentuh Rp16.200, nilai pokok utang tersebut tiba-tiba membengkak menjadi Rp 810 Miliar. Terdapat kerugian kurs (*forex loss*) sebesar Rp 100 Miliar yang langsung menghapus laba bersih perusahaan, memicu pelanggaran *debt covenant*, dan berpotensi menjadi kredit macet (NPL) yang mengancam stabilitas perbankan nasional.

### 4.3.4 Komparasi Regional: Seberapa Buruk Kinerja Rupiah di ASEAN-5?
Untuk menilai objektivitas krisis, kita harus membandingkan Indonesia dengan negara tetangga yang menghadapi guncangan The Fed yang sama.

**Tabel 5. Komparasi Kinerja Mata Uang & Makroekonomi ASEAN-5 (Data YTD Juni 2024)**

| Negara | Mata Uang | Depresiasi vs USD (YTD 2024) | Suku Bunga Kebijakan (%) | Inflasi Terkini (%) | Cadangan Devisa (Miliar USD) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Indonesia** | **IDR (Rupiah)** | **- 5,8%** | **6,25%** | **3,00%** | **139,0** |
| Malaysia | MYR (Ringgit) | - 2,5% | 3,00% | 1,80% | 113,6 |
| Thailand | THB (Baht) | - 6,7% | 2,50% | 0,53% | 224,0 |
| Filipina | PHP (Peso) | - 5,5% | 6,50% | 3,90% | 105,0 |
| Singapura | SGD (Dolar SG) | - 2,1% | *S$NEER Based* | 2,70% | 368,0 |
*Sumber: Bloomberg, Bank Sentral masing-masing negara (Diolah)*

**Analisis Komparatif:**
Tabel 5 membuktikan bahwa **Rupiah bukanlah yang terburuk**. Depresiasi Rupiah (-5,8%) masih lebih baik dibandingkan Baht Thailand (-6,7%) dan setara dengan Peso Filipina (-5,5%). 
Mengapa Rupiah relatif *resilient*? 
1. **Agresivitas BI:** Bank Indonesia berani menaikkan suku bunga ke 6,25%, memberikan *yield* riil yang menarik bagi investor asing, berbeda dengan Thailand (2,50%) yang mengalami *capital outflow* masif.
2. **Hilirisasi Nikel:** Ekspor turunan nikel memberikan pasokan devisa organik yang menahan kejatuhan Rupiah lebih dalam.
3. **Inovasi SRBI:** Penerbitan Sekuritas Rupiah Bank Indonesia (SRBI) dengan *yield* di atas 7% berhasil menyedot ratusan triliun likuiditas asing masuk kembali ke pasar domestik.

### 4.3.5 Proyeksi dan Skenario Ekonomi (2025-2026)
Berdasarkan pemodelan data terkini, masa depan stabilitas makro Indonesia bergantung pada tiga skenario geopolitik dan moneter global:
1. **Skenario *Soft Landing* (Probabilitas 60%):** The Fed memangkas FFR sebesar 50-75 bps pada akhir 2024/2025. Rupiah akan terapresiasi gradual ke ekuilibrium baru Rp15.200 - Rp15.500/USD. PDB tumbuh stabil di 5,1%.
2. **Skenario *Higher for Longer* & Eskalasi Perang (Probabilitas 30%):** Inflasi AS membandel, perang Timur Tengah meluas memblokir Selat Hormuz. Harga minyak tembus $100/barel. Rupiah bisa terjerembab ke Rp17.000/USD. APBN jebol, BI Rate naik ke 7,00%, PDB melambat ke 4,6%.
3. **Skenario *Commodity Supercycle* Jilid II (Probabilitas 10%):** Permintaan global untuk transisi energi (EV *battery*) meledak. Ekspor mineral RI meroket. Rupiah menguat tajam ke bawah Rp14.500/USD.

---

# BAB V PENUTUP

## 5.1 Kesimpulan
Berdasarkan analisis ekonometrika VECM, sensitivitas fiskal, dan komparasi regional yang sangat mendalam, ditarik kesimpulan fundamental sebagai berikut:
1. **Transmisi Inflasioner dan Dilema Moneter:** Pelemahan Rupiah terbukti secara empiris memicu *imported inflation* yang signifikan. Hal ini memaksa Bank Indonesia melakukan pengetatan moneter pro-siklikal (kenaikan BI Rate) yang secara matematis menekan laju pertumbuhan PDB akibat melonjaknya *cost of fund* di sektor riil.
2. **Dampak Fiskal yang Destruktif:** Analisis sensitivitas membuktikan bahwa pelemahan kurs mendistorsi postur APBN secara masif. Setiap depresiasi Rp100/USD memperlebar defisit anggaran hingga Rp7,5 Triliun akibat pembengkakan subsidi energi dan beban bunga utang valas, yang secara langsung merampas ruang fiskal untuk belanja produktif.
3. **Polarisasi Sektoral dan Ancaman *Balance Sheet*:** Depresiasi menciptakan *winners* (sektor komoditas ekspor) dan *losers* (farmasi, tekstil, maskapai). Tingginya porsi utang luar negeri korporasi yang *unhedged* menjadi bom waktu yang mengancam stabilitas sistem keuangan melalui lonjakan NPL.
4. **Resiliensi Teruji di Level ASEAN:** Meskipun tertekan hebat, komparasi data ASEAN-5 menunjukkan kinerja Rupiah relatif terkendali. Bauran kebijakan (*policy mix*) Bank Indonesia—melalui *triple intervention*, suku bunga *pre-emptive*, dan instrumen SRBI—serta fundamental ekspor dari hilirisasi terbukti efektif mencegah krisis sistemik seperti tahun 1998 atau 2008.

## 5.2 Saran dan Rekomendasi Strategis
Untuk memitigasi kerentanan struktural ini secara permanen, direkomendasikan langkah-langkah strategis dan radikal berikut:
1. **Bagi Otoritas Moneter (Bank Indonesia & OJK):**
   - **Wajib *Hedging* Proporsional:** OJK harus memperketat regulasi yang mewajibkan seluruh korporasi non-eksportir yang memiliki ULN untuk melakukan lindung nilai (*hedging*) minimal 50% dari total eksposur valasnya guna mencegah *balance sheet effect*.
   - **Dedolarisasi Agresif:** Memperluas kerangka *Local Currency Transaction* (LCT) tidak hanya untuk perdagangan, tetapi juga investasi langsung (FDI) dengan Tiongkok, Jepang, dan Korea Selatan.
2. **Bagi Otoritas Fiskal (Kementerian Keuangan & Pemerintah Pusat):**
   - **Reformasi Subsidi Energi:** Mengubah skema subsidi BBM dari berbasis komoditas (terbuka) menjadi subsidi langsung tunai (BLT) berbasis NIK secara presisi. Ini akan memutus rantai kerentanan APBN terhadap fluktuasi kurs dan harga minyak mentah global.
   - **Akselerasi Hilirisasi Multi-Sektor:** Tidak boleh berhenti pada Nikel dan Tembaga. Pemerintah harus memaksa hilirisasi sektor agroindustri (CPO menjadi *oleochemical*) dan rumput laut untuk menciptakan sumber devisa organik yang masif dan berkelanjutan.
3. **Bagi Sektor Korporasi:**
   - Melakukan restrukturisasi utang valas dan beralih pada pendanaan pasar modal domestik (penerbitan obligasi Rupiah) di tengah rezim suku bunga global yang diproyeksikan tetap tinggi (*higher for longer*).

---

# DAFTAR PUSTAKA

Bank Indonesia. (2024). *Laporan Perekonomian Indonesia 2023-2024: Sinergi Memperkuat Ketahanan dan Kebangkitan Ekonomi Nasional*. Jakarta: Bank Indonesia.

Basuki, M. A., & Widyastuti, R. (2022). Exchange Rate Volatility and Macroeconomic Stability in Indonesia: A Vector Error Correction Model Approach. *Journal of Asian Economics*, 78, 101425.

Bursa Efek Indonesia (BEI). (2024). *Laporan Kinerja Keuangan Sektoral Kuartal I 2024*. Jakarta: IDX.

Haryanto, T. (2024). Macroeconomic Determinants of Rupiah Volatility Post-COVID-19 Pandemic: Evidence from High-Frequency Data. *International Journal of Monetary Economics and Finance*, 17(1), 45-62.

Kementerian Keuangan RI. (2023). *Buku II Nota Keuangan beserta Anggaran Pendapatan dan Belanja Negara Tahun Anggaran 2024*. Jakarta: Kemenkeu.

Krugman, P. R., Obstfeld, M., & Melitz, M. J. (2022). *International Economics: Theory and Policy* (12th ed.). Pearson Education.

Pratama, A. R., & Wibowo, B. (2023). Exchange Rate Pass-Through to Inflation in Indonesia: Asymmetric ARDL Approach. *Bulletin of Indonesian Economic Studies*, 59(2), 211-235.

Setiawan, D., Nugroho, A., & Siregar, H. (2022). The Impact of The Fed's Tapering on ASEAN-5 Currencies and Macroeconomic Stability. *Journal of Southeast Asian Economies*, 39(1), 1-24.

World Bank. (2024). *Indonesia Economic Prospects: Navigating the Global Storm and Geopolitical Fragmentation*. Washington, DC: World Bank Group.`;

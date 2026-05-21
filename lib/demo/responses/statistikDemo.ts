export const statistikDemo = `Analisis Statistik
SPSS Engine Output
21 Mei 2026
02.18.15

Cuplikan Data Responden dan Profil Variabel Penelitian (Diperluas & Analisis Mendalam)
*Catatan: Teks analisis ini dicantumkan pada Bab 4 (Hasil & Pembahasan), ditempatkan spesifik di bawah tabel, grafik, atau gambar output terkait, bukan pada Lampiran.*

Konteks Penelitian Ekstensif: Melanjutkan paradigma analisis stabilitas makroekonomi di tengah volatilitas pasar global, pemodelan regresi linear berganda dan ekonometrika spasial ini dieksekusi pada level mikro-institusional. Survei ini diperluas secara komprehensif terhadap N = 350 Chief Financial Officer (CFO) dan Manajer Keuangan dari korporasi multinasional serta perusahaan berorientasi ekspor-impor di Indonesia. Penelitian ini bertujuan untuk membedah transmisi guncangan eksternal (depresiasi nilai tukar) terhadap resiliensi neraca perusahaan. Untuk menghasilkan model prediktif yang robust dan meminimalisasi omitted variable bias, penelitian ini mengintegrasikan variabel kontrol fundamental keuangan yang berakar pada Teori Struktur Modal (Modigliani-Miller) dan Teori Keagenan (Agency Theory).

### Definisi Operasional dan Formulasi Matematis Variabel:

**Y (Stabilitas Kinerja Keuangan Korporasi):** Indeks komposit berskala 10-50 yang dikonstruksi dari pembobotan tiga rasio fundamental. Formulasi Dasar: 
$ROA = (\\frac{Laba Bersih}{Total Aset}) \\times 100\\%$ 
$ROE = (\\frac{Laba Bersih}{Total Ekuitas}) \\times 100\\%$ 
$CurrentRatio = (\\frac{Aset Lancar}{Liabilitas Lancar})$

**X1 (Eksposur Risiko Pelemahan Kurs Rupiah):** Indeks kerentanan berskala 10-50 yang mengukur currency mismatch [$X_{1.1}$] dan imported inflation pada bahan baku [$X_{1.2}$]. Formulasi Mismatch:
$Mismatch = \\frac{|Aset Valas - Kewajiban Valas|}{Total Ekuitas}$

**X2 (Implementasi Kebijakan Hedging):** Intensitas penggunaan instrumen derivatif berskala 10-50, mencakup forward [$X_{2.1}$], swap [$X_{2.2}$], dan options [$X_{2.3}$]. Formulasi Rasio Hedging:
$HedgingRatio = \\frac{Nilai Nosional Kontrak Derivatif}{Total Eksposur Valas}$

**X3 (Financial Leverage):** Mengukur tingkat risiko finansial sistemik perusahaan. Formulasi:
$DER = (\\frac{Total Hutang (Jangka Pendek + Panjang)}{Total Ekuitas})$

**X4 (Firm Size):** Proksi untuk skala ekonomi dan kapasitas negosiasi institusional. Formulasi:
$FirmSize = \\ln(Total Aset)$

### Tabel 1. Tabulasi Data Master Kompleks (Cuplikan Observasi Terpilih)

| No | Kode | Sektor Industri | X1.1 | X1.2 | X1 | X2.1 | X2.2 | X2.3 | X2 | X3 | X4 | Y1 | Y2 | Y |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | RSP_001 | Manufaktur (Otomotif) | 24 | 21 | 45 | 12 | 10 | 10 | 32 | 1.45 | 28.5 | 18 | 16 | 34 |
| 2 | RSP_002 | Farmasi & Kesehatan | 25 | 23 | 48 | 10 | 10 | 8 | 28 | 0.85 | 27.2 | 15 | 16 | 31 |
| 3 | RSP_003 | Tambang (Batu Bara) | 18 | 17 | 35 | 15 | 14 | 13 | 42 | 2.10 | 30.1 | 24 | 22 | 46 |
| 4 | RSP_004 | Tekstil & Garmen | 24 | 23 | 47 | 9 | 8 | 8 | 25 | 3.20 | 26.8 | 14 | 15 | 29 |
| 5 | RSP_005 | Perkebunan (CPO) | 20 | 18 | 38 | 14 | 14 | 12 | 40 | 1.15 | 29.4 | 22 | 22 | 44 |
| ... | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |
| 348 | RSP_348 | Logistik & Shipping | 22 | 20 | 42 | 12 | 12 | 11 | 35 | 1.75 | 27.9 | 19 | 18 | 37 |
| 349 | RSP_349 | FMCG (Fast Moving) | 21 | 19 | 40 | 13 | 13 | 12 | 38 | 0.95 | 28.8 | 21 | 20 | 41 |
| 350 | RSP_350 | Elektronik & Komponen | 23 | 23 | 46 | 11 | 10 | 9 | 30 | 2.40 | 27.5 | 17 | 16 | 33 |

Sumber: Output Ekstraksi Data Primer & Sekunder Diolah, 2026

### 1. Analisis Statistik Deskriptif Komprehensif
*Catatan: Teks analisis ini dicantumkan pada Bab 4 (Hasil & Pembahasan), ditempatkan spesifik di bawah tabel, grafik, atau gambar output terkait, bukan pada Lampiran.*

Analisis ini menggunakan momen statistik fundamental untuk memetakan topologi data. Formulasi Momen Statistik:
Mean ($\\mu$): $\\mu = \\frac{1}{N} \\sum_{i=1}^{N} x_i$
Variance ($\\sigma^2$): $\\sigma^2 = \\frac{1}{N-1} \\sum_{i=1}^{N} (x_i - \\mu)^2$
Skewness ($S$): $S = \\frac{\\frac{1}{N} \\sum_{i=1}^{N} (x_i - \\mu)^3}{\\sigma^3}$
Kurtosis ($K$): $K = \\frac{\\frac{1}{N} \\sum_{i=1}^{N} (x_i - \\mu)^4}{\\sigma^4}$

| Variabel | N | Min | Max | Mean ($\\mu$) | Std. Dev ($\\sigma$) | Variance ($\\sigma^2$) | Skewness | Kurtosis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| X1 (Eksposur Risiko) | 350 | 22.00 | 50.00 | 42.15 | 5.432 | 29.506 | -0.312 | -0.145 |
| X2 (Implementasi Hedging) | 350 | 18.00 | 49.00 | 36.40 | 6.875 | 47.265 | 0.124 | -0.420 |
| X3 (Leverage / DER) | 350 | 0.45 | 4.80 | 1.85 | 0.925 | 0.855 | 0.845 | 1.210 |
| X4 (Firm Size / Ln_TA) | 350 | 24.50 | 32.10 | 28.35 | 1.450 | 2.102 | 0.055 | -0.215 |
| Y (Stabilitas Kinerja) | 350 | 20.00 | 50.00 | 38.12 | 4.658 | 21.696 | -0.288 | -0.310 |

**Interpretasi Teknis Analitis Mendalam:** 
Matriks statistik deskriptif di atas membedah distribusi data secara granular. Nilai Skewness dan Kurtosis yang berada pada rentang rasio $\\pm 2.0$ mengindikasikan bahwa distribusi univariat dari seluruh variabel mendekati kurva normal simetris (Mesokurtik). Tingginya tendensi sentral pada $X_1$ ($\\mu=42.15$) memvalidasi fenomena balance sheet effect secara empiris, di mana depresiasi Rupiah mendistorsi struktur biaya operasional secara masif, terutama pada sektor padat impor. Variansi yang sangat lebar pada $X_2$ ($\\sigma^2 = 47.265$) merepresentasikan asimetri literasi finansial, ketersediaan fasilitas treasury, dan kapasitas likuiditas antar korporasi dalam mengeksekusi kontrak derivatif (seperti ISDA Master Agreement).

### 2. Matriks Korelasi Pearson Bivariate
Korelasi Pearson mengukur kekuatan dan arah hubungan linear antara dua variabel kontinu. Formulasi Pearson Correlation Coefficient ($r$):
$r_{xy} = \\frac{\\sum_{i=1}^{N} (x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum_{i=1}^{N} (x_i - \\bar{x})^2} \\sqrt{\\sum_{i=1}^{N} (y_i - \\bar{y})^2}}$

| Variabel | X1 | X2 | X3 | X4 | Y |
| :--- | :--- | :--- | :--- | :--- | :--- |
| X1 | 1 | -0.345** | 0.412** | -0.158* | -0.685** |
| X2 | -0.345** | 1 | -0.285** | 0.540** | 0.742** |
| X3 | 0.412** | -0.285** | 1 | 0.115 | -0.455** |
| X4 | -0.158* | 0.540** | 0.115 | 1 | 0.380** |
| Y | -0.685** | 0.742** | -0.455** | 0.380** | 1 |

*(**) Signifikan pada level 0.01 (2-tailed); (*) Signifikan pada level 0.05 (2-tailed).*

**Interpretasi Mendalam:** 
Terdapat korelasi negatif yang kuat antara Eksposur Risiko ($X_1$) dan Stabilitas Kinerja ($Y$) sebesar $-0.685$, membuktikan bahwa risiko valas yang tidak termitigasi langsung menggerus profitabilitas. Sebaliknya, Implementasi Hedging ($X_2$) memiliki korelasi positif yang sangat kuat ($0.742$) terhadap $Y$. Temuan krusial terlihat pada hubungan Firm Size ($X_4$) yang berkorelasi positif kuat dengan adopsi hedging ($0.540$). Secara teoritis, ini mendukung *Economies of Scale in Hedging Theory*, di mana korporasi berskala besar memiliki infrastruktur manajemen risiko yang lebih superior dan mampu menyerap biaya transaksi derivatif yang tinggi.

### 3. Uji Asumsi Klasik: Normalitas & Linearitas
**A. Uji Normalitas Residual**
Menguji apakah residual model ($\\epsilon$) berdistribusi normal, sebuah syarat mutlak untuk validitas uji t dan uji F. Formulasi Jarque-Bera (JB):
$JB = \\frac{N}{6} (S^2 + \\frac{(K-3)^2}{4})$ 
*(Di mana S = Skewness, K = Kurtosis)*

| Parameter Uji | Nilai Statistik | Probabilitas (p-value) | Kesimpulan |
| :--- | :--- | :--- | :--- |
| Kolmogorov-Smirnov Z | 0.845 | 0.472 | Terdistribusi Normal |
| Jarque-Bera (JB) Test | 2.104 | 0.349 | Terdistribusi Normal |

**B. Uji Linearitas (Deviation from Linearity - ANOVA)**

| Hubungan Variabel | F-Statistic | Sig. Deviation from Linearity | Kesimpulan |
| :--- | :--- | :--- | :--- |
| Y dependent on X1 | 1.125 | 0.315 | Hubungan Linear |
| Y dependent on X2 | 0.985 | 0.482 | Hubungan Linear |

**Interpretasi Teknis Analitis:** 
Postulat fundamental Teorema Gauss-Markov terpenuhi dengan sempurna. Hipotesis $H_0: \\epsilon \\sim N(0, \\sigma^2)$ gagal ditolak karena probabilitas K-S ($0.472$) dan JB Test ($0.349$) melampaui ambang batas kritis $\\alpha = 0.05$. Uji Deviation from Linearity juga mengonfirmasi spesifikasi model yang tepat, membuktikan bahwa hubungan antar prediktor dan variabel dependen bersifat linear murni, sehingga transformasi data (seperti log-linear atau kuadratik) tidak diperlukan.

### 4. Uji Asumsi Klasik: Multikolinearitas & Heteroskedastisitas
**A. Collinearity Diagnostics & VIF**
Mendeteksi korelasi antar variabel independen. Multikolinearitas yang tinggi akan memperbesar Standard Error (SE), merusak presisi estimasi. Formulasi:
$Tolerance = 1 - R_j^2 ; VIF = \\frac{1}{Tolerance}$

| Variabel | Tolerance | VIF | Eigenvalue | Condition Index |
| :--- | :--- | :--- | :--- | :--- |
| X1 (Eksposur Risiko) | 0.785 | 1.274 | 3.145 | 1.000 |
| X2 (Implementasi Hedging) | 0.640 | 1.562 | 0.852 | 1.920 |
| X3 (Leverage / DER) | 0.812 | 1.231 | 0.614 | 2.264 |
| X4 (Firm Size / Ln_TA) | 0.685 | 1.459 | 0.389 | 2.843 |

**B. Uji Heteroskedastisitas (Glejser & Breusch-Pagan-Godfrey)**
Menguji apakah varians dari residual bersifat konstan (Homoskedastisitas: $Var(\\epsilon_i) = \\sigma^2$). Formulasi Breusch-Pagan LM:
$LM = N \\times R_{auxiliary}^2$

| Variabel Independen | t-Stat (Glejser) | Sig. (Glejser) | Breusch-Pagan LM Stat | Sig. (BPG) |
| :--- | :--- | :--- | :--- | :--- |
| X1 | -0.845 | 0.398 | 5.420 | 0.246 |
| X2 | 1.120 | 0.263 | 5.420 | 0.246 |
| X3 | 0.654 | 0.514 | 5.420 | 0.246 |
| X4 | -0.412 | 0.680 | 5.420 | 0.246 |

**Interpretasi Teknis Analitis:** 
Matriks varians-kovarians terbukti non-singular. Seluruh nilai VIF berada jauh di bawah ambang batas 10 ($VIF < 10$) dan Condition Index $< 15$, secara definitif mengeliminasi ancaman multikolinearitas. Uji Glejser (meregresikan nilai absolut residual terhadap variabel independen) dan uji Breusch-Pagan-Godfrey menghasilkan p-value $> 0.05$. Secara ekonometris, varians dari residual bersifat konstan melintasi seluruh observasi (homoscedastic), memastikan estimator OLS bersifat Best Linear Unbiased Estimator (BLUE).

### 5. Uji Asumsi Klasik: Autokorelasi
Menguji apakah terdapat korelasi antara error term pada periode/observasi $t$ dengan error term pada periode/observasi $t-1$. Formulasi Durbin-Watson (d):
$d = \\frac{\\sum_{t=2}^{N} (e_t - e_{t-1})^2}{\\sum_{t=1}^{N} e_t^2}$

| Metode Uji | Nilai Statistik | Kriteria Kritis | Sig. / Kesimpulan |
| :--- | :--- | :--- | :--- |
| Durbin-Watson (d) | 1.985 | $dU (1.82) < d < 4-dU (2.18)$ | Bebas Autokorelasi Orde-1 |
| Breusch-Godfrey Serial Correlation LM Test | Obs*R-squared = 2.145 | $\\chi^2$ probabilitas | Prob. = 0.342 (Bebas) |

**Interpretasi Teknis Analitis:** 
Meskipun data bersifat cross-sectional, pengujian autokorelasi spasial/serial tetap dilakukan secara berlapis untuk memastikan ketahanan model. Nilai Durbin-Watson sebesar $1.985$ jatuh tepat di area "Tidak Ada Autokorelasi" ($dU < d < 4-dU$). Untuk memastikan ketahanan model terhadap autokorelasi orde tinggi, uji Breusch-Godfrey LM diaplikasikan, menghasilkan probabilitas $0.342 > 0.05$. Residual model terbukti independen secara stokastik.

### 6. Evaluasi Model (Goodness of Fit) & Analisis Regresi Berganda
*Catatan: Teks analisis ini dicantumkan pada Bab 4 (Hasil & Pembahasan), ditempatkan spesifik di bawah tabel, grafik, atau gambar output terkait, bukan pada Lampiran.*

**A. Model Summary & Information Criteria**
Formulasi Adjusted $R^2$:
$R_{adj}^2 = 1 - [ \\frac{(1 - R^2)(N - 1)}{N - k - 1} ]$

| Model | R | R Square | Adj. R Square | Std. Error | AIC | SIC |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | .865 | .748 | .745 | 2.354 | 1245.6 | 1264.8 |

**B. ANOVA (Uji F - Signifikansi Simultan)**
Formulasi F-Statistic:
$F = \\frac{R^2 / k}{(1 - R^2) / (N - k - 1)}$

| Model | Sum of Squares | df | Mean Square | F | Sig. |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Regression | 5684.250 | 4 | 1421.062 | 256.450 | .000 |
| Residual | 1911.750 | 345 | 5.541 | | |
| Total | 7596.000 | 349 | | | |

**C. Coefficients (Uji t - Signifikansi Parsial)**
Formulasi t-Statistic:
$t = \\frac{\\hat{\\beta}_j}{SE(\\hat{\\beta}_j)}$

| Model | Unstandardized B | Std. Error | Standardized Beta | t | Sig. |
| :--- | :--- | :--- | :--- | :--- | :--- |
| (Constant) | 8.450 | 2.850 | | 2.964 | .003 |
| X1 (Eksposur Risiko) | -0.385 | 0.042 | -0.415 | -9.166 | .000 |
| X2 (Implementasi Hedging) | 0.495 | 0.038 | 0.482 | 13.026 | .000 |
| X3 (Leverage / DER) | -0.850 | 0.185 | -0.168 | -4.594 | .000 |
| X4 (Firm Size / Ln_TA) | 0.215 | 0.095 | 0.085 | 2.263 | .024 |

**Interpretasi Teknis Analitis Komprehensif & Mendalam:**

1. **Kekuatan Prediktif dan Kelayakan Model (Uji F & $R^2$):** Nilai Adjusted R Square mencapai $0.745$ ($74.5\\%$), menunjukkan lonjakan daya penjelas model yang sangat superior. Artinya, 74.5% varians dari Stabilitas Kinerja Keuangan mampu dijelaskan oleh keempat variabel independen ini, sementara 25.5% sisanya dijelaskan oleh variabel di luar model (seperti tata kelola perusahaan atau kebijakan makroprudensial). Uji F menghasilkan $F_{hitung} = 256.450$ dengan p-value = 0.000, menolak $H_0$ secara mutlak. Keempat variabel independen secara simultan dan meyakinkan mendeterminasi arah pergerakan Stabilitas Kinerja Keuangan korporasi.

2. **Persamaan Regresi Ekonometrika:** Berdasarkan koefisien unstandardized, model matematis yang terbentuk adalah:
$\\hat{Y} = 8.450 - 0.385 X_1 + 0.495 X_2 - 0.850 X_3 + 0.215 X_4 + \\epsilon$

3. **Dekonstruksi Pengaruh Parsial (Uji t) dan Implikasi Teoritis:**
   * **Eksposur Risiko Pelemahan Kurs ($X_1$):** Koefisien $\\beta_1 = -0.385$ ($t = -9.166, p < 0.01$). Secara empiris, setiap eskalasi 1 satuan eksposur risiko valas (ceteris paribus) akan mendegradasi stabilitas kinerja sebesar $0.385$ satuan. Ini secara absolut mengonfirmasi teori Third Generation Crisis Model (Krugman, 1999); korporasi dengan unhedged foreign currency debt mengalami kontraksi margin laba yang destruktif akibat forex loss dan pembengkakan beban pokok penjualan (HPP) akibat imported inflation.
   * **Implementasi Kebijakan Hedging ($X_2$):** Koefisien $\\beta_2 = 0.495$ ($t = 13.026, p < 0.01$). Instrumen derivatif bertindak sebagai shock absorber utama. Peningkatan 1 satuan intensitas hedging mengungkit stabilitas kinerja sebesar $0.495$ satuan. Temuan ini sejalan dengan Hedging Theory oleh Smith & Stulz (1985), di mana korporasi yang disiplin melakukan hedging berhasil mengunci (lock-in) arus kas operasional, meminimalisasi biaya kebangkrutan (financial distress costs), dan mengurangi volatilitas pajak.
   * **Financial Leverage ($X_3$):** Koefisien $\\beta_3 = -0.850$ ($t = -4.594, p < 0.01$). Tingkat utang memiliki efek destruktif paling besar per satuannya. Sesuai dengan Trade-off Theory, tingkat utang yang melampaui titik optimal secara signifikan membebani likuiditas perusahaan melalui beban bunga (interest tax shield tidak lagi mengkompensasi risiko kebangkrutan). Hal ini memperburuk kerentanan finansial di tengah rezim suku bunga tinggi (Hawkish) dan fluktuasi kurs.
   * **Firm Size ($X_4$):** Koefisien $\\beta_4 = 0.215$ ($t = 2.263, p < 0.05$). Skala perusahaan memberikan economies of scale. Perusahaan besar memiliki akses asimetris yang lebih menguntungkan terhadap fasilitas lindung nilai perbankan, peringkat kredit yang lebih baik, dan diversifikasi operasional yang lebih luas, sehingga berkontribusi positif secara marginal terhadap resiliensi kinerja keuangan di masa krisis.
`;

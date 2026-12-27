# Transisi Listrik Global: Produksi dan Bauran Energi

## 1. Judul dan Tujuan Dashboard

**Judul:** Dashboard Visualisasi Data Transisi Listrik Global: Produksi dan Bauran Energi (2000-2024)

**Tujuan:** Dashboard berbasis web ini dibuat untuk menyajikan perubahan produksi dan bauran pembangkitan listrik dunia secara interaktif menggunakan HTML, CSS, JavaScript murni, dan Chart.js (`v4.4.7`). Pengguna dapat membandingkan laju pertumbuhan energi terbarukan terhadap bahan bakar fosil dan nuklir lintas waktu, melihat peringkat 10 negara produsen listrik terbesar pada tahun tertentu, menelusuri komposisi tiap sumber pembangkit, serta memverifikasi angka grafik secara langsung pada tabel ringkasan.

## 2. Sumber dan Deskripsi Singkat Dataset

- **Nama Dataset:** Our World in Data Energy Dataset (kompilasi resmi dari Ember Yearly Electricity Data dan Energy Institute Statistical Review of World Energy).
- **URL Sumber:** https://github.com/owid/energy-data
- **Cakupan Data:** Tahun `2000` hingga `2024` (25 periode tahunan) untuk agregat **Dunia (World)** dan **10 negara utama** (Tiongkok, Amerika Serikat, India, Rusia, Jepang, Brasil, Kanada, Jerman, Korea Selatan, dan Indonesia), total 275 baris catatan terverifikasi dalam `data/dataset.json`.
- **Variabel dan Satuan:** Total pembangkitan listrik (`total`), kelompok sumber utama (`renewables`, `fossil`, `nuclear`), serta rincian 8 sumber pembangkit (`coal`, `gas`, `hydro`, `nuclear`, `wind`, `solar`, `oil`, `other_renewables`) dalam satuan **TWh** (Terawatt-hour, 1 TWh = 1 miliar kWh).
- **Reproduksi Data:** Jalankan `python scripts/prepare_data.py` untuk mengunduh ulang CSV resmi dan memperbarui `data/dataset.json`.

## 3. Penjelasan Masing-Masing Visualisasi

1. **Line Chart (Tren Produksi Listrik 2000-2024):**
   Menampilkan lintasan tahunan keluaran listrik dari energi terbarukan, bahan bakar fosil, dan nuklir untuk wilayah atau negara yang dipilih pada filter. Titik tahun terpilih diperbesar agar pengguna mudah menelusuri perubahan historis dan melihat angka akurat lewat tooltip hover maupun ketukan layar sentuh.
2. **Horizontal Bar Chart (Perbandingan 10 Negara Utama):**
   Membandingkan produksi listrik energi terbarukan dan bahan bakar fosil pada 10 negara produsen utama pada tahun terpilih. Orientasi batang horizontal dengan sumbu mulai dari nol (`beginAtZero: true`) dan pengurutan menurun memudahkan pembacaan peringkat di layar desktop maupun ponsel, serta menandai negara yang sedang dipilih.
3. **Pie Chart dan Legenda Terstruktur (Komposisi Bauran Pembangkit):**
   Memperlihatkan proporsi delapan sumber pembangkit listrik (Batu Bara, Gas Alam, Tenaga Air, Nuklir, Tenaga Angin, Tenaga Surya, Minyak, serta Bioenergi & Panas Bumi) terhadap total produksi tahun terpilih. Dilengkapi daftar legenda eksternal berisi persentase dan nilai absolut dalam TWh agar angka tetap terbaca tepat tanpa menebak sudut irisan.
4. **Ringkasan Terhitung dan Tabel Verifikasi Data:**
   Menampilkan tiga angka utama terhitung otomatis (Total Produksi dalam TWh, Pangsa Energi Terbarukan beserta selisih poin persen terhadap tahun awal tersedia, dan Sumber Pembangkit Dominan) serta tabel semantik seluruh wilayah pada tahun terpilih untuk mencocokkan nilai di setiap grafik.
5. **Interaktivitas dan Aksesibilitas:**
   Dilengkapi filter dropdown **Wilayah / Negara** dan **Tahun** yang memperbarui seluruh grafik dan tabel secara sinkron, tooltip interaktif Chart.js, switch ikon **Mode Gelap (default) / Mode Terang** di bilah navigasi atas, navigasi responsif mobile, dan dukungan penuh keyboard serta `prefers-reduced-motion`.

## 4. Link Deployment Aplikasi

- **URL Publik (Vercel):** https://owid.adithana.dev
- **Repository GitHub:** https://github.com/AdithanaDharma/visdat

## 5. Screenshot Tampilan Dashboard

### Tampilan Desktop (Mode Gelap Default)

![Tampilan Desktop Mode Gelap Dashboard Transisi Listrik Global](https://raw.githubusercontent.com/AdithanaDharma/visdat/main/screenshots/dashboard-desktop-dark.png)

### Tampilan Desktop (Mode Terang)

![Tampilan Desktop Mode Terang Dashboard Transisi Listrik Global](https://raw.githubusercontent.com/AdithanaDharma/visdat/main/screenshots/dashboard-desktop-light.png)

### Tampilan Mobile (390px)

![Tampilan Mobile Dashboard Transisi Listrik Global](https://raw.githubusercontent.com/AdithanaDharma/visdat/main/screenshots/dashboard-mobile-dark.png)

## Menjalankan Secara Lokal

```bash
python -m http.server 8080
```

Buka `http://localhost:8080` di browser.

## Struktur Berkas

- `index.html`: Struktur halaman dashboard, navigasi atas dengan switch tema ikon, filter wilayah/tahun, 3 wadah grafik, dan tabel verifikasi.
- `styles.css`: Token warna mode gelap (default) dan terang teruji WCAG AA serta layout responsif 3 rentang layar.
- `app.js`: Logika pemuatan dataset, rendering Chart.js, filter dinamis, switch tema, dan aksesibilitas.
- `vercel.json`: Konfigurasi situs statis dan header cache Vercel.
- `data/config.json` & `data/dataset.json`: Konfigurasi jalur dan data resmi OWID (2000-2024).
- `scripts/prepare_data.py`: Skrip ekstraksi ulang dataset resmi OWID.
- `screenshots/`: Tangkapan layar dashboard yang ditautkan ke README melalui tautan raw GitHub.
- `DESIGN.md`: Dokumentasi arah visual, rasio kontras warna, tipografi, dan alasan keputusan desain.

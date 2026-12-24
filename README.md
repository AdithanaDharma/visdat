# Dashboard Visualisasi Data: Transisi Listrik Global

Aplikasi dashboard visualisasi data berbasis web menggunakan HTML, CSS, JavaScript murni, dan library Chart.js (`v4.4.7`). Dashboard ini menyajikan data produksi dan bauran pembangkitan listrik global serta dirancang dengan arsitektur **dataset swappable** sehingga dataset dapat diganti tanpa mengubah kode antarmuka.

## Sumber Dataset Bawaan

- **Dataset:** Our World in Data Energy Dataset (kompilasi resmi dari Ember Yearly Electricity Data dan Energy Institute Statistical Review of World Energy).
- **Repositori Sumber:** https://github.com/owid/energy-data
- **Cakupan:** Tahun 2000 hingga 2024 pada agregat Dunia (World) dan 10 negara utama (Tiongkok, Amerika Serikat, India, Rusia, Jepang, Brasil, Kanada, Jerman, Korea Selatan, dan Indonesia).
- **Reproduksi Data:** Jalankan `python scripts/prepare_data.py` untuk mengunduh ulang CSV resmi dan memperbarui `data/dataset.json`.

## Visualisasi yang Tersedia

1. **Line Chart (Tren):** Menampilkan perubahan produksi listrik energi terbarukan, bahan bakar fosil, dan nuklir sepanjang tahun 2000 hingga 2024 untuk wilayah terpilih.
2. **Bar Chart (Perbandingan Kategori):** Membandingkan keluaran listrik energi terbarukan dan fosil pada 10 negara utama di tahun terpilih dalam orientasi horizontal agar mudah dibaca di layar ponsel maupun desktop.
3. **Pie Chart (Komposisi):** Menunjukkan proporsi sumber pembangkit listrik (batu bara, gas alam, tenaga air, nuklir, angin, surya, minyak, serta bioenergi dan panas bumi) lengkap dengan rincian persentase dan nilai TWh.
4. **Ringkasan Terhitung & Tabel Data:** Tiga angka utama yang dihitung langsung dari data nyata dan tabel semantik untuk memverifikasi angka di setiap grafik.

## Cara Mengganti Dataset (Swap Dataset)

Dashboard membaca judul, subjudul, label filter, pertanyaan grafik, sumbu, satuan, dan catatan sumber langsung dari `data/dataset.json`. Tersedia dua cara mengganti dataset:

### Cara 1: Swap Langsung di Browser (CSV atau JSON)
1. Buka dashboard, lalu klik tombol **Ganti Dataset**.
2. Pilih tab **Unggah CSV** untuk mengunggah berkas CSV mentah dari Kaggle atau portal data terbuka, lalu petakan kolom kategori, periode, seri grafik, dan komponen Pie Chart.
3. Klik **Terapkan Dataset CSV** untuk melihat seluruh dashboard berubah secara instan.
4. Jika ingin menjadikan dataset baru tersebut permanen di GitHub dan Vercel, klik **Unduh dataset.json aktif**, timpa berkas `data/dataset.json`, lalu commit dan push ke GitHub.

### Cara 2: Swap Permanen Lewat File atau Skrip CLI
- **Lewat JSON manual:** Salin contoh struktur dari `data/dataset.template.json`, isi data Anda, lalu simpan sebagai `data/dataset.json` (atau arahkan `data/config.json` ke nama file baru Anda).
- **Lewat skrip Python:**
  ```bash
  python scripts/csv_to_dataset.py data_anda.csv \
    --entity-col negara \
    --period-col tahun \
    --line-cols terbarukan,fosil \
    --bar-cols terbarukan,fosil \
    --pie-cols batu_bara,gas,hidro,surya \
    --title "Judul Dashboard Baru" \
    --unit "TWh" \
    --out data/dataset.json
  ```

## Menjalankan Secara Lokal

Karena dashboard mengambil `data/config.json` dan `data/dataset.json` menggunakan `fetch`, jalankan lewat server HTTP lokal (bukan membuka file langsung lewat `file://`):

```bash
python -m http.server 8080
```

Lalu buka `http://localhost:8080` di browser.

## Deployment ke GitHub dan Vercel

1. Buat repository baru di GitHub, lalu hubungkan dan push folder proyek ini:
   ```bash
   git remote add origin https://github.com/<username>/<nama-repo>.git
   git push -u origin main
   ```
2. Masuk ke https://vercel.com/new, impor repository GitHub tersebut dengan pengaturan **Framework Preset: Other** dan **Root Directory: `./`**, lalu klik **Deploy**.
3. Setiap kali `data/dataset.json` diganti dan di-push ke GitHub, Vercel otomatis memperbarui tampilan publik.

## Struktur Berkas

- `index.html`: Struktur halaman dashboard dan dialog ganti dataset.
- `styles.css`: Token warna tema terang/gelap teruji WCAG AA dan tata letak responsif 3 rentang layar.
- `app.js`: Logika Chart.js, filter dinamis, parser CSV/JSON, ekspor CSV/JSON, dan aksesibilitas.
- `data/config.json`: Konfigurasi jalur dataset aktif.
- `data/dataset.json`: Dataset bawaan nyata (OWID / Ember 2000-2024).
- `data/dataset.template.json`: Contoh struktur skema untuk penggantian dataset manual.
- `scripts/prepare_data.py`: Skrip ekstraksi dataset resmi OWID.
- `scripts/csv_to_dataset.py`: Skrip konversi CSV generik ke skema dashboard.
- `DESIGN.md`: Dokumentasi arah visual, kontras warna, tipografi, dan alasan keputusan desain.

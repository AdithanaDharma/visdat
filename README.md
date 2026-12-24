# Dashboard Visualisasi Data: Transisi Listrik Global

Aplikasi dashboard visualisasi data berbasis web menggunakan HTML, CSS, JavaScript murni, dan library Chart.js (`v4.4.7`). Dashboard ini menyajikan data produksi dan bauran pembangkitan listrik global serta dirancang dengan arsitektur **dataset swappable** sehingga dataset dapat diganti tanpa mengubah kode antarmuka.

- **URL Publik Target:** https://visdat.adithana.dev
- **Repository:** https://github.com/AdithanaDharma/visdat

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
4. Jika ingin menjadikannya permanen di server VPS, klik **Unduh dataset.json aktif** lalu timpa berkas `data/dataset.json` di folder proyek VPS. Karena folder `./data` ter-mount sebagai volume Docker dan Nginx mengirim `Cache-Control: no-cache` pada `/data/`, perubahan langsung aktif tanpa rebuild image.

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

## Deployment di VPS dengan Docker dan Cloudflare Tunnel

### 1. Clone repository di VPS
```bash
git clone https://github.com/AdithanaDharma/visdat.git
cd visdat
cp .env.example .env
```

### 2. Pilih salah satu mode Cloudflare Tunnel

#### Opsi A: VPS sudah menjalankan `cloudflared` (tunnel yang sudah ada)
Jalankan container dashboard saja (hanya bind ke `127.0.0.1:8085`):
```bash
docker compose up -d --build
```
Lalu tambahkan rute **Public Hostname** di Cloudflare Zero Trust (Networks > Tunnels > pilih tunnel aktif > Public Hostname) atau pada berkas `config.yml` `cloudflared` Anda:
- **Hostname:** `visdat.adithana.dev`
- **Service:** `http://127.0.0.1:8085` (atau `http://visdat:80` jika tunnel berada dalam Docker network yang sama)

Contoh potongan `ingress` jika memakai `cloudflared` lokal berbasis `config.yml`:
```yaml
ingress:
  - hostname: visdat.adithana.dev
    service: http://127.0.0.1:8085
  - service: http_status:404
```

#### Opsi B: Menjalankan `cloudflared` khusus proyek ini via Docker Compose
1. Buat tunnel di Cloudflare Zero Trust, salin token tunnel, lalu isi `CLOUDFLARE_TUNNEL_TOKEN` di berkas `.env`.
2. Tambahkan **Public Hostname** di Cloudflare Zero Trust:
   - **Hostname:** `visdat.adithana.dev`
   - **Service:** `http://visdat:80`
3. Jalankan container dashboard bersama `cloudflared`:
   ```bash
   docker compose --profile tunnel up -d --build
   ```

### 3. Verifikasi Container
```bash
docker compose ps
curl -I http://127.0.0.1:8085/healthz
```

## Menjalankan Secara Lokal Tanpa Docker

```bash
python -m http.server 8080
```
Lalu buka `http://localhost:8080` di browser.

## Struktur Berkas

- `index.html`: Struktur halaman dashboard dan dialog ganti dataset.
- `styles.css`: Token warna tema terang/gelap teruji WCAG AA dan tata letak responsif 3 rentang layar.
- `app.js`: Logika Chart.js, filter dinamis, parser CSV/JSON, ekspor CSV/JSON, dan aksesibilitas.
- `Dockerfile`, `nginx.conf`, `docker-compose.yml`, `.dockerignore`, `.env.example`: Konfigurasi container Nginx Alpine dan Cloudflare Tunnel.
- `data/config.json`: Konfigurasi jalur dataset aktif.
- `data/dataset.json`: Dataset bawaan nyata (OWID / Ember 2000-2024).
- `data/dataset.template.json`: Contoh struktur skema untuk penggantian dataset manual.
- `scripts/prepare_data.py`: Skrip ekstraksi dataset resmi OWID.
- `scripts/csv_to_dataset.py`: Skrip konversi CSV generik ke skema dashboard.
- `DESIGN.md`: Dokumentasi arah visual, kontras warna, tipografi, dan alasan keputusan desain.

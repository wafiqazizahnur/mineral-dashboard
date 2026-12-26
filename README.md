# Produksi dan Harga Mineral Penting Dunia

## Tujuan Dashboard

Nikel, litium, kobalt, tembaga, dan tanah jarang banyak dipakai untuk membuat baterai, kabel, dan magnet. Produksinya tidak merata karena beberapa mineral sebagian besar hanya dihasilkan oleh satu negara. Contohnya, Indonesia menghasilkan 62,3% nikel dunia pada 2024.
Dashboard ini dibuat untuk menampilkan informasi tersebut dalam bentuk grafik yang mudah dipahami. Melalui dashboard ini, pengguna dapat mengetahui:

1. Negara penghasil terbesar untuk setiap mineral pada 2024.
2. Porsi setiap negara dalam produksi dunia.
3. Perubahan harga mineral dari 2021 sampai 2024.
4. Perbandingan peran beberapa negara pada kelima mineral.

## Sumber dan Deskripsi Dataset

- Nama dataset: Mineral Commodity Summaries 2026 Data Release
- Penerbit: U.S. Geological Survey (USGS), lembaga survei geologi Amerika Serikat
- Sumber: https://doi.org/10.5066/P1WKQ63T
- Ukuran: 8.886 baris dan 12 kolom

Dataset ini berisi data produksi, cadangan, perdagangan, dan harga berbagai mineral. Dashboard hanya menggunakan data lima mineral, yaitu produksi tambang per negara tahun 2024 dan harga tahun 2021–2024. File aslinya tersedia di `data/MCS2026_Commodities_Data.csv`.

Beberapa hal yang perlu diperhatikan saat membaca data:

- Satuan harga setiap mineral pada dataset berbeda. Agar seragam, semua harga ditampilkan dalam dolar AS per ton. Harga hasil konversi dibulatkan ke puluhan.
- Produksi litium Amerika Serikat dirahasiakan, sehingga tidak ikut dihitung.
- Sebagian angka produksi 2024 masih berupa estimasi dari USGS.

## Penjelasan Visualisasi

### 1. Bar Chart: Negara Penghasil Terbesar

Grafik batang ini membandingkan jumlah produksi enam negara teratas. Semakin panjang batangnya, semakin besar produksinya. Jika batang diklik, akan muncul jumlah produksi, peringkat negara, dan mineral lain yang dihasilkan negara tersebut.

### 2. Line Chart: Harga per Ton, 2021–2024

Grafik garis ini menunjukkan perubahan harga mineral setiap tahun. Harga tertinggi dan terendah diberi tanda agar mudah ditemukan. Jika titik tahun diklik, akan muncul harga dan persentase perubahannya dari tahun sebelumnya.

### 3. Pie Chart: Porsi Tiap Negara

Grafik lingkaran ini menunjukkan porsi empat negara teratas dalam produksi dunia. Negara lainnya digabung menjadi "Negara lain". Jika bagian tersebut diklik, akan muncul daftar negara di dalamnya.

### 4. Radar Chart: Perbandingan Negara di Lima Mineral

Grafik radar ini membandingkan porsi produksi tiga negara pada kelima mineral. Semakin jauh titik dari tengah, semakin besar porsi negara tersebut. Negara yang dibandingkan dapat diganti melalui menu pilihan di atas grafik.

Bar, line, dan pie chart berubah sesuai mineral yang dipilih pada menu.

## Tampilan Dashboard

### Desktop

![Dashboard desktop bagian atas](screenshots/Laptop_01.png)
![Dashboard desktop bagian bawah](screenshots/Laptop_02.png)

### Smartphone

<p>
  <img src="screenshots/Smartphone_01.jpeg" width="19%" alt="Halaman awal di smartphone">
  <img src="screenshots/Smartphone_02.jpeg" width="19%" alt="Detail harga nikel">
  <img src="screenshots/Smartphone_03.jpeg" width="19%" alt="Detail radar">
  <img src="screenshots/Smartphone_04.jpeg" width="19%" alt="Detail porsi negara">
  <img src="screenshots/Smartphone_05.jpeg" width="19%" alt="Detail negara penghasil">
</p>

## Link Deployment

HTML, CSS, JavaScript, dan Chart.js 4.4.9.
Dashboard dapat diakses melalui: https://mineral-dashboard.vercel.app/

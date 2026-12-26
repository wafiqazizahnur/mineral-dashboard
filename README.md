# Produksi dan Harga Mineral Penting Dunia

Dashboard web tentang lima mineral yang dipakai untuk baterai, kabel, dan magnet: nikel, litium, kobalt, tembaga, dan tanah jarang.

Link dashboard: https://mineral-dashboard.vercel.app/

## Tampilan Dashboard

Desktop:
![Dashboard desktop bagian atas](screenshots/Laptop_01.png)
![Dashboard desktop bagian bawah](screenshots/Laptop_02.png)

Smartphone:
<p>
  <img src="screenshots/Smartphone_01.jpeg" width="19%" alt="Halaman awal di smartphone">
  <img src="screenshots/Smartphone_02.jpeg" width="19%" alt="Detail harga nikel">
  <img src="screenshots/Smartphone_03.jpeg" width="19%" alt="Detail radar">
  <img src="screenshots/Smartphone_04.jpeg" width="19%" alt="Detail porsi negara">
  <img src="screenshots/Smartphone_05.jpeg" width="19%" alt="Detail negara penghasil">
</p>

## TujuanLink dashboard: https://mineral-dashboard.vercel.app/

## Tampilan Dashboard

Desktop:

![Dashboard desktop bagian atas](screenshots/Laptop_01.png)

![Dashboard desktop bagian bawah](screenshots/Laptop_02.png)

Smartphone:

<p>
  <img src="screenshots/Smartphone_01.jpeg" width="19%" alt="Halaman awal di smartphone">
  <img src="screenshots/Smartphone_02.jpeg" width="19%" alt="Detail harga nikel">
  <img src="screenshots/Smartphone_03.jpeg" width="19%" alt="Detail radar">
  <img src="screenshots/Smartphone_04.jpeg" width="19%" alt="Detail porsi negara">
  <img src="screenshots/Smartphone_05.jpeg" width="19%" alt="Detail negara penghasil">
</p>

Dashboard ini menunjukkan negara mana yang paling banyak menghasilkan tiap mineral pada 2024, berapa porsinya dalam produksi dunia, dan bagaimana harganya berubah dari 2021 sampai 2024.

## Dataset

Data berasal dari [Mineral Commodity Summaries 2026 Data Release](https://doi.org/10.5066/P1WKQ63T) yang diterbitkan U.S. Geological Survey (USGS), dengan lisensi CC0. Dataset aslinya berisi 8.886 baris dan 12 kolom tentang produksi, cadangan, perdagangan, dan harga mineral.

Yang dipakai di dashboard ini hanya produksi tambang per negara tahun 2024 dan harga tahun 2021–2024 untuk lima mineral. File aslinya ada di `data/MCS2026_Commodities_Data.csv`.

## Visualisasi

| Grafik | Jenis | Isi |
|---|---|---|
| Negara Penghasil Terbesar | Bar chart | Produksi enam negara teratas |
| Harga per Ton, 2021–2024 | Line chart | Perubahan harga mineral yang dipilih |
| Porsi Tiap Negara | Pie chart | Porsi empat negara teratas dan negara lain |
| Perbandingan Negara di Lima Mineral | Radar chart | Porsi produksi tiga negara di semua mineral |

Semua grafik bisa diklik untuk melihat detailnya. Negara yang dipilih ikut disorot di bar, pie, dan radar. Negara di radar juga bisa diganti.

## Catatan data

- Harga kobalt dan tembaga aslinya per pon, dan tanah jarang per kilogram. Semuanya diubah ke dolar AS per ton lalu dibulatkan ke puluhan.
- Harga litium adalah harga litium karbonat kelas baterai. Harga tanah jarang adalah harga oksida neodimium-praseodimium.
- Sebagian angka produksi 2024 masih berupa estimasi USGS.
- Produksi litium Amerika Serikat dirahasiakan, jadi tidak ikut dihitung.

## Menjalankan

Buka `index.html` di browser.

Kalau file CSV diganti, jalankan `node scripts/siapkan-data.js` untuk memperbarui `data/minerals.js`.

Dibuat dengan HTML, CSS, JavaScript, dan Chart.js 4.4.9.

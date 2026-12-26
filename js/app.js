const dataMineral = window.DATA_MINERAL;
const daftarTahun = ["2021", "2022", "2023", "2024"];
const urutanRadar = ["tembaga", "nikel", "litium", "kobalt", "tanah-jarang"];
const mineralRadar = urutanRadar.map((id) => dataMineral.find((m) => m.id === id));

const warnaBiru = "#1f5fe0";
const warnaBatang = "#b4c6de";
const warnaTeks = "#10233f";
const warnaGrid = "rgba(40, 80, 140, 0.14)";
const warnaPie = ["#1f5fe0", "#e8622c", "#0b8f7f", "#8a4fd0", "#a9b6c8"];
const warnaRadar = ["#1f5fe0", "#e8622c", "#0b8f7f"];
const jenisGaris = ["solid", "dashed", "dotted"];

const kotakDetail = document.getElementById("detail");
const menuMineral = document.getElementById("pilih-mineral");
const menuNegara = document.getElementById("pilih-negara");
const layarKecil = window.matchMedia("(max-width: 520px)");
const animasiMati = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let mineralAktif = dataMineral[0];
let negaraRadar = ["Indonesia", "China", "RD Kongo"];
let negaraDisorot = null;
let grafik = {};

function isiTeks(id, teks) {
  document.getElementById(id).textContent = teks;
}

function formatAngka(angka, desimal = 0) {
  return angka.toLocaleString("id-ID", { maximumFractionDigits: desimal });
}

function formatPersen(angka) {
  if (angka > 0 && angka < 0.1) {
    return formatAngka(angka, 2) + "%";
  }
  return formatAngka(angka, 1) + "%";
}

function formatDolar(angka) {
  return "$" + formatAngka(angka);
}

function formatTon(angka) {
  if (angka >= 1000000) {
    return formatAngka(angka / 1000000, 2) + " juta ton";
  }
  if (angka >= 1000) {
    return formatAngka(angka / 1000, 1) + " ribu ton";
  }
  return formatAngka(angka) + " ton";
}

function formatRibuan(angka) {
  const desimal = angka >= 100000 ? 0 : 1;
  return formatAngka(angka / 1000, desimal);
}

function namaJudul(mineral) {
  return mineral.nama === "Tanah jarang" ? "Tanah Jarang" : mineral.nama;
}

// Porsi negara (%) terhadap total produksi
function hitungPorsi(mineral, negara) {
  const total = Object.values(mineral.produksi).reduce((a, b) => a + b, 0);
  const produksi = mineral.produksi[negara] || 0;
  return (produksi / total) * 100;
}

function teksPorsi(mineral, negara) {
  if (mineral.dirahasiakan.includes(negara)) {
    return "Dirahasiakan";
  }
  return formatPersen(hitungPorsi(mineral, negara));
}

// "Lainnya" tidak diurutkan karena merupakan gabungan beberapa negara
function urutkanNegara(mineral) {
  const negara = Object.keys(mineral.produksi).filter((nama) => nama !== "Lainnya");
  negara.sort((a, b) => mineral.produksi[b] - mineral.produksi[a]);
  return negara.map((nama) => ({
    nama: nama,
    produksi: mineral.produksi[nama],
    porsi: hitungPorsi(mineral, nama),
  }));
}

function cariPeringkat(mineral, negara) {
  return urutkanNegara(mineral).findIndex((item) => item.nama === negara) + 1;
}

function buatGrafik(nama, keterangan, konfigurasi) {
  if (grafik[nama]) {
    grafik[nama].destroy();
  }
  const canvas = document.getElementById("c-" + nama);
  canvas.setAttribute("aria-label", keterangan);
  grafik[nama] = new Chart(canvas, konfigurasi);
}

function ubahKursor(event, elemen) {
  event.native.target.style.cursor = elemen.length > 0 ? "pointer" : "default";
}

function tampilkanRingkasan(mineral) {
  const negara = urutkanNegara(mineral);
  const tigaTeratas = negara.slice(0, 3);
  const porsiTiga = tigaTeratas.reduce((total, item) => total + item.porsi, 0);
  const namaTiga = tigaTeratas.map((item) => item.nama).join(", ");

  const harga = mineral.harga;
  const perubahan = Math.round((harga[3] / harga[0] - 1) * 100);
  const arah = perubahan < 0 ? "turun" : "naik";

  document.getElementById("kartu").innerHTML = `
    <div>
      <dt>Produksi dunia</dt>
      <dd>${formatTon(mineral.produksiDunia)}<small>selama 2024</small></dd>
    </div>
    <div>
      <dt>Penghasil terbesar</dt>
      <dd>${negara[0].nama}<small>${formatPersen(negara[0].porsi)} produksi dunia</small></dd>
    </div>
    <div>
      <dt>Tiga negara teratas</dt>
      <dd>${formatPersen(porsiTiga)}<small>${namaTiga}</small></dd>
    </div>
    <div>
      <dt>Harga rata-rata 2024</dt>
      <dd>${formatDolar(harga[3])}<small>per ton, ${arah} ${Math.abs(perubahan)}% sejak 2021</small></dd>
    </div>`;

  isiTeks("tentang-judul", "Tentang " + mineral.nama.toLowerCase());
  isiTeks("tentang-isi", mineral.kegunaan);
}

function kalimatHarga(harga) {
  if (harga[1] > harga[0] && harga[2] < harga[1] && harga[3] < harga[2]) {
    return "Harga memuncak pada 2022, lalu turun dua tahun berturut-turut.";
  }
  if (harga[2] < harga[1] && harga[3] > harga[2]) {
    return "Harga turun sampai 2023, lalu naik lagi pada 2024.";
  }
  return "Harga berubah setiap tahun.";
}

function posisiLabelHarga(harga, i) {
  if (i === 0) {
    return harga[0] > harga[1] ? { rata: "left", x: 4, y: -18 } : { rata: "left", x: 4, y: 20 };
  }
  if (i === 3) {
    return harga[3] > harga[2] ? { rata: "right", x: -4, y: -18 } : { rata: "right", x: -4, y: 20 };
  }

  const rataTetangga = (harga[i - 1] + harga[i + 1]) / 2;
  if (harga[i] < rataTetangga) {
    return { rata: "center", x: 0, y: 20 };
  }
  if (harga[i] < harga[i - 1]) {
    return { rata: "left", x: 4, y: -16 };
  }
  return { rata: "center", x: 0, y: -18 };
}

function gambarTanda(ctx, titik, posisi, teks, warna, latar) {
  ctx.font = "600 12px Sora, sans-serif";
  const lebar = ctx.measureText(teks).width + 14;

  let x = titik.x - lebar / 2;
  if (posisi.rata === "left") {
    x = titik.x + posisi.x;
  } else if (posisi.rata === "right") {
    x = titik.x + posisi.x - lebar;
  }
  const y = posisi.y < 0 ? titik.y + posisi.y - 31 : titik.y + posisi.y + 10;

  ctx.fillStyle = latar;
  ctx.beginPath();
  ctx.roundRect(x, y, lebar, 20, 6);
  ctx.fill();
  ctx.fillStyle = warna;
  ctx.textAlign = "left";
  ctx.fillText(teks, x + 7, y + 10.5);
}

function tampilkanHarga(mineral) {
  const harga = mineral.harga;
  const tertinggi = harga.indexOf(Math.max(...harga));
  const terendah = harga.indexOf(Math.min(...harga));

  isiTeks("judul-line", `Harga ${namaJudul(mineral)} per Ton, 2021–2024`);
  isiTeks("sub-line", `${kalimatHarga(harga)} Harga ${mineral.jenisHarga}.`);

  const labelHarga = {
    id: "labelHarga",
    afterDatasetsDraw(chart) {
      const ctx = chart.ctx;
      const titik = chart.getDatasetMeta(0).data;
      ctx.save();
      ctx.textBaseline = "middle";
      titik.forEach((t, i) => {
        const posisi = posisiLabelHarga(harga, i);
        ctx.font = "600 13px Sora, sans-serif";
        ctx.fillStyle = warnaTeks;
        ctx.textAlign = posisi.rata;
        ctx.fillText(formatDolar(harga[i]), t.x + posisi.x, t.y + posisi.y);

        if (i === tertinggi) {
          gambarTanda(ctx, t, posisi, "Tertinggi", "#a8420f", "#fde9df");
        }
        if (i === terendah) {
          gambarTanda(ctx, t, posisi, "Terendah", "#0a6257", "#d9f1ec");
        }
      });
      ctx.restore();
    },
  };

  const keterangan = harga.map((nilai, i) => `${daftarTahun[i]} ${formatDolar(nilai)}`).join(", ");
  buatGrafik("line", `Harga ${mineral.nama} per ton: ${keterangan}`, {
    type: "line",
    data: {
      labels: daftarTahun,
      datasets: [
        {
          data: harga,
          borderColor: warnaBiru,
          backgroundColor: "rgba(31, 95, 224, 0.14)",
          fill: true,
          borderWidth: 3,
          pointRadius: 6,
          pointHoverRadius: 8,
          pointBackgroundColor: warnaBiru,
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
        },
      ],
    },
    options: {
      interaction: { mode: "index", intersect: false },
      layout: { padding: { top: 26, right: 14 } },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: warnaTeks, font: { size: 14 } },
        },
        y: {
          beginAtZero: true,
          grace: "12%",
          border: { display: false },
          grid: { color: warnaGrid },
          ticks: { maxTicksLimit: 5, callback: (nilai) => formatDolar(nilai) },
        },
      },
      plugins: {
        tooltip: {
          callbacks: { label: (item) => ` ${formatDolar(item.parsed.y)} per ton` },
        },
      },
      onHover: ubahKursor,
      onClick: (event, elemen) => {
        if (elemen.length > 0) {
          const { index, element } = elemen[0];
          setTimeout(() => detailHarga(mineral, index, element.x, element.y));
        }
      },
    },
    plugins: [labelHarga],
  });
}

function kalimatProdusen(negara) {
  const angka = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];
  const selisih = Math.floor(negara[0].produksi / negara[1].produksi);
  if (selisih >= 2) {
    const kali = angka[selisih] || selisih;
    return `${negara[0].nama} jauh di depan. Hasilnya lebih dari ${kali} kali ${negara[1].nama} di posisi kedua.`;
  }
  return `${negara[0].nama} memimpin, disusul ${negara[1].nama} dan ${negara[2].nama}.`;
}

function warnaBatangNegara(nama, urutan) {
  if (negaraDisorot === null) {
    return urutan === 0 ? warnaBiru : warnaBatang;
  }
  return nama === negaraDisorot ? warnaBiru : warnaBatang + "80";
}

function tampilkanProdusen(mineral) {
  const semuaNegara = urutkanNegara(mineral);
  const negara = semuaNegara.slice(0, 6);
  const kecil = layarKecil.matches;
  const satuan = kecil ? "" : " ribu ton";

  isiTeks("judul-bar", `Negara Penghasil ${namaJudul(mineral)} Terbesar`);
  isiTeks("sub-bar", kalimatProdusen(semuaNegara) + (kecil ? " Angka dalam ribu ton." : ""));

  const labelProduksi = {
    id: "labelProduksi",
    afterDatasetsDraw(chart) {
      const ctx = chart.ctx;
      ctx.save();
      ctx.font = "600 13px Sora, sans-serif";
      ctx.fillStyle = warnaTeks;
      ctx.textBaseline = "middle";
      chart.getDatasetMeta(0).data.forEach((batang, i) => {
        ctx.fillText(formatRibuan(negara[i].produksi) + satuan, batang.x + 8, batang.y + 1);
      });
      ctx.restore();
    },
  };

  const keterangan = negara.map((item) => `${item.nama} ${formatTon(item.produksi)}`).join(", ");
  buatGrafik("bar", `Produksi ${mineral.nama} 2024: ${keterangan}`, {
    type: "bar",
    data: {
      labels: negara.map((item) => item.nama),
      datasets: [
        {
          data: negara.map((item) => item.produksi),
          backgroundColor: negara.map((item, i) => warnaBatangNegara(item.nama, i)),
          hoverBackgroundColor: warnaBiru,
          maxBarThickness: 22,
          borderRadius: 6,
        },
      ],
    },
    options: {
      indexAxis: "y",
      layout: { padding: { right: kecil ? 52 : 112 } },
      scales: {
        x: { display: false, beginAtZero: true },
        y: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: warnaTeks, autoSkip: false, font: { size: kecil ? 12 : 14 } },
        },
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (item) => ` ${formatPersen(negara[item.dataIndex].porsi)} produksi dunia`,
            footer: () => "Klik untuk melihat detail",
          },
        },
      },
      onHover: ubahKursor,
      onClick: (event, elemen) => {
        if (elemen.length > 0) {
          const { index, element } = elemen[0];
          const x = element.x + (kecil ? 40 : 100);
          const y = element.y;
          setTimeout(() => detailNegara(mineral, negara[index].nama, "bar", x, y));
        }
      },
    },
    plugins: [labelProduksi],
  });
}

// Mengembalikan urutan potongan pie yang disorot, atau -1 jika tidak ada
function cariPotonganSorot(mineral, potongan) {
  if (negaraDisorot === null) {
    return -1;
  }
  const urutan = potongan.findIndex((item) => item.nama === negaraDisorot);
  if (urutan === -1 && mineral.produksi[negaraDisorot]) {
    return 4;
  }
  return urutan;
}

function tampilkanPorsi(mineral) {
  const potongan = urutkanNegara(mineral).slice(0, 4);
  const porsiEmpat = potongan.reduce((total, item) => total + item.porsi, 0);
  potongan.push({ nama: "Negara lain", porsi: 100 - porsiEmpat });

  const terbesar = potongan[0];
  let kalimat = `Dari setiap 10 ton ${mineral.nama.toLowerCase()} dunia, sekitar ${Math.round(terbesar.porsi / 10)} ton berasal dari ${terbesar.nama}.`;
  if (mineral.dirahasiakan.length > 0) {
    kalimat += ` Tidak termasuk ${mineral.dirahasiakan.join(", ")} karena datanya dirahasiakan.`;
  }
  isiTeks("judul-pie", `Porsi Tiap Negara dalam Produksi ${namaJudul(mineral)}`);
  isiTeks("sub-pie", kalimat);

  const sorot = cariPotonganSorot(mineral, potongan);
  const warna = warnaPie.map((kode, i) => (sorot === -1 || sorot === i ? kode : kode + "4d"));

  const keterangan = potongan.map((item) => `${item.nama} ${formatPersen(item.porsi)}`).join(", ");
  buatGrafik("pie", `Porsi produksi ${mineral.nama} 2024: ${keterangan}`, {
    type: "pie",
    data: {
      labels: potongan.map((item) => item.nama),
      datasets: [
        {
          data: potongan.map((item) => item.porsi),
          backgroundColor: warna,
          borderColor: "#fff",
          borderWidth: 2,
          offset: potongan.map((item, i) => (i === sorot ? 12 : 0)),
          hoverOffset: 6,
        },
      ],
    },
    options: {
      layout: { padding: 8 },
      plugins: {
        tooltip: { callbacks: { label: (item) => " " + formatPersen(item.parsed) } },
      },
      onHover: ubahKursor,
      onClick: (event, elemen) => {
        if (elemen.length === 0) {
          return;
        }
        const nama = potongan[elemen[0].index].nama;
        setTimeout(() => {
          if (nama === "Negara lain") {
            detailNegaraLain(mineral, event.x, event.y);
          } else {
            detailNegara(mineral, nama, "pie", event.x, event.y);
          }
        });
      },
    },
  });

  document.getElementById("legenda-pie").innerHTML = potongan
    .map(
      (item, i) =>
        `<li><i style="background: ${warnaPie[i]}"></i>${item.nama}<b>${formatPersen(item.porsi)}</b></li>`,
    )
    .join("");
}

function buatDataRadar(negara, i) {
  const adaSorotan = negaraRadar.includes(negaraDisorot);
  const redup = adaSorotan && negara !== negaraDisorot;
  const warna = redup ? warnaRadar[i] + "4d" : warnaRadar[i];

  return {
    label: negara,
    data: mineralRadar.map((mineral) => hitungPorsi(mineral, negara)),
    borderColor: warna,
    backgroundColor: warnaRadar[i] + (redup ? "0d" : "2e"),
    borderWidth: negara === negaraDisorot ? 4 : 2.5,
    borderDash: [[], [10, 5], [2, 4]][i],
    pointStyle: ["circle", "rect", "triangle"][i],
    pointRadius: 5,
    pointHoverRadius: 7,
    pointBackgroundColor: warna,
    pointBorderColor: warna,
  };
}

function cariLabelRadar(chart, event) {
  const jarak = 8;
  return chart.scales.r._pointLabelItems.findIndex((label) => {
    const dalamX = event.x >= label.left - jarak && event.x <= label.right + jarak;
    const dalamY = event.y >= label.top - jarak && event.y <= label.bottom + jarak;
    return dalamX && dalamY;
  });
}

function tampilkanRadar() {
  const keterangan = negaraRadar
    .map((negara) => {
      const porsi = mineralRadar.map((mineral) => `${mineral.nama} ${teksPorsi(mineral, negara)}`);
      return `${negara}: ${porsi.join(", ")}`;
    })
    .join("; ");

  buatGrafik("radar", `Porsi produksi dunia 2024. ${keterangan}`, {
    type: "radar",
    data: {
      labels: mineralRadar.map((mineral) => mineral.nama),
      datasets: negaraRadar.map(buatDataRadar),
    },
    options: {
      interaction: { mode: "index", intersect: false },
      scales: {
        r: {
          min: 0,
          max: 80,
          ticks: {
            stepSize: 20,
            backdropColor: "transparent",
            callback: (nilai) => nilai + "%",
            font: { size: 11 },
          },
          grid: { color: warnaGrid },
          angleLines: { color: warnaGrid },
          pointLabels: { color: warnaTeks, font: { size: 14 } },
        },
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (item) => {
              const negara = item.dataset.label;
              return ` ${negara}: ${teksPorsi(mineralRadar[item.dataIndex], negara)}`;
            },
          },
        },
      },
      onClick: (event, elemen, chart) => {
        let index = cariLabelRadar(chart, event);
        if (index === -1 && elemen.length > 0) {
          index = elemen[0].index;
        }
        if (index !== -1) {
          setTimeout(() => detailMineral(mineralRadar[index], event.x, event.y));
        }
      },
    },
  });
}

function tampilkanPilihanNegara() {
  const semuaNegara = [];
  dataMineral.forEach((mineral) => {
    Object.keys(mineral.produksi).forEach((negara) => {
      if (negara !== "Lainnya" && !semuaNegara.includes(negara)) {
        semuaNegara.push(negara);
      }
    });
  });
  semuaNegara.sort();

  menuNegara.innerHTML = negaraRadar
    .map((terpilih, i) => {
      const opsi = semuaNegara.map((negara) => {
        const dipakai = negaraRadar.includes(negara) && negara !== terpilih;
        const atribut = (negara === terpilih ? " selected" : "") + (dipakai ? " disabled" : "");
        return `<option${atribut}>${negara}</option>`;
      });
      return `
        <label>
          <i style="border-color: ${warnaRadar[i]}; border-top-style: ${jenisGaris[i]}"></i>
          <select data-urutan="${i}" aria-label="Negara ${i + 1} di radar">${opsi.join("")}</select>
        </label>`;
    })
    .join("");
}

function bandingkanDiRadar(negara) {
  negaraRadar[2] = negara;
  tampilkanPilihanNegara();
  perbaruiGrafikNegara();
  document
    .getElementById("c-radar")
    .scrollIntoView({ behavior: animasiMati ? "auto" : "smooth", block: "nearest" });
}

function perbaruiGrafikNegara() {
  tampilkanProdusen(mineralAktif);
  tampilkanPorsi(mineralAktif);
  tampilkanRadar();
}

// Kartu dipindahkan ke sisi lain jika tidak cukup ditampilkan di layar
function bukaDetail(namaGrafik, x, y, isi, sisiUtama) {
  kotakDetail.innerHTML = `<button type="button" class="tutup" aria-label="Tutup detail">×</button>${isi}`;
  kotakDetail.hidden = false;

  const canvas = document.getElementById("c-" + namaGrafik).getBoundingClientRect();
  const lebarLayar = document.documentElement.clientWidth;
  const lebar = kotakDetail.offsetWidth;
  const tinggi = kotakDetail.offsetHeight;
  const titikX = canvas.left + x;
  const titikY = canvas.top + y + window.scrollY;

  const muatKanan = titikX + 20 + lebar < lebarLayar - 8;
  const muatKiri = titikX - 20 - lebar > 8;

  let sisi = sisiUtama;
  if (sisi === "kanan" && !muatKanan) {
    sisi = muatKiri ? "kiri" : "bawah";
  } else if (sisi === "kiri" && !muatKiri) {
    sisi = muatKanan ? "kanan" : "bawah";
  }

  let kiri;
  let atas;
  let panah;
  if (sisi === "bawah") {
    kiri = Math.max(16, Math.min(titikX - lebar / 2, lebarLayar - lebar - 16));
    atas = titikY + 18;
    panah = titikX - kiri - 7;
  } else {
    const batasBawah = document.body.scrollHeight - tinggi - 12;
    kiri = sisi === "kanan" ? titikX + 20 : titikX - 20 - lebar;
    atas = Math.max(12, Math.min(titikY - 40, batasBawah));
    panah = Math.max(14, Math.min(titikY - atas - 7, tinggi - 28));
  }

  kotakDetail.dataset.sisi = sisi;
  kotakDetail.style.left = kiri + "px";
  kotakDetail.style.top = atas + "px";
  kotakDetail.style.setProperty("--panah", panah + "px");
  kotakDetail.focus({ preventScroll: true });
}

function tutupDetail() {
  if (kotakDetail.hidden) {
    return;
  }
  kotakDetail.hidden = true;
  if (negaraDisorot !== null) {
    negaraDisorot = null;
    perbaruiGrafikNegara();
  }
}

function detailHarga(mineral, i, x, y) {
  const harga = mineral.harga;
  let isi = `
    <h3 id="detail-judul">${mineral.nama}, ${daftarTahun[i]}</h3>
    <p class="besar">${formatDolar(harga[i])} per ton</p>`;

  if (i === 0) {
    isi += "<p>Tahun awal perbandingan.</p>";
  } else {
    const selisih = harga[i] - harga[i - 1];
    const persen = formatAngka(Math.abs(selisih / harga[i - 1]) * 100, 1);
    const arah = selisih < 0 ? "Turun" : "Naik";
    const tanda = selisih < 0 ? "-" : "+";
    isi += `<p>${arah} ${persen}% dari ${daftarTahun[i - 1]} (${tanda}${formatDolar(Math.abs(selisih))}).</p>`;
  }

  if (harga[i] === Math.max(...harga)) {
    isi += '<p class="ket">Harga tertinggi selama 2021–2024.</p>';
  }
  if (harga[i] === Math.min(...harga)) {
    isi += '<p class="ket">Harga terendah selama 2021–2024.</p>';
  }
  bukaDetail("line", x, y, isi, "bawah");
}

function daftarMineralLain(negara) {
  const lain = dataMineral.filter((m) => m !== mineralAktif && m.produksi[negara]);
  if (lain.length === 0) {
    return "";
  }
  const urutan = lain.map((m) => ({ nama: m.nama, peringkat: cariPeringkat(m, negara) }));
  urutan.sort((a, b) => a.peringkat - b.peringkat);
  const baris = urutan.map((item) => `<li>${item.nama}<b>peringkat ${item.peringkat}</b></li>`);
  return `<p class="ket">Juga menghasilkan:</p><ul>${baris.join("")}</ul>`;
}

function detailNegara(mineral, negara, namaGrafik, x, y) {
  negaraDisorot = negara;
  perbaruiGrafikNegara();

  const jumlahNegara = urutkanNegara(mineral).length;
  const porsi = hitungPorsi(mineral, negara);
  let isi = `
    <h3 id="detail-judul">${negara}</h3>
    <p class="besar">${formatTon(mineral.produksi[negara])}</p>
    <p>${formatPersen(porsi)} produksi ${mineral.nama.toLowerCase()} dunia,
    peringkat ${cariPeringkat(mineral, negara)} dari ${jumlahNegara} negara yang dirinci.</p>`;

  if (namaGrafik === "pie") {
    if (porsi > 50) {
      const kali = formatAngka(porsi / (100 - porsi), 1);
      isi += `<p class="ket">Sekitar ${kali} kali gabungan semua negara lain.</p>`;
    } else {
      isi += `<p class="ket">Sekitar 1 dari setiap ${Math.round(100 / porsi)} ton di dunia.</p>`;
    }
    bukaDetail("pie", x, y, isi, "kiri");
    return;
  }

  isi += daftarMineralLain(negara);
  if (mineral.estimasi.includes(negara)) {
    isi += '<p class="ket">Angka ini estimasi USGS.</p>';
  }
  if (!negaraRadar.includes(negara)) {
    isi += `<button type="button" class="aksi" data-negara="${negara}">Bandingkan di radar</button>`;
  }
  bukaDetail("bar", x, y, isi, "kanan");
}

function detailNegaraLain(mineral, x, y) {
  negaraDisorot = "Negara lain";
  perbaruiGrafikNegara();

  const negara = urutkanNegara(mineral).slice(4);
  const porsiLainnya = hitungPorsi(mineral, "Lainnya");
  const total = negara.reduce((jumlah, item) => jumlah + item.porsi, porsiLainnya);

  const baris = negara.map((item) => `<li>${item.nama}<b>${formatPersen(item.porsi)}</b></li>`);
  if (porsiLainnya > 0) {
    baris.push(`<li>Tidak dirinci USGS<b>${formatPersen(porsiLainnya)}</b></li>`);
  }
  const isi = `
    <h3 id="detail-judul">Isi "Negara lain"</h3>
    <p class="besar">${formatPersen(total)}</p>
    <ul>${baris.join("")}</ul>`;
  bukaDetail("pie", x, y, isi, "kiri");
}

function detailMineral(mineral, x, y) {
  const terbesar = urutkanNegara(mineral)[0];
  const baris = negaraRadar.map(
    (negara, i) =>
      `<li><i style="background: ${warnaRadar[i]}"></i>${negara}<b>${teksPorsi(mineral, negara)}</b></li>`,
  );
  let isi = `
    <h3 id="detail-judul">${mineral.nama}</h3>
    <ul>${baris.join("")}</ul>
    <p class="ket">Penghasil terbesar dunia: ${terbesar.nama} (${formatPersen(terbesar.porsi)}).</p>`;

  if (mineral !== mineralAktif) {
    isi += `<button type="button" class="aksi" data-mineral="${mineral.id}">Lihat data ${mineral.nama.toLowerCase()}</button>`;
  }
  bukaDetail("radar", x, y, isi, "kiri");
}

function pilihMineral(id) {
  tutupDetail();
  mineralAktif = dataMineral.find((mineral) => mineral.id === id);
  menuMineral.querySelectorAll("button").forEach((tombol) => {
    tombol.setAttribute("aria-pressed", tombol.dataset.id === id);
  });
  tampilkanRingkasan(mineralAktif);
  tampilkanHarga(mineralAktif);
  tampilkanProdusen(mineralAktif);
  tampilkanPorsi(mineralAktif);
}

menuMineral.innerHTML = dataMineral
  .map((m) => `<button type="button" data-id="${m.id}"><b>${m.simbol}</b><span>${m.nama}</span></button>`)
  .join("");

menuMineral.addEventListener("click", (event) => {
  const tombol = event.target.closest("button");
  if (tombol) {
    pilihMineral(tombol.dataset.id);
  }
});

menuNegara.addEventListener("change", (event) => {
  const urutan = event.target.dataset.urutan;
  negaraRadar[urutan] = event.target.value;
  tampilkanPilihanNegara();
  tampilkanRadar();
  menuNegara.querySelectorAll("select")[urutan].focus();
});

kotakDetail.addEventListener("click", (event) => {
  const tombol = event.target.closest("button");
  if (!tombol) {
    return;
  }
  tutupDetail();
  if (tombol.dataset.negara) {
    bandingkanDiRadar(tombol.dataset.negara);
  }
  if (tombol.dataset.mineral) {
    pilihMineral(tombol.dataset.mineral);
  }
});

document.addEventListener("click", (event) => {
  const diGrafik = event.target.tagName === "CANVAS";
  if (!diGrafik && !kotakDetail.contains(event.target)) {
    tutupDetail();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    tutupDetail();
  }
});

layarKecil.addEventListener("change", () => pilihMineral(mineralAktif.id));

let lebarSebelumnya = window.innerWidth;
window.addEventListener("resize", () => {
  if (window.innerWidth !== lebarSebelumnya) {
    lebarSebelumnya = window.innerWidth;
    tutupDetail();
  }
});

Chart.defaults.font.family = "Sora, sans-serif";
Chart.defaults.font.size = 13;
Chart.defaults.color = "#4a5d78";
Chart.defaults.locale = "id-ID";
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.animation.duration = animasiMati ? 0 : 450;
Chart.defaults.plugins.legend.display = false;

// Grafik dibuat setelah font selesai dimuat
Promise.all([document.fonts.load("400 14px Sora"), document.fonts.load("600 13px Sora")]).then(() => {
  tampilkanPilihanNegara();
  tampilkanRadar();
  pilihMineral(mineralAktif.id);
});

// Membuat data/minerals.js dari CSV dataset
const fs = require("fs");
const path = require("path");

const folderData = path.join(__dirname, "..", "data");
const PON_PER_TON = 2204.6226;

const namaNegara = {
  Brazil: "Brasil",
  Burma: "Myanmar",
  Canada: "Kanada",
  Chile: "Cile",
  "Congo (Kinshasa)": "RD Kongo",
  Cuba: "Kuba",
  "New Caledonia": "Kaledonia Baru",
  "Papua New Guinea": "Papua Nugini",
  Philippines: "Filipina",
  Poland: "Polandia",
  Russia: "Rusia",
  Mexico: "Meksiko",
  Turkey: "Turki",
  "United States": "Amerika Serikat",
  "Other countries": "Lainnya",
};

const daftarMineral = [
  {
    id: "nikel",
    nama: "Nikel",
    simbol: "Ni",
    namaCsv: "Nickel",
    seriHarga: "Dollars per metric ton",
    pengaliHarga: 1,
    pengaliProduksi: 1,
    jenisHarga: "logam nikel di London Metal Exchange",
    kegunaan: "Bahan baja tahan karat dan baterai kendaraan listrik.",
  },
  {
    id: "litium",
    nama: "Litium",
    simbol: "Li",
    namaCsv: "Lithium",
    seriHarga: "battery-grade lithium carbonate",
    pengaliHarga: 1,
    pengaliProduksi: 1,
    jenisHarga: "litium karbonat kelas baterai",
    kegunaan: "Bahan utama baterai ponsel, laptop, dan kendaraan listrik.",
  },
  {
    id: "kobalt",
    nama: "Kobalt",
    simbol: "Co",
    namaCsv: "Cobalt",
    seriHarga: "London Metal Exchange",
    pengaliHarga: PON_PER_TON,
    pengaliProduksi: 1,
    jenisHarga: "logam kobalt di London Metal Exchange",
    kegunaan: "Bahan baterai isi ulang dan logam tahan panas untuk mesin pesawat.",
  },
  {
    id: "tembaga",
    nama: "Tembaga",
    simbol: "Cu",
    namaCsv: "Copper",
    seriHarga: "London Metal Exchange",
    pengaliHarga: PON_PER_TON / 100,
    pengaliProduksi: 1000,
    jenisHarga: "logam tembaga di London Metal Exchange",
    kegunaan: "Bahan kabel listrik, motor, dan peralatan elektronik.",
  },
  {
    id: "tanah-jarang",
    nama: "Tanah jarang",
    simbol: "REE",
    namaCsv: "Rare Earths",
    seriHarga: "NdPr",
    pengaliHarga: 1000,
    pengaliProduksi: 1,
    jenisHarga: "oksida neodimium-praseodimium",
    kegunaan: "Bahan magnet kuat untuk kendaraan listrik dan turbin angin.",
  },
];

// Koma di dalam tanda kutip tidak memisahkan kolom
function pisahkanKolom(baris) {
  const kolom = [];
  let isi = "";
  let dalamKutip = false;
  for (const huruf of baris) {
    if (huruf === '"') {
      dalamKutip = !dalamKutip;
    } else if (huruf === "," && !dalamKutip) {
      kolom.push(isi.trim());
      isi = "";
    } else {
      isi += huruf;
    }
  }
  kolom.push(isi.trim());
  return kolom;
}

function bacaCsv(namaFile) {
  const buffer = fs.readFileSync(path.join(folderData, namaFile));
  const teks = new TextDecoder("windows-1252").decode(buffer);
  const baris = teks.split(/\r?\n/).filter((b) => b !== "");
  return baris.slice(1).map((b) => {
    const kolom = pisahkanKolom(b);
    return {
      bagian: kolom[1],
      mineral: kolom[2],
      negara: kolom[3],
      statistik: kolom[4],
      rincian: kolom[5],
      tahun: kolom[7],
      nilai: kolom[8],
      catatan: kolom[9],
    };
  });
}

function ubahKeAngka(nilai) {
  return Number(nilai.replace(/,/g, ""));
}

function ambilProduksi(data, mineral) {
  const produksi = {};
  const dirahasiakan = [];
  const estimasi = [];

  data.forEach((baris) => {
    if (baris.rincian !== "Mine production") {
      return;
    }
    const negara = namaNegara[baris.negara] || baris.negara;
    const nilai = ubahKeAngka(baris.nilai);
    if (baris.nilai === "W") {
      dirahasiakan.push(negara);
    }
    if (nilai > 0) {
      produksi[negara] = nilai * mineral.pengaliProduksi;
      if (baris.catatan.includes("Estimated")) {
        estimasi.push(negara);
      }
    }
  });

  return { produksi, dirahasiakan, estimasi };
}

function ambilHarga(data, mineral) {
  const baris = data.filter(
    (b) => b.statistik === "Price" && b.rincian.includes(mineral.seriHarga) && b.tahun !== "2025",
  );
  baris.sort((a, b) => a.tahun - b.tahun);
  return baris.map((b) => {
    const harga = ubahKeAngka(b.nilai) * mineral.pengaliHarga;
    return mineral.pengaliHarga === 1 ? harga : Math.round(harga / 10) * 10;
  });
}

const semuaData = bacaCsv("MCS2026_Commodities_Data.csv");

const hasil = daftarMineral.map((mineral) => {
  const data = semuaData.filter((b) => b.mineral === mineral.namaCsv);
  const dataDunia = data.filter((b) => b.bagian.startsWith("World") && b.tahun === "2024");
  const total = dataDunia.find((b) => b.negara === "World total" && b.rincian === "Mine production: rounded");

  return {
    id: mineral.id,
    nama: mineral.nama,
    simbol: mineral.simbol,
    kegunaan: mineral.kegunaan,
    jenisHarga: mineral.jenisHarga,
    produksiDunia: ubahKeAngka(total.nilai) * mineral.pengaliProduksi,
    ...ambilProduksi(dataDunia, mineral),
    harga: ambilHarga(data, mineral),
  };
});

const isiFile = "window.DATA_MINERAL = " + JSON.stringify(hasil, null, 2) + ";\n";
fs.writeFileSync(path.join(folderData, "minerals.js"), isiFile);
console.log("minerals.js selesai dibuat");

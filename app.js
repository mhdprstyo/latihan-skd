let nomor = 0;
const BATAS_DETIK = 60; // ubah jadi 5 kalau mau mencoba cepat
const POIN_BENAR = 5;   // seperti SKD asli: benar 5, salah atau kosong 0

const params = new URLSearchParams(window.location.search);
const kelompok = params.get("kelompok");
let daftarSoal = soal.filter(function (s) {
  return s.kelompok === kelompok;
});

// semua data sesi latihan, direset tiap mulai atau ulang
let jawabanUser = [];
let waktuMulai = [];
let pakaiPetunjuk = [];
let waktuSesi = Date.now();
let selesai = false;
let timer;

const elDaftar = document.getElementById("daftar-nomor");
const elKategori = document.getElementById("kategori");
const elPertanyaan = document.getElementById("pertanyaan");
const elPilihan = document.getElementById("pilihan");
const elHasil = document.getElementById("hasil");
const elLanjut = document.getElementById("lanjut");

const elBantuan = document.createElement("div");
elBantuan.id = "bantuan";
elPilihan.after(elBantuan);

const elRingkasan = document.createElement("div");
elRingkasan.id = "ringkasan";
elLanjut.after(elRingkasan);

function tampilkanDaftarNomor() {
  elDaftar.innerHTML = "";
  daftarSoal.forEach(function (s, i) {
    const tombol = document.createElement("button");
    tombol.textContent = i + 1;
    if (jawabanUser[i] !== undefined) {
      tombol.classList.add(jawabanUser[i] === s.jawaban ? "benar" : "salah");
    }
    if (i === nomor && !selesai) tombol.classList.add("aktif");
    tombol.onclick = function () {
      selesai = false;
      elRingkasan.innerHTML = "";
      nomor = i;
      tampilkanSoal();
    };
    elDaftar.appendChild(tombol);
  });
}

function hentikanTimer() {
  clearInterval(timer);
  elBantuan.innerHTML = "";
}

function mulaiTimer() {
  hentikanTimer();
  if (jawabanUser[nomor] !== undefined) return;
  if (!waktuMulai[nomor]) waktuMulai[nomor] = Date.now();

  function hitung() {
    const sisa = BATAS_DETIK - Math.floor((Date.now() - waktuMulai[nomor]) / 1000);
    if (sisa > 0) {
      elBantuan.textContent = "⏳ Petunjuk tersedia dalam " + sisa + " detik";
      return;
    }
    clearInterval(timer);
    tampilkanTombolPetunjuk();
  }
  timer = setInterval(hitung, 1000);
  hitung();
}

function tampilkanTombolPetunjuk() {
  const tombol = document.createElement("button");
  tombol.className = "tombol-petunjuk";
  tombol.textContent = "💡 Lihat petunjuk";
  tombol.onclick = function () {
    pakaiPetunjuk[nomor] = true; // dicatat untuk ringkasan akhir
    elBantuan.textContent = "💡 " + ambilPetunjuk(daftarSoal[nomor]);
  };
  elBantuan.innerHTML = "";
  elBantuan.appendChild(tombol);
}

function tampilkanSoal() {
  const s = daftarSoal[nomor];
  elKategori.textContent = s.kategori;
  elPertanyaan.textContent = (nomor + 1) + ". " + s.pertanyaan;
  elHasil.textContent = "";
  elLanjut.style.display = "block";
  elLanjut.textContent = nomor === daftarSoal.length - 1 ? "Selesai dan lihat hasil" : "Soal Berikutnya";
  elPilihan.innerHTML = "";

  s.pilihan.forEach(function (teks, i) {
    const tombol = document.createElement("button");
    tombol.textContent = "ABCDE"[i] + ". " + teks;
    tombol.onclick = function () {
      jawab(i);
    };
    elPilihan.appendChild(tombol);
  });

  if (jawabanUser[nomor] !== undefined) tampilkanHasil();
  tampilkanDaftarNomor();
  mulaiTimer();
}

function jawab(i) {
  jawabanUser[nomor] = i;
  hentikanTimer();
  tampilkanHasil();
  tampilkanDaftarNomor();
}

function tampilkanHasil() {
  const s = daftarSoal[nomor];
  const i = jawabanUser[nomor];
  const tombol = elPilihan.children;
  for (const t of tombol) t.disabled = true;
  tombol[s.jawaban].classList.add("benar");
  if (i !== s.jawaban) tombol[i].classList.add("salah");
  elHasil.textContent = (i === s.jawaban ? "Benar! " : "Belum tepat. ") + s.pembahasan;
}

function formatWaktu(detik) {
  const m = Math.floor(detik / 60);
  return m + " mnt " + (detik % 60) + " dtk";
}

function tampilkanRingkasan() {
  selesai = true;
  hentikanTimer();
  let benar = 0, salah = 0, denganBantuan = 0;
  const perluUlang = [];
  daftarSoal.forEach(function (s, i) {
    if (jawabanUser[i] === undefined) { perluUlang.push(s); return; }
    if (jawabanUser[i] === s.jawaban) {
      benar++;
      if (pakaiPetunjuk[i]) denganBantuan++;
    } else {
      salah++;
      perluUlang.push(s);
    }
  });
  const total = daftarSoal.length;
  const kosong = total - benar - salah;
  const detik = Math.round((Date.now() - waktuSesi) / 1000);

  elKategori.textContent = "";
  elPertanyaan.textContent = "Selesai!";
  elPilihan.innerHTML = "";
  elHasil.textContent = "";
  elLanjut.style.display = "none";

  elRingkasan.innerHTML =
    '<div class="skor-besar">' + benar * POIN_BENAR + '<small> / ' + total * POIN_BENAR + '</small></div>' +
    '<p class="skor-info">' + Math.round((benar / total) * 100) + '% benar</p>' +
    '<div class="statistik">' +
      '<div><b>' + benar + '</b>Benar</div>' +
      '<div><b>' + salah + '</b>Salah</div>' +
      '<div><b>' + kosong + '</b>Kosong</div>' +
      '<div><b>' + denganBantuan + '</b>Benar dengan bantuan</div>' +
      '<div><b>' + formatWaktu(detik) + '</b>Total waktu</div>' +
      '<div><b>' + formatWaktu(Math.round(detik / total)) + '</b>Rata-rata per soal</div>' +
    '</div>';

  if (perluUlang.length > 0) {
    const tombol = document.createElement("button");
    tombol.className = "tombol-ulang";
    tombol.textContent = "Ulangi yang salah dan kosong (" + perluUlang.length + " soal)";
    tombol.onclick = function () { mulaiUlang(perluUlang); };
    elRingkasan.appendChild(tombol);
  }
  tampilkanDaftarNomor();
}

function mulaiUlang(daftarBaru) {
  daftarSoal = daftarBaru;
  jawabanUser = []; waktuMulai = []; pakaiPetunjuk = [];
  waktuSesi = Date.now();
  nomor = 0; selesai = false;
  elRingkasan.innerHTML = "";
  tampilkanSoal();
}

elLanjut.onclick = function () {
  if (nomor < daftarSoal.length - 1) {
    nomor = nomor + 1;
    tampilkanSoal();
  } else {
    tampilkanRingkasan();
  }
};

if (daftarSoal.length === 0) {
  elPertanyaan.textContent = "Soal untuk kategori ini belum tersedia.";
  elLanjut.style.display = "none";
} else {
  tampilkanSoal();
}
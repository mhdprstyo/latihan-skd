let nomor = 0;
const BATAS_DETIK = 60; // ubah jadi 5 kalau mau mencoba cepat

const params = new URLSearchParams(window.location.search);
const kelompok = params.get("kelompok");
const daftarSoal = soal.filter(function (s) {
  return s.kelompok === kelompok;
});
const jawabanUser = [];
const waktuMulai = []; // kapan tiap soal pertama kali dibuka
let timer;

const elDaftar = document.getElementById("daftar-nomor");
const elKategori = document.getElementById("kategori");
const elPertanyaan = document.getElementById("pertanyaan");
const elPilihan = document.getElementById("pilihan");
const elHasil = document.getElementById("hasil");
const elLanjut = document.getElementById("lanjut");

// tempat timer dan petunjuk, dibuat di bawah pilihan jawaban
const elBantuan = document.createElement("div");
elBantuan.id = "bantuan";
elPilihan.after(elBantuan);

function tampilkanDaftarNomor() {
  elDaftar.innerHTML = "";
  daftarSoal.forEach(function (s, i) {
    const tombol = document.createElement("button");
    tombol.textContent = i + 1;
    if (jawabanUser[i] !== undefined) {
      tombol.classList.add(jawabanUser[i] === s.jawaban ? "benar" : "salah");
    }
    if (i === nomor) tombol.classList.add("aktif");
    tombol.onclick = function () {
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
  if (jawabanUser[nomor] !== undefined) return; // sudah dijawab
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

elLanjut.onclick = function () {
  nomor = nomor + 1;
  if (nomor < daftarSoal.length) {
    tampilkanSoal();
  } else {
    hentikanTimer();
    elKategori.textContent = "";
    elPertanyaan.textContent = "Selesai!";
    elPilihan.innerHTML = "";
    elHasil.textContent = "";
    elLanjut.style.display = "none";
    tampilkanDaftarNomor();
  }
};

if (daftarSoal.length === 0) {
  elPertanyaan.textContent = "Soal untuk kategori ini belum tersedia.";
  elLanjut.style.display = "none";
} else {
  tampilkanSoal();
}
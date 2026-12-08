let nomor = 0;

const params = new URLSearchParams(window.location.search);
const kelompok = params.get("kelompok");
const daftarSoal = soal.filter(function (s) {
  return s.kelompok === kelompok;
});
const jawabanUser = []; // menyimpan jawaban tiap nomor

const elDaftar = document.getElementById("daftar-nomor");
const elKategori = document.getElementById("kategori");
const elPertanyaan = document.getElementById("pertanyaan");
const elPilihan = document.getElementById("pilihan");
const elHasil = document.getElementById("hasil");
const elLanjut = document.getElementById("lanjut");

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
}

function jawab(i) {
  jawabanUser[nomor] = i;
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
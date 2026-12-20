# Magang Web

Aplikasi jurnal harian magang: peserta menulis jurnal, mentor me-review dengan catatan. Dibuat dengan React, TypeScript, dan Vite.

## Cara Menjalankan

```bash
git clone <url-repo>
cd magang-web
npm install
npm run dev
```

Perintah lain: `npm run lint` dan `npm run build`.

## Fitur

- Tambah jurnal lewat form dengan validasi di sisi klien (kolom opsional yang kosong disimpan sebagai `null`)
- Hapus jurnal dengan konfirmasi dua langkah
- Saklar peran Peserta dan Mentor. Mentor dapat me-review: status "sudah" wajib disertai catatan minimal 5 karakter, status "belum" boleh tanpa catatan
- Filter status dan pencarian kegiatan (ditunda 300 ms), pintasan `/` untuk memfokuskan pencarian
- Ringkasan total, sudah, dan belum direview dihitung dari data
- Data bertahan setelah muat ulang lewat localStorage dengan pemeriksaan bentuk data
- Judul tab menampilkan jumlah jurnal belum direview
- Dua keadaan kosong yang berbeda: belum ada jurnal, dan hasil filter kosong

## Rencana Pengembangan

- Menyambungkan aplikasi ke API untuk mengambil dan menyimpan jurnal, menggantikan data tiruan dan localStorage

## Struktur Folder

```
src/
├── components/
│   ├── ui/        Button, Alert, Kartu, Badge
│   ├── jurnal/    FormJurnal, DaftarJurnal, JurnalCard, PanelReview, RingkasanJurnal,
│   │              StatusBadge, PencarianJurnal, FilterJurnal
│   └── layout/    Header, SaklarPeran
├── hooks/         useLocalStorage, usePenundaan
├── data/          jurnal (data tiruan)
├── types/         peserta, jurnal
├── utils/         cx, format, validasiJurnal, guard, daftar
├── App.tsx
└── main.tsx
```

## Keputusan Desain

- **State jurnal diangkat ke `App`.** Ringkasan, daftar, dan judul tab membaca satu sumber data, sehingga tidak mungkin tidak sinkron.
- **Hasil filter, urutan, dan angka ringkasan adalah data turunan.** Dihitung saat render dan tidak disimpan sebagai state, jadi tidak ada salinan basi.
- **Validasi berupa fungsi murni** (`validasiFormJurnal`, `validasiReview`) yang terpisah dari komponen. Aturannya meniru DTO di backend, sedangkan server tetap penentu akhir.
- **Data dari localStorage diperiksa dengan type guard, bukan `as`.** Tipe TypeScript hilang saat runtime, dan isi localStorage bisa diubah pengguna.
- **Hanya client.ts yang memakai as**: undefined as T untuk respons 204 yang memang tanpa isi, dan json as T sebagai satu-satunya titik kepercayaan pada kontrak OpenAPI.

---

## Arsitektur Autentikasi

```mermaid
sequenceDiagram
    participant B as Browser (React)
    participant S as Server (Express)
    B->>S: POST /login (email, password)
    S-->>B: 200 accessToken dan peserta, Set-Cookie refreshToken (httpOnly)
    Note over B: accessToken disimpan di memori
    B->>S: GET /jurnal/me (Authorization Bearer)
    S-->>B: 401 TOKEN_EXPIRED
    B->>S: POST /refresh (cookie ikut otomatis)
    S-->>B: 200 accessToken baru
    B->>S: GET /jurnal/me (token baru)
    S-->>B: 200 data
    B->>S: POST /logout (cookie)
    S-->>B: 204 dan cookie dihapus
```

- **Access token** (15 menit) di memori JavaScript. Hilang saat reload, dipulihkan lewat `/refresh`.
- **Refresh token** (7 hari) di cookie httpOnly. Tidak pernah dibaca JavaScript.
- Penyegaran otomatis memakai single-flight: banyak permintaan yang gagal bersamaan hanya memicu satu `POST /refresh`.

---

## Akun Uji

| Peran | Email | Password |
|---|---|---|
| Peserta | peserta@mail.com | Rahasia123 |
| Mentor | mentor@mail.com | Rahasia123 |

---

## Arsitektur Data

### Kunci query

Semua kunci dibuat oleh `kunciJurnal` (`src/api/kunci.ts`) dan memuat semua parameter yang memengaruhi hasil.

| Kunci | Hook | Dipakai di |
|---|---|---|
| `["jurnal","saya",{halaman}]` | `useJurnalSaya` | `/jurnal` |
| `["jurnal","mentor",{halaman,status}]` | `useJurnalMentor` | `/mentor/jurnal` |
| `["jurnal","detail",id]` | `useJurnal` | `/jurnal/:id` |

### staleTime dan retry

- `staleTime` 30 detik untuk semua query jurnal: daftar berubah oleh aksi pengguna sendiri, tetapi tidak perlu diambil ulang di setiap kunjungan. Perubahan penting ditangani lewat invalidasi.
- `retry`: error 4xx tidak diulang karena hasilnya sama. Jaringan putus dan 5xx diulang paling banyak dua kali lagi. Mutation tidak pernah diulang otomatis.
- `placeholderData: keepPreviousData` dan prefetch halaman berikutnya untuk pagination tanpa kedip.

### Mutation ke invalidasi

---

## Aturan Layout UI

1. **Lebar Konten & Padding Sisi (`max-w-5xl mx-auto px-4`)**  
   Semua konten utama dan isi `<header>` di dalam `AppShell` dibatasi lebar maksimum `max-w-5xl` agar tetap nyaman dibaca di layar lebar, dengan jarak sisi `px-4` supaya tidak menempel ke tepi layar pada ponsel (360 px) maupun saat zoom 200%.

2. **Jarak Antar Elemen & Tinggi Viewport (`gap-4` & `min-h-dvh`)**  
   Jarak antar item navigasi desktop dan antar blok konten utama menggunakan skala konsisten (`gap-4` / kelipatan `4`), sedangkan pembungkus halaman penuh menggunakan `min-h-dvh` agar tata letak tidak terpotong bilah alamat browser di perangkat seluler.

---

## Audit Aksesibilitas

| Halaman dan keadaan                                   | Temuan                                                                                                             | Alat                                        | Tingkat  | Perbaikan                                                                                         | Status |
|-------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|---------------------------------------------|----------|---------------------------------------------------------------------------------------------------|--------|
| /login (normal, terang & gelap)                       | Lighthouse (skor 100) dan axe DevTools tidak melaporkan masalah; keyboard, 320 px/200%, dan kontras diperiksa aman | Lapis 1, 2, & 3                             | -        | -                                                                                                 | sudah  |
| /login (error validasi, terang & gelap)               | Lighthouse Snapshot (21/21 lolos) dan axe DevTools (0 issues) tidak melaporkan masalah                             | Lapis 2, Lighthouse & axe DevTools          | -        | -                                                                                                 | sudah  |
| /login (error 401, terang & gelap)                    | Rasio kontras teks alert "Email atau password salah." di bawah 4,5:1                                               | Lapis 2, Lighthouse Snapshot & axe DevTools | Serious  | Ubah warna teks Alert agar kontras di kedua mode (text-red-800 dark:text-red-200 di Alert.tsx)    | sudah  |
| /jurnal (memuat, terang & gelap)                      | Lighthouse (skor 100) dan axe DevTools tidak melaporkan masalah; keyboard, 320 px/200%, dan kontras diperiksa aman | Lapis 1, 2, & 3                             | -        | -                                                                                                 | sudah  |
| /jurnal (ada data, terang & gelap)                    | axe DevTools tidak melaporkan masalah (0 issues)                                                                   | Lapis 2, axe DevTools                       | -        | -                                                                                                 | sudah  |
| /jurnal (kosong, terang & gelap)                      | Lighthouse Snapshot (21/21 lolos) dan axe DevTools (0 issues) tidak melaporkan masalah                             | Lapis 2, Lighthouse & axe DevTools          | -        | -                                                                                                 | sudah  |
| /jurnal (error, terang & gelap)                       | Halaman error tidak memiliki landmark <main> (case "memeriksa" dan "galat" di RutePrivat belum dibungkus <main>)   | Lapis 2, Lighthouse Snapshot & axe DevTools | Moderate | Bungkus tampilan "memeriksa" dan "galat" di RutePrivate.tsx dengan elemen <main>                  | sudah  |
| /mentor/jurnal (memuat, terang & gelap)               | axe DevTools tidak melaporkan masalah saat keadaan memuat (0 issues)                                               | Lapis 2, axe DevTools                       | -        | -                                                                                                 | sudah  |
| /mentor/jurnal (ada data, mode gelap)                 | Kontras tautan kegiatan ber-class text-brand di bawah 4,5:1 pada daftar kartu & tabel                              | Lapis 2, Lighthouse / axe DevTools          | Serious  | Tambahkan dark:text-blue-300 pada Link kegiatan di PanelMentor.tsx                                | sudah  |
| /mentor/jurnal (kosong karena filter, terang & gelap) | Lighthouse Snapshot (20/20 lolos) dan axe DevTools (0 issues) tidak melaporkan masalah                             | Lapis 2, Lighthouse Snapshot & axe DevTools | -        | -                                                                                                 | sudah  |
| /mentor/jurnal (error, terang & gelap)                | Area sentuh tautan "Kembali ke jurnal saya" di bawah 24 px dan terlalu dekat dengan tombol "Coba lagi"             | Lapis 2, Lighthouse Snapshot                | Minor    | Beri jarak (gap-4) serta padding/min-height pada Link "Kembali ke jurnal saya" di PanelMentor.tsx | sudah  |

---

| Mutation | Invalidasi | Alasan |
|---|---|---|
| `useBuatJurnal` | `saya` dan `mentor` (semua), lalu halaman 1 diambil ulang | jurnal baru muncul di daftar pemilik dan mentor |
| `useReviewJurnal` | `mentor` (semua) dan `detail(id)` | status dan catatan berubah di daftar mentor dan halaman detail |

### Pembersihan cache

`queryClient.clear()` dipanggil saat masuk, keluar, dan sesi berakhir (`AuthProvider`), supaya data akun sebelumnya tidak bocor ke akun berikutnya.

### Form dan error

Form memakai React Hook Form dan Zod, tipe dari `z.infer`. Error 422 dipetakan ke kolom lewat `terapkanErrorServer`, error lain tampil di atas form, dan isi form tidak hilang saat gagal.


---

## Menguji Penyegaran Token

1. Di `.env` repo API, set `JWT_ACCESS_EXPIRES_IN=10s` dan restart backend.
2. Login, tunggu lebih dari 10 detik, lalu buka halaman Jurnal.
3. Di tab Network terlihat 401, `POST /refresh`, lalu permintaan diulang dengan hasil 200.
4. Kembalikan nilainya ke `15m`.

---

## Efek atau bukan?

| Kasus | Jawaban | Alasan |
|---|---|---|
| Menghitung jumlah jurnal belum direview | Data turunan | Bisa dihitung dari `jurnal` saat render, misalnya `jurnal.filter(...).length`. Tidak perlu state atau efek. |
| Mengosongkan form setelah jurnal berhasil disimpan | Event handler | Terjadi karena pengguna menekan Simpan. Reset state dipanggil di handler yang sama, bukan di efek yang memantau. |
| Menyimpan jurnal ke localStorage setiap berubah | Efek | Menyinkronkan state dengan sistem di luar React (penyimpanan browser), seperti di `useLocalStorage`. |
| Mengatur judul tab sesuai jumlah jurnal | Efek | `document.title` ada di luar React dan perlu disinkronkan setelah render. |
| Menampilkan "Berhasil disimpan" setelah Simpan ditekan | Event handler | Respons langsung terhadap aksi pengguna. Pesan diatur di handler, bukan efek yang menunggu perubahan state. |
| Mengurutkan daftar dari terbaru | Data turunan | Dihitung saat render dengan `[...jurnal].sort(...)`, tanpa state tambahan. |

---

## Keputusan Desain

| Keputusan                                  | Alasan                                                                                                                                  |
|--------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------|
| refreshSekali memakai kirim, bukan request | Jika memakai request, kegagalan penyegaran (yang bisa berkode TOKEN_EXPIRED juga) memicu penyegaran lagi, jadi lingkaran tak berujung. |
| Hanya TOKEN_EXPIRED yang memicu penyegaran | UNAUTHORIZED berarti token hilang atau login salah, dan menyegarkan tidak akan membantu.                                                                                                                                        |
| finally mengosongkan sedangRefresh         | Berhasil atau gagal, penyegaran berikutnya (misalnya 15 menit lagi) tetap bisa berjalan.                                                                                                                                        |
| Permintaan diulang tepat satu kali         | Mencegah loop, dan Jika masih gagal, error aslinya diteruskan.                                                                                                                                        |
| Hanya 401 yang mengakhiri sesi             | Jaringan putus tidak berarti pengguna harus logout.                                                                                                                                        |
| Klien API memberi tahu lewat handler       | Klien API tidak mengenal React dan tidak memanggil setState.                                                                                                                                        |


---

## Catatan Belajar

<details>
<summary>Apa beda props, state, dan data turunan?</summary>


Props adalah data yang diberikan komponen induk dan hanya boleh dibaca, misalnya jurnal yang dikirim DaftarJurnal ke JurnalCard. 
State adalah data milik komponen itu sendiri yang bisa berubah lewat setter dan memicu tampilan digambar ulang, misalnya terbuka di JurnalCard yang menentukan apakah detail tampil. 
Data turunan adalah nilai yang dihitung dari props atau state yang sudah ada saat render, misalnya adaDetail di JurnalCard, yang dihitung dari props jurnal untuk menentukan apakah tombol detail ditampilkan.

<details>
<summary>Contoh dari aplikasi jurnalmu untuk masing-masing.</summary>

Props adalah jurnal (dan onHapus) yang diterima di parameter fungsi:
```tsx
export function JurnalCard({ jurnal, onHapus }: JurnalCardProps)
```
Nilainya dikirim oleh induknya:
```tsx
<JurnalCard jurnal={j} />
```

---

State adalah terbuka, di baris pertama dalam JurnalCard:

```tsx
const [terbuka, setTerbuka] = useState(false)
```

Nilainya diubah lewat setter saat tombol diklik:

```tsx
onClick={() => setTerbuka((t) => !t)}
```

---

Data turunan adalah jumlahLampiran dan adaDetail, tepat di bawah state:

```tsx
const jumlahLampiran = jurnal.lampiran?.length ?? 0;
const adaDetail =
Boolean(jurnal.hambatan) || Boolean(jurnal.catatanMentor) || jumlahLampiran > 0;
```
</details>
</details>

<details>
<summary>Gambar aliran data</summary>

```mermaid
flowchart TD
    App["App<br/>state: jurnal"]
    Header["Header"]
    Ringkasan["RingkasanJurnal"]
    Daftar["DaftarJurnal"]
    Card["JurnalCard<br/>state: terbuka"]

    App -- "namaPeserta" --> Header
    App -- "jurnal" --> Ringkasan
    App -- "jurnal, onHapus, onUbahStatus" --> Daftar
    Daftar -- "jurnal, onHapus, onUbahStatus" --> Card
    Card -. "onHapus(id), onUbahStatus(id, status)" .-> Daftar
    Daftar -. "onHapus(id), onUbahStatus(id, status)" .-> App
```

Garis penuh adalah data yang turun lewat props, sedangkan garis putus-putus adalah peristiwa yang naik lewat callback. `App` adalah pemilik tunggal data jurnal. Peristiwa klik naik sampai ke `App`, yang mengubah state dan membuat semua komponen anak menerima data terbaru.
</details>

<details>
<summary>Mengapa Key Harus Berupa ID Unik?</summary>

React mengenali item lewat key. Jika key berupa indeks, yang dikenali hanya posisinya, bukan identitas item. 
Setelah “Satu” dihapus, “Dua” pindah ke indeks 0 dan memakai key yang tadinya milik “Satu”, sehingga React memakai ulang elemen li lama beserta isi input-nya dan AAA menempel di samping “Dua”. 
Dengan key berupa nilai unik dan stabil, React tahu elemen milik “Satu” memang dibuang dan elemen “Dua” dipertahankan beserta isinya. Itu sebabnya key harus berupa ID dari data, bukan indeks.
</details>

<details>
<summary>apa itu origin, apa yang diblokir browser, di mana konfigurasinya, dan kenapa curl tidak terkena.</summary>

Origin adalah gabungan skema, host, dan port, jadi localhost:5173 dan localhost:3000 dihitung sebagai dua origin berbeda. Browser menerapkan same-origin policy: skrip dari satu origin tidak boleh membaca respons origin lain kecuali server tujuan mengizinkannya lewat header Access-Control-Allow-Origin. Yang diblokir adalah pembacaan respons oleh browser, sedangkan server tetap menerima dan memprosesnya. Izin itu dikonfigurasi di server, yaitu di middleware cors lewat daftar CORS_ORIGINS. curl tidak terkena karena CORS hanya ditegakkan oleh browser, dan Swagger tidak terkena karena halamannya disajikan dari origin yang sama dengan API (localhost:3000).
</details>

<details>
<summary>Mengapa proxy Vite di development dan nginx di produksi bisa dipakai bergantian tanpa mengubah kode frontend?</summary>

Proxy Vite di development dan nginx di produksi memegang peran yang sama: menerima permintaan di origin yang sama dengan frontend, lalu meneruskan yang berawalan /api ke backend. Karena kode frontend hanya memakai alamat relatif seperti /api/v1/..., ia tidak perlu tahu alamat backend yang sebenarnya dan tidak berubah saat pindah lingkungan. Browser pun hanya melihat satu origin, sehingga CORS tidak terlibat. Yang berbeda hanya konfigurasi proxy-nya (vite.config.ts saat development, konfigurasi nginx saat produksi), bukan kode aplikasi.
</details>

<details>
<summary>Kenapa dokumen API yang longgar menghasilkan tipe frontend yang longgar? Apa hubungan hal itu dengan pelajaran "tulis dokumen yang akurat" di Minggu 16?</summary>

Tipe yang dihasilkan hanya menerjemahkan apa yang tertulis di dokumen OpenAPI. Di OpenAPI, properti dianggap wajib hanya jika disebut di required, jadi schema tanpa required menghasilkan tipe dengan semua properti opsional (id?: number), dan frontend terpaksa memeriksa nilai yang sebenarnya selalu ada. Dokumen yang tidak akurat (kurang required, lupa nullable, nama field salah) menghasilkan tipe yang longgar atau menyesatkan, dan kesalahan itu menjalar ke semua kode yang memakainya. Itulah hubungannya dengan pelajaran Minggu 16: dokumen harus akurat dan diuji terhadap server, karena sekarang dokumen menjadi sumber tipe dan bukan sekadar bacaan.
</details>

<details>
<summary>Apa itu Parameter property (constructor(readonly status: number))?</summary>

Parameter property (constructor(readonly status: number)) adalah sintaks TypeScript yang menghasilkan kode, bukan sekadar anotasi tipe. Template Vite mengaktifkan erasableSyntaxOnly, yaitu hanya mengizinkan sintaks yang bisa dihapus begitu saja saat tipe dibuang. Karena itu properti ditulis eksplisit dan diisi di dalam konstruktor.
</details>

<details>
<summary>Peta kode ke perilaku</summary>

| Kode error | Perilaku aplikasi | Dibangun |
|---|---|---|
| NETWORK_ERROR | Pesan koneksi dan tombol coba lagi | Kamis |
| UNAUTHORIZED | Arahkan ke halaman login | Minggu 20 |
| TOKEN_EXPIRED | Segarkan token otomatis, ulangi permintaan | Minggu 20 |
| INVALID_TOKEN | Hapus sesi, arahkan ke login | Minggu 20 |
| FORBIDDEN | Pesan tidak punya akses, sembunyikan aksi yang tidak boleh | Minggu 20 |
| NOT_FOUND | Pesan data tidak ditemukan | Kamis |
| VALIDATION_ERROR | Pesan di bawah kolom yang salah | Jumat |
| CONFLICT | Pesan di form (data sudah ada) | Jumat |
| RATE_LIMITED | Pesan tunggu, nonaktifkan tombol sementara | Rabu |
| PAYLOAD_TOO_LARGE | Pesan data terlalu besar | Rabu |
| INTERNAL_ERROR | Pesan umum dan kode laporan | Rabu |
| BAD_RESPONSE | Pesan umum dan kode laporan | Rabu |
| INVALID_JSON, UNKNOWN_ERROR | Pesan umum | Rabu |
</details>

<details>
<summary>Kenapa “kosong” bukan status</summary>

Kosong adalah hasil permintaan yang berhasil, bukan keadaan permintaan itu sendiri: server menjawab sukses dan datanya kebetulan tidak punya isi. Keputusan menampilkan “Belum ada jurnal” adalah urusan tampilan dan cukup dibaca dari data.daftar.length === 0. Jika dijadikan status ketiga, hook harus memeriksa isi data, dan union bisa memuat keadaan ganjil seperti status “kosong” yang membawa data berisi.
</details>

<details>
<summary>Kesimpulan dari race condition</summary>

Tanpa pembatalan dan pencocokan kunci, jawaban yang lebih lambat dari permintaan lama bisa tiba terakhir dan menimpa data permintaan terbaru. Layar akhirnya menampilkan data yang tidak sesuai dengan halaman yang dipilih pengguna.
</details>

<details>
<summary>Sebutkan tiga masalah yang harus kamu tangani sendiri saat mengambil data di useEffect yang tidak ada jika datanya statis. Menurutmu alat seperti apa yang seharusnya mengurusnya untukmu?</summary>

Saat mengambil data di useEffect, tiga hal harus kita tangani sendiri yang tidak ada pada data statis. Pertama, race condition: jawaban lama bisa tiba terakhir dan menimpa data baru, sehingga permintaan harus dibatalkan dan hasilnya dicocokkan dengan permintaan yang sedang berlaku. Kedua, keadaan memuat, gagal, dan berhasil harus dikelola konsisten, termasuk “coba lagi”. Ketiga, pembatalan saat komponen dilepas dan efek yang berjalan dua kali di StrictMode. Alat seperti TanStack Query seharusnya mengurusnya, karena ia menangani pembatalan, status, percobaan ulang, dan penyimpanan hasil sehingga komponen cukup membaca hasilnya.
</details>

<details>
<summary>perbedaan antara replace dengan tanpa replace saat menekan tombol Back</summary>

Navigate dengan replace mengganti entri riwayat saat ini, jadi / hilang dari riwayat dan digantikan /jurnal. Saat pengguna menekan Back dari /jurnal, ia kembali ke halaman sebelum /. Tanpa replace, / tetap ada di riwayat, sehingga Back membawa pengguna ke / yang langsung mengarahkannya lagi ke /jurnal, dan ia terjebak di halaman yang sama.
</details> 

<details>
<summary>Kenapa Link tidak boleh diganti dengan elemen a pada aplikasi yang menyimpan token di memori? Apa yang terjadi pada token itu bila kamu memakai elemen a?</summary>

Link hanya mengganti tampilan di dalam aplikasi yang sama lewat History API, sehingga JavaScript, state, dan variabel di memori tetap hidup. Elemen a meminta halaman baru ke server, jadi seluruh aplikasi dimuat ulang dari awal. Token di aplikasi ini disimpan di variabel memori (accessToken di client.ts), sehingga saat halaman dimuat ulang variabel itu kembali null dan pengguna dianggap belum login. Akibatnya setiap klik elemen a pada menu membuat pengguna harus login lagi.
</details>

<details>
<summary>berapa lama token curian berlaku, dan apa yang bisa dilakukan penyerang?</summary>

Langkah 1: setelah login, refreshToken tersimpan di localStorage. Langkah 2: skrip di Console membacanya dengan localStorage.getItem. Langkah 3: lewat PowerShell token itu ditukar menjadi access token baru tanpa login. Langkah 4: token curian berlaku selama umurnya (7 hari), dan penyerang bisa terus menukarnya dari mana saja, bahkan setelah korban menutup browser. Dengan access token itu ia dapat melakukan apa pun yang bisa dilakukan korban lewat API (membaca dan menulis jurnal, dan seterusnya).
</details>

<details>
<summary>5 langkah pembuktian mengenai keamanan pada web jurnal</summary>

1. Console: localStorage.getItem("refreshToken") menghasilkan null.
![img.png](docs/image/img.png)

2. Console: document.cookie menghasilkan "", karena cookie httpOnly tidak terlihat.
![img.png](docs/image/img3.png)

3. Application, Cookies: cookie refreshToken ada dengan tanda HttpOnly, SameSite=Strict, dan Path=/api/v1.
![img.png](docs/image/img1.png)

4. Network, respons /login: header Set-Cookie ada, dan body tidak memuat refreshToken
![img.png](docs/image/img4.png)

5. pencurian PowerShell tanpa token: Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/refresh
![img.png](docs/image/img2.png)
</details>

<details>
<summary>bagaimana skrip hasil XSS tetap bisa bertindak sebagai korban walau cookie httpOnly, dan tiga hal yang dilakukan untuk mencegah XSS</summary>

Cookie httpOnly tidak membuat XSS tidak berbahaya. Skrip jahat di dalam halamanku masih bisa menjalankan fetch("/api/v1/refresh", { method: "POST" }), dan browser mengirim cookie itu otomatis sehingga skrip mendapat access token dan bertindak sebagai korban selama halaman itu terbuka. Yang hilang adalah kemampuan membawa token pergi untuk dipakai dari luar selama 7 hari. Jadi httpOnly membatasi kerusakan dan tidak menggantikan pencegahan XSS. Tiga hal yang kulakukan untuk mencegahnya: menampilkan data lewat {} yang di-escape oleh React dan tidak memakai dangerouslySetInnerHTML, memvalidasi input di klien dan server, dan memeriksa data tak tepercaya (URL, isi penyimpanan) dengan type guard.
</details>

<details>
<summary>tabel opsi penyimpanan</summary>

| Tempat | Terbaca JS? | Bertahan saat reload? | Risiko utama | Cocok untuk apa? |
|---|---|---|---|---|
| Variabel memori | Sulit | Tidak | Hilang saat reload, butuh cara memulihkan sesi | Access token berumur pendek |
| localStorage | Ya | Ya | Dicuri lewat XSS dan bertahan sampai dihapus | Preferensi tampilan, bukan rahasia |
| sessionStorage | Ya | Hanya di tab itu | Dicuri lewat XSS | Data sementara satu tab yang tidak sensitif |
| Cookie biasa | Ya | Ya | Dicuri lewat XSS, ditambah risiko CSRF | Preferensi yang juga dibaca server |
| Cookie httpOnly | Tidak | Ya | CSRF (dimitigasi `SameSite`), dan skrip jahat masih bisa memakai sesi dari dalam halaman | Refresh token |
</details>

<details>
<summary>kenapa galat dibedakan dari keluar?</summary>

Server yang tidak terjangkau tidak berarti pengguna tidak login. Cookie sesi mungkin masih berlaku, hanya saja kita belum bisa memastikannya. Jika gagal memeriksa diperlakukan sebagai "keluar", pengguna yang sebenarnya masih punya sesi akan dilempar ke halaman login atau bahkan dipaksa logout hanya karena gangguan jaringan sesaat.
</details>

<details>
<summary>Kapan Context cocok dipakai dan kapan tidak? Kenapa status auth butuh empat keadaan, bukan hanya boolean sudahLogin?</summary>

Context cocok untuk data yang dipakai banyak komponen di kedalaman berbeda dan jarang berubah, seperti status login, tema, atau bahasa, karena menghindari prop drilling. Context tidak cocok untuk semua state: setiap perubahan nilainya membuat semua konsumen render ulang, jadi state lokal seperti isi form atau saklar tetap di komponennya. Status auth butuh empat keadaan karena boolean sudahLogin tidak bisa menyatakan "belum tahu" (saat aplikasi baru dibuka dan sesi masih diperiksa) maupun "gagal memeriksa" (server mati). Tanpa keadaan memeriksa, pengguna yang sebenarnya sudah login sekejap dilempar ke halaman login. Tanpa keadaan galat, gangguan jaringan diperlakukan sebagai logout paksa.
</details>

<details>
<summary>apa yang menjaga
data mentor, rute di frontend atau server? Kenapa?</summary>

Yang menjaga data mentor adalah server. Rute dan menu per role di frontend hanya memberi pengalaman yang masuk akal: kodenya ada di browser pengguna, dan siapa pun bisa mengetik alamat halaman, mengubah state di DevTools, atau memanggil API langsung tanpa melewati aplikasi. Server memeriksa token dan peran pada setiap permintaan, sehingga peserta yang memanggil GET /jurnal tetap ditolak dengan 403 FORBIDDEN. Karena itu halaman mentor tetap harus menangani FORBIDDEN dari API dengan baik. Frontend adalah pelayan yang sopan, server adalah satpam yang tidak bisa disuap.
</details>

<details>
<summary>Apa bedanya status dan fetchStatus? Beri satu contoh keadaan success + fetching dan kapan itu terjadi.
Kenapa menyalin data server ke useState itu bermasalah?npm run lint</summary>

status menjawab apakah kita punya data (pending, error, atau success), sedangkan fetchStatus menjawab apakah kita sedang bertanya ke server (fetching, paused, atau idle). Dua nilai itu bebas dikombinasikan. Contoh success dan fetching: data lama dari cache tampil sementara versi baru diambil di latar belakang, misalnya saat pengguna kembali ke tab yang sudah lebih dari 30 detik atau berpindah halaman dengan keepPreviousData. Karena itu layar penuh "Memuat..." hanya untuk pending, sedangkan pembaruan di latar belakang cukup indikator kecil. Menyalin data server ke useState bermasalah karena menghasilkan dua sumber kebenaran: salinan tidak ikut berubah saat cache diperbarui, jadi cepat basi, dan kita harus menyinkronkannya sendiri.
</details>

<details>
<summary>Kenapa mutation tidak diulang otomatis?</summary>

Query hanya membaca, jadi mengulanginya tidak mengubah apa pun di server. Mutation mengubah data, dan mengulangnya diam-diam bisa membuat aksi yang sama terjadi dua kali, misalnya jurnal yang sama tersimpan berkali-kali kalau permintaan pertama sebenarnya sudah berhasil tetapi responsnya hilang. Karena itu retry bawaan mutation adalah 0, dan pengulangan harus keputusan pengguna lewat tombol.
</details>

<details>
<summary>Kenapa validasi di klien tidak menggantikan validasi di server? Beri satu contoh aturan yang hanya server yang bisa memeriksa, dan jelaskan bagaimana aplikasimu menampilkan error tersebut.</summary>

Query membaca data dan berjalan otomatis, hasilnya di-cache, dan boleh diulang kapan saja karena tidak mengubah apa pun di server. Mutation mengubah data: ia hanya berjalan saat dipanggil, tidak di-cache, dan tidak diulang otomatis. Menambah jurnal tidak boleh diulang diam-diam karena permintaan pertama mungkin sebenarnya sudah berhasil sehingga pengulangan membuat jurnal ganda, sedangkan mengambil daftar aman diulang karena hasilnya selalu sama. Pembaruan optimistis berbahaya untuk aksi yang sering ditolak server (validasi rumit) atau yang berakibat serius, karena pengguna sempat melihat hasil palsu yang harus ditarik kembali. Karena itu ia hanya cocok untuk aksi yang hampir selalu berhasil dan mudah dibatalkan, dan wajib punya rollback.
</details>

<details>
<summary>Mengapa Validasi Server Tetap Wajib</summary>

Validasi di klien hanya kenyamanan agar pengguna tidak menunggu server untuk kesalahan sederhana. Aturannya bisa menyimpang dari server, pengguna bisa melewati form dan memanggil API langsung, dan ada aturan yang hanya server yang bisa memeriksa, misalnya hak akses: hanya mentor yang boleh me-review. Kalau peserta memanggil endpoint review, server menjawab 403 FORBIDDEN, dan terapkanErrorServer menampilkannya sebagai pesan umum di atas form ("Kamu tidak memiliki akses untuk aksi ini."). Error validasi 422 untuk kolom yang ada di form ditampilkan langsung di bawah kolomnya. Karena itu form yang baik selalu siap menampilkan error dari server dengan rapi.
</details>

<details>
<summary>Durasi test dan jumlah test</summary>

| Hari      | File | Tes   | Durasi     |
|-----------|------|-------|------------|
| Kamis     | 14   | 126   | 31,3 detik |

</details>

<details>
<summary>satu tes yang menurutmu paling berharga minggu ini dan satu tes yang menurutmu sebaiknya dihapus. Jelaskan alasannya.</summary>

Tata letak responsif tidak diuji di Vitest karena jsdom tidak memuat CSS Tailwind dan tidak menghitung tata letak. Itu diperiksa lewat DevTools dan audit aksesibilitas. Saya juga tidak menguji pemilihan warna dan kontras, serta animasi skeleton, karena keduanya bersifat tampilan dan lebih tepat diperiksa dengan mata dan alat kontras.
</details>
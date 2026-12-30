# World of Talent — Family 100

Frontend statis dengan Firebase Authentication dan Cloud Firestore.

## 1. Persiapan Firebase
1. Buat Web App di Firebase Console → Project settings → Your apps.
2. Salin `firebaseConfig` ke `js/firebase.js` (ganti semua `ISI_...`).
3. Authentication → Sign-in method: aktifkan Google dan Anonymous.
4. Firestore Database: buat database Standard Edition.
5. Firestore → Rules: salin isi `firestore.rules`, lalu Publish.
6. Authentication → Settings → Authorized domains: tambahkan domain hosting (mis. `username.github.io`) dan `localhost` bila diperlukan.

## 2. Jalankan lokal
Karena memakai JavaScript ES Modules, jalankan melalui server lokal, bukan membuka `index.html` langsung. Contoh: VS Code + Live Server atau `python -m http.server 8000`, lalu buka `http://localhost:8000`.

## 3. Deploy GitHub Pages
Upload seluruh isi folder ini ke repository GitHub. Settings → Pages → Deploy from a branch → pilih `main` dan folder `/ (root)`. Tambahkan domain Pages ke Firebase Authorized domains.

## Struktur data
- `players/{uid}`: nickname, country, coins, rank, wins, losses, timestamps.
- `nicknames/{nicknameLowercase}`: UID pemilik nickname. Transaksi Firestore mencegah dua pemain mengambil nama yang sama secara bersamaan.

## Catatan keamanan penting
- Jangan pernah memasukkan service-account JSON/private key ke frontend atau GitHub.
- `firebaseConfig` untuk aplikasi web memang berada di frontend; keamanan data ditegakkan dengan Firestore Rules.
- Rules contoh ini membatasi perubahan coins/rank/wins/losses dari client, tetapi belum menyediakan backend/admin untuk menaikkan statistik. Tambahkan Cloud Functions/server tepercaya sebelum membuat sistem hadiah atau kompetitif.
- Tanggal lahir yang diisi pada form tidak disimpan ke database.
- Google sign-in popup paling cocok untuk web. Untuk hosting tertentu, pertimbangkan redirect flow.

/* One shared, accessible user guide for every page using the navigation shell. */
(function () {
    'use strict';
    const ownScript = document.currentScript;
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = new URL('../css/user-guide.css', ownScript.src).href;
    document.head.append(css);

    const P = text => ({ type: 'p', text });
    const N = text => ({ type: 'note', text });
    const H = text => ({ type: 'h', text });
    const L = items => ({ type: 'list', items });
    const S = items => ({ type: 'steps', items });
    const T = (headers, rows) => ({ type: 'table', headers, rows });
    const F = text => ({ type: 'formula', text });
    const guideSections = [
        { id: 'guide-start', title: 'Pengenalan dan alur EXCABASE', blocks: [
            P('EXCABASE adalah aplikasi perencanaan pekerjaan tanah dan pengelolaan alat berat. Aplikasi membantu menghubungkan data volume pekerjaan, produktivitas alat, estimasi kebutuhan unit, waktu, biaya, simulasi armada, dan laporan. Hasilnya adalah alat bantu perencanaan; keputusan akhir tetap perlu memeriksa kondisi lapangan, spesifikasi aktual, metode kerja, dan batas proyek.'),
            T(['Modul','Kegunaan dan hubungan'],[
                ['Volume pekerjaan','Mencatat BCM dan faktor perubahan volume untuk memperoleh LCM dan CCM.'],
                ['Produktivitas','Menghitung kapasitas satu alat berdasarkan model dan parameter kerja.'],
                ['Rekomendasi','Menyajikan opsi awal alat berdasarkan jenis pekerjaan dan material.'],
                ['Estimasi','Menggabungkan volume, produktivitas, unit, waktu kerja, dan tarif menjadi durasi serta biaya.'],
                ['Simulasi armada','Menguji konfigurasi unit Dasar, Hemat, dan Cepat dari hasil estimasi.'],
                ['Analisis & Laporan','Menyajikan hasil tersimpan, analisis, perbandingan, dan ekspor dokumen.']
            ]),
            H('Perhitungan Mandiri dan Proyek Aktif'),
            T(['Mode','Gunakan saat','Penyimpanan dan dampak'],[
                ['Perhitungan Mandiri','Menguji nilai, membandingkan asumsi, atau menghitung tanpa membuat proyek.','Input dan hasil disimpan pada kunci kalkulator mandiri; tidak otomatis menjadi hasil proyek.'],
                ['Proyek Aktif','Menyusun satu rencana proyek yang perlu menghubungkan hasil dari beberapa tahap.','Hasil tersimpan pada proyek aktif. Perubahan volume, produktivitas, jam kerja, atau unit dapat membuat snapshot estimasi/simulasi lama tidak lagi mutakhir.']
            ]),
            H('Alur yang disarankan'),
            S(['Buat proyek dan lengkapi nama, lokasi, jenis pekerjaan, material, volume BCM, target hari, dan jam kerja.','Periksa volume serta faktor konversi; simpan hasil volume bila diperlukan.','Pilih alat, pilih model, lengkapi parameter, lalu hitung produktivitas untuk setiap alat.','Gunakan Rekomendasi sebagai titik awal bila perlu; tinjau dan simpan pilihan alat.','Hitung Estimasi dari daftar alat dan hasil produktivitas yang tersimpan.','Jika estimasi mutakhir, hitung dan bandingkan skenario armada; simpan skenario pilihan.','Tinjau Analisis & Laporan, lalu ekspor Excel atau PDF untuk dokumentasi.']),
            N('Nama tombol, kartu ringkasan, dan ketersediaan hasil dapat berbeda menurut halaman atau status proyek. Jika hasil ditandai lama/tidak terkini, periksa input acuannya dan hitung kembali dari modul sumber.')
        ]},
        { id: 'guide-dashboard', title: 'Dashboard dan navigasi', blocks: [
            P('Dashboard menjadi halaman awal untuk melihat ringkasan portofolio proyek dan menuju modul. Menu navigasi di sisi kiri mengelompokkan halaman berdasarkan fungsi.'),
            T(['Bagian Dashboard','Arti'],[
                ['Total Proyek','Jumlah seluruh proyek yang tersimpan pada browser.'],
                ['Proyek Aktif','Jumlah proyek yang masih dalam proses analisis.'],
                ['Proyek Selesai','Jumlah proyek yang sudah ditandai selesai.']
            ]),
            T(['Kelompok menu','Isi utama'],[
                ['Overview','Dashboard dan ringkasan awal.'],['Proyek','Buat Proyek dan Proyek Aktif.'],
                ['Perhitungan Mandiri','Pekerjaan Tanah, Produktivitas, dan Estimasi.'],
                ['Referensi Alat','Katalog alat; halaman detail dan perbandingan dapat dibuka dari pilihan alat.'],
                ['Pengaturan','Preferensi aplikasi yang tersedia.']
            ]),
            S(['Pilih tautan menu untuk membuka modul. Pada layar kecil, tombol navigasi membuka panel menu.','Tekan tombol Panduan di header untuk membuka manual ini. Pilih topik pada daftar isi di kiri; gulir untuk membaca isi. Tutup dengan tombol X, tombol Tutup Panduan, klik area luar panel, atau Escape.','Gunakan Ringkasan Proyek pada Dashboard untuk membuka atau mengelola proyek yang tersimpan.']),
            N('Kartu statistik adalah ringkasan jumlah proyek, bukan indikator volume, biaya, atau kemajuan fisik. Data tersimpan lokal di browser ini dan tidak otomatis disinkronkan antarperangkat.')
        ]},
        { id: 'guide-project', title: 'Membuat dan mengelola proyek', blocks: [
            P('Proyek Aktif menyatukan data dan hasil perhitungan di bawah satu identitas proyek. Gunakan mode ini ketika hasil volume, produktivitas, estimasi, simulasi, dan laporan perlu saling terhubung.'),
            T(['Kolom Buat Proyek','Satuan / pilihan','Cara menentukan'],[
                ['Nama Proyek','Teks','Nama pembeda pekerjaan atau paket kerja; wajib diisi.'],
                ['Lokasi Proyek','Teks','Lokasi administratif/lapangan; wajib diisi.'],
                ['Jenis Pekerjaan','Daftar pilihan','Pematangan lahan, galian dan timbunan, pengangkutan, perataan, pemadatan, pemuatan, atau pekerjaan jalan.'],
                ['Jenis Tanah','Daftar pilihan','Tanah biasa, lempung, berpasir, tanah keras, atau batuan sesuai identifikasi proyek.'],
                ['Volume Tanah (BCM)','m³','Volume kondisi asli dari gambar, survei, atau dokumen kuantitas.'],
                ['Target Durasi','hari','Target rencana dalam hari kerja; bilangan hari minimal 1.'],
                ['Jam Kerja per Hari','jam/hari','Rencana jam operasi harian, maksimum 24; nilai awal 8.']
            ]),
            S(['Buka Buat Proyek dan isi semua kolom wajib.','Tekan Simpan dan Lanjutkan. Aplikasi membuat proyek dan mengarahkan pengguna ke alur proyek.','Pada Proyek Aktif, tinjau identitas serta langkah yang tersedia. Kerjakan volume, pilihan alat/rekomendasi, produktivitas, estimasi, dan simulasi sesuai urutan.','Simpan hasil setiap modul dengan tombol hitung/simpan pada modul tersebut. Periksa status keberhasilan dan ringkasan hasil sebelum pindah.','Gunakan daftar Ringkasan Proyek untuk memilih proyek lain atau tindakan pengelolaan yang tersedia. Proyek yang selesai dapat dikunci dari perubahan; buka kembali melalui aksi yang disediakan jika perlu revisi.']),
            P('Hasil produktivitas proyek disimpan bersama input produktivitasnya. Estimasi menyimpan daftar alat dan snapshot nilai yang dipakai. Simulasi menyimpan tanda tangan estimasi acuannya; perubahan estimasi membuat simulasi lama tidak sesuai. Analisis membaca data proyek aktif yang tersedia, bukan menjalankan ulang semua kalkulator.'),
            N('Jangan mengerjakan proyek pada kalkulator Mandiri dengan asumsi hasilnya otomatis masuk ke Proyek Aktif. Fitur “Ambil Produktivitas Mandiri” pada Estimasi Mandiri adalah impor terbatas yang meminta konfirmasi dan basis volumenya harus sama.')
        ]},
        { id: 'guide-volume', title: 'Kalkulator volume pekerjaan tanah', blocks: [
            P('Kalkulator volume mengonversi volume tanah kondisi asli ke volume lepas dan volume padat. Form yang tersedia memakai input volume langsung; kalkulator ini tidak memiliki kolom panjang, lebar, kedalaman, atau metode geometri. Hitung volume geometris lebih dahulu dari survei/gambar bila volume BCM belum tersedia.'),
            T(['Kolom','Satuan / rentang','Arti dan cara menentukan'],[
                ['Volume Tanah Asli (BCM)','m³; minimum 0,1','Volume sebelum digali/dipindahkan. Ambil dari pengukuran, model permukaan, atau kuantitas pekerjaan.'],
                ['Jenis Material Tanah','Tanah biasa, lempung, berpasir, keras, batuan, lainnya','Klasifikasi material proyek; ini bukan pemilih faktor otomatis pada kalkulator utama.'],
                ['Swell Factor','%; minimum 0','Persentase pertambahan volume saat material lepas. Gunakan hasil pengujian/dokumen atau asumsi yang dicatat.'],
                ['Shrinkage Factor','%; 0 sampai 99,99','Persentase pengurangan volume saat dipadatkan dibanding kondisi asli. Gunakan data yang sesuai material dan spesifikasi.'],
                ['Sumber Parameter','Daftar pilihan','Catat apakah faktor berasal dari uji lab, data proyek, referensi teknis, asumsi awal, atau sumber lain.'],
                ['Keterangan Sumber / Referensi','Teks opsional','Tuliskan nomor laporan, spesifikasi, tabel, tanggal, atau dasar asumsi agar faktor dapat ditelusuri.']
            ]),
            F('LCM = BCM × (1 + Swell Factor / 100)\nCCM = BCM × (1 − Shrinkage Factor / 100)'),
            S(['Masukkan BCM dan pilih jenis material.','Isi Swell Factor dan Shrinkage Factor sesuai sumber. Faktor dimasukkan sebagai angka persen: 20 berarti 20%, bukan 0,20.','Pilih sumber parameter dan tulis keterangannya bila ada.','Tekan Hitung Volume. Baca hasil BCM, LCM, CCM dan status perhitungan.','Di Proyek Aktif, periksa sumber/faktor yang tersimpan sebelum melanjutkan ke produktivitas atau estimasi.']),
            H('Bantu Pilih Faktor (opsional)'),
            P('Panel ini menyediakan tiga material yang tercantum dalam tabel referensi aplikasi: pasir, tanah liat berpasir, dan tanah liat. Pilih material yang benar-benar cocok dengan identifikasi geoteknik. Panel menampilkan rasio Asli→Lepas dan Asli→Padat serta menurunkan persentase Swell/Shrinkage dari rasio. Tekan Gunakan Hasil untuk mengisi kedua faktor; setelah itu tetap tekan Hitung Volume. Referensi ini merupakan estimasi, bukan pengganti pengujian. Sumber pengujian/data lapangan atau sumber lain tidak otomatis ditimpa.'),
            T(['Material referensi yang tersedia','Rasio Asli→Lepas / Asli→Padat','Faktor hasil turunan'],[
                ['Pasir','1,110 / 0,950','Swell 11%; Shrinkage 5%.'],
                ['Tanah liat berpasir','1,250 / 0,900','Swell 25%; Shrinkage 10%.'],
                ['Tanah liat','1,430 / 0,900','Swell 43%; Shrinkage 10%.']
            ]),
            N('Contoh ilustrasi: BCM 1.000 m³, Swell 20%, Shrinkage 10% menghasilkan LCM 1.200 m³ dan CCM 900 m³. Contoh menunjukkan aritmetika rumus saja; faktor aktual harus berasal dari material dan sumber yang sesuai. Shrinkage tidak boleh diasumsikan universal.')
        ]},
        { id: 'guide-productivity', title: 'Produktivitas alat: cara umum', blocks: [
            P('Kalkulator produktivitas menerima pilihan jenis alat dan parameter sesuai jenisnya. Di mode proyek, model dipilih dari katalog atau Input alat sendiri; kapasitas katalog mengikuti model terpilih. Pada mode Mandiri, input dan hasil disimpan dalam ruang kalkulator Mandiri. Tekan Hitung Ulang setelah mengganti input.'),
            S(['Buka jenis alat dari menu Produktivitas atau pilih alat pada kombinasi.','Pilih merek/model pada daftar. Pilih Input alat sendiri untuk memasukkan nama sendiri; lengkapi nilai kapasitas yang terbuka pada form.','Isi seluruh parameter positif. Efisiensi memakai rasio 0–1 (misalnya 0,8 berarti 80%), bukan 80. Fill factor memiliki batas maksimum yang berbeda menurut jenis alat.','Tekan Hitung Ulang. Tinjau produktivitas per jam, per hari, rumus dan pesan asumsi. Periksa apakah basisnya LCM atau CCM.','Jika input berubah, hitung kembali. Hasil terakhir yang tersimpan tidak otomatis menggambarkan input baru sebelum perhitungan dijalankan.']),
            T(['Simbol umum','Arti'],[['Q','Produktivitas per jam.'],['Qharian','Produktivitas per hari = Q × jam kerja per hari.'],['E','Efisiensi sebagai rasio antara 0 dan 1.'],['FF','Fill factor, faktor keterisian bucket/blade.'],['CT / Ts','Waktu siklus; satuannya harus sama dengan konstanta rumus.'],['H','Jam kerja per hari.']]),
            H('Menggunakan Bantu Hitung Parameter'),
            S(['Buka panel Bantu Hitung Parameter (opsional) di kalkulator alat.','Pilih sumber data Estimasi Perencanaan atau Data Aktual Lapangan. Untuk perencanaan, pilih kondisi yang paling sesuai dengan medan, material, pola kerja, dan alat; untuk aktual, gunakan pengamatan lapangan.','Pilih parameter/metode yang ingin dibantu. Form tambahan berubah sesuai jenis alat dan metode; isi jarak, kecepatan, material, atau nilai lain yang tampil. Catat dasar nilai pada kolom keterangan bila relevan.','Tekan Hitung / Lihat Hasil untuk melihat pratinjau. Periksa satuan, referensi, kondisi dan catatan asumsi. Hasil pratinjau belum mengubah input utama.','Tekan Gunakan Hasil untuk menerapkan parameter ke kalkulator utama. Setelah itu tekan Hitung Ulang untuk menghitung produktivitas. Jika tidak diterapkan, input utama tetap manual.']),
            P('Bantuan yang tersedia berbeda per alat: faktor isi/waktu siklus/efisiensi excavator; waktu muat, siklus angkut, kecepatan, dan efisiensi Dump Truck; faktor isi, siklus pendek/perjalanan jauh, kecepatan dan efisiensi Wheel Loader; lebar blade, kecepatan, efisiensi dan lintasan Motor Grader; faktor isi, siklus dorong dan efisiensi Bulldozer; lebar efektif, kecepatan dan lintasan Compactor. Nilai rentang biasanya meminta pengguna memilih nilai, tidak otomatis memilih nilai tengah.'),
            N('Semua kalkulator menyatakan hasil sebagai estimasi berbasis parameter, bukan jaminan output aktual. Produktivitas excavator mengasumsikan Fv = 1 karena koreksi kedalaman/dumping tidak diterapkan eksplisit. Bulldozer mengasumsikan Fm = 1 (datar, 0%). Motor grader belum memodelkan overlap antarjalur dan waktu manuver secara eksplisit.')
        ]},
        { id: 'guide-excavator', title: 'Produktivitas Excavator', blocks: [
            P('Fungsi: mengestimasi volume material yang digali per jam dan per hari. Siapkan model excavator, kapasitas bucket, kondisi material, waktu satu siklus, efisiensi operasi, dan jam kerja.'),
            T(['Parameter','Satuan / batas form','Arti dan cara menentukan'],[
                ['Model excavator','Katalog / Input alat sendiri','Pilih model aktual. Kapasitas katalog mengikuti model; untuk alat sendiri, gunakan spesifikasi bucket yang dipakai.'],
                ['Kapasitas bucket (V)','m³; >0','Kapasitas nominal bucket dari spesifikasi alat/attachment.'],
                ['Bucket fill factor (FF)','Rasio; >0 sampai 1,2','Perbandingan volume aktual dalam bucket dengan kapasitas nominal. Pilih dengan mempertimbangkan jenis/kondisi material; bantuan menampilkan rentang kondisi.'],
                ['Waktu siklus (CT)','detik; >0','Waktu menggali, mengayun, membuang, dan kembali ke posisi gali. Gunakan pengamatan siklus atau rentang referensi sesuai bucket, tanah, dan swing.'],
                ['Efisiensi kerja (E)','Rasio; 0<E≤1','Proporsi waktu/jam efektif menurut kondisi operasi. Bantuan menawarkan kategori referensi; angka hasil tetap harus ditinjau.'],
                ['Jam kerja per hari (H)','jam; 0<H≤24','Jadwal operasi harian proyek atau rencana Mandiri.']
            ]),
            F('Q = (V × FF × 3600 × E) / CT;  Qharian = Q × H'),
            N('Contoh ilustrasi formula, bukan model katalog: V=1 m³, FF=0,9, CT=20 detik, E=0,8 menghasilkan Q=129,6 m³/jam LCM. Dengan H=8 jam, Qharian=1.036,8 m³/hari LCM. Koreksi Fv belum diterapkan eksplisit.')
        ]},
        { id: 'guide-dumptruck', title: 'Produktivitas Dump Truck', blocks: [
            P('Fungsi: menghitung kapasitas angkut efektif per jam dan per hari. Jarak angkut tidak menjadi kolom langsung kalkulator utama; jarak/kecepatan dapat dipakai pada bantuan untuk membentuk waktu siklus total.'),
            T(['Parameter','Satuan / batas form','Arti dan cara menentukan'],[
                ['Model Dump Truck','Katalog / Input alat sendiri','Pilih unit aktual; kapasitas bak nominal mengikuti model. Periksa payload kendaraan dan volume muatan yang aman.'],
                ['Kapasitas bak (V)','m³; >0','Volume material yang dibawa per siklus. Isi kapasitas yang digunakan, bukan hanya volume geometris bila payload membatasi.'],
                ['Waktu siklus total (CT)','menit; >0','Gabungan muat, perjalanan bermuatan, bongkar, perjalanan kosong, manuver/antrean yang relevan. Gunakan pengamatan atau bantuan hitung.'],
                ['Efisiensi kerja (E)','Rasio; 0<E≤1','Faktor efisiensi menurut kondisi operasi; bantuan menyediakan kategori referensi.'],
                ['Jam kerja per hari (H)','jam; 0<H≤24','Jam operasi harian yang direncanakan.']
            ]),
            F('Q = (Kapasitas × 60 × E) / Waktu siklus (menit);  Qharian = Q × H'),
            H('Bantu Hitung waktu siklus'),
            P('Bantuan dapat menghitung waktu muat dari volume muatan LCM dan produktivitas efektif pemuat, atau siklus dari jarak angkut (km), kecepatan bermuatan/kosong (km/jam), waktu muat (menit), serta waktu lain untuk bongkar/manuver/antrean (menit). Panel kecepatan rencana meminta kondisi medan untuk arah bermuatan dan kosong terpisah; pilih kecepatan positif yang tidak melebihi nilai maksimum referensi. Hasil bantuan baru diterapkan setelah Gunakan Hasil. Hindari memasukkan antrean dua kali sebagai waktu lain dan sebagai faktor efisiensi.'),
            F('Waktu muat (menit) = 60 × volume muatan LCM / produktivitas pemuat LCM/jam. Siklus = waktu muat + 60L/vbermuatan + 60L/vkosong + waktu lain.'),
            N('Kapasitas dan siklus harus merujuk basis volume yang konsisten. Dump Truck memakai satuan m³ per siklus; basis LCM lazim untuk muatan lepas. Bantuan tidak mengambil produktivitas loader/excavator secara otomatis.')
        ]},
        { id: 'guide-loader', title: 'Produktivitas Wheel Loader', blocks: [
            P('Fungsi: mengestimasi volume pemuatan per jam dan per hari. Siapkan model, kapasitas bucket, kondisi material/penumpahan, waktu siklus, efisiensi, dan jam kerja.'),
            T(['Parameter','Satuan / batas form','Arti dan cara menentukan'],[
                ['Model Wheel Loader','Katalog / Input alat sendiri','Pilih model aktual; kapasitas bucket katalog mengikuti model.'],
                ['Kapasitas bucket','m³; >0','Kapasitas bucket yang digunakan menurut spesifikasi attachment.'],
                ['Bucket fill factor','Rasio; >0 sampai 1,1','Keterisian bucket relatif kapasitas nominal. Pilih rentang kondisi material/penumpahan pada bantuan, bukan angka universal.'],
                ['Waktu siklus','detik; >0','Waktu muat, angkut pendek, buang, dan kembali. Gunakan pengamatan atau bantuan siklus jika pola perjalanan jauh relevan.'],
                ['Efisiensi kerja','Rasio; 0<E≤1','Pilih sesuai kondisi operasi dan kategori referensi yang tersedia.'],
                ['Jam kerja per hari','jam; 0<H≤24','Jadwal operasi harian.']
            ]),
            F('Q = (V × FF × 3600 × E) / CT;  Qharian = Q × H'),
            P('Bantuan siklus perjalanan jauh meminta jarak, kecepatan maju/kembali, dan waktu tetap Z (menit). Bantuan kecepatan Wheel Loader menampilkan rentang menurut kondisi lintasan; pengguna memilih nilai dalam rentang, tidak mengambil nilai tengah otomatis. Hasil diterapkan secara eksplisit melalui Gunakan Hasil.'),
            N('Hasil Wheel Loader dinyatakan LCM. Tabel referensi dan asumsi bantuan adalah pedoman perencanaan; nilai lapangan dan konfigurasi bucket perlu diperiksa.')
        ]},
        { id: 'guide-grader', title: 'Produktivitas Motor Grader', blocks: [
            P('Fungsi: menghitung kapasitas volume material yang diratakan per jam dan per hari dari luasan efektif, jumlah lintasan, serta tebal lapisan lepas.'),
            T(['Parameter','Satuan / batas form','Arti dan cara menentukan'],[
                ['Model Motor Grader','Katalog / Input alat sendiri','Pilih model untuk identifikasi. Panjang blade nominal katalog menjadi acuan bantuan lebar efektif.'],
                ['Lebar efektif blade (L)','m; >0','Lebar kerja efektif setelah memperhitungkan sudut blade. Gunakan bantuan Tabel A.15 (pilih panjang nominal dan sudut 45°/60°) atau input hasil ukur/perencanaan.'],
                ['Kecepatan grading (V)','km/jam; >0','Kecepatan kerja sesuai aktivitas. Bantuan menampilkan pilihan aktivitas dan rentang; tentukan nilai aktual di dalam rentang.'],
                ['Efisiensi kerja (E)','Rasio; 0<E≤1','Kategori bantuan tersedia untuk perbaikan/perataan, pemindahan, grading, atau penggalian.'],
                ['Jumlah lintasan (N)','lintasan; bilangan bulat ≥1','Jumlah perjalanan kerja pada area yang sama. Bantuan menampilkan rentang perataan; sesuaikan metode lapangan.'],
                ['Tebal lapisan material lepas (T)','m; >0','Tebal material LCM yang dikerjakan. Samakan dengan volume basis LCM.'],
                ['Jam kerja per hari (H)','jam; 0<H≤24','Jadwal operasi harian.']
            ]),
            F('Q = (L × V × 1000 × E / N) × T;  Qharian = Q × H'),
            N('Contoh ilustrasi: L=3 m, V=4 km/jam, E=0,8, N=2, T=0,15 m menghasilkan 720 m³/jam LCM; pada 8 jam hasil aritmetisnya 5.760 m³/hari. Rumus aplikasi belum mengurangi overlap antarjalur atau waktu manuver secara eksplisit; pilih asumsi dengan cermat.')
        ]},
        { id: 'guide-dozer', title: 'Produktivitas Bulldozer', blocks: [
            P('Fungsi: mengestimasi volume material yang didorong per jam dan per hari. Siapkan model, kapasitas blade, karakteristik material, waktu siklus dorong, efisiensi dan jam kerja.'),
            T(['Parameter','Satuan / batas form','Arti dan cara menentukan'],[
                ['Model Bulldozer','Katalog / Input alat sendiri','Pilih model katalog atau alat sendiri.'],
                ['Kapasitas blade nominal (Vb)','m³; >0','Kapasitas blade sesuai spesifikasi/model dan konfigurasi yang dipakai. Form memberi nilai awal 4,5 m³; pastikan sesuai unit aktual.'],
                ['Blade fill factor (FF)','Rasio; >0 sampai 1,1','Faktor keterisian blade menurut kondisi material; bantuan menampilkan kelas kesulitan.'],
                ['Waktu siklus (CT)','detik; >0','Waktu dorong maju dan kembali. Bantuan memakai jarak, kecepatan maju/mundur, dan pilihan transmisi Direct Drive (Z 0,10 menit) atau Torque Converter (Z 0,05 menit).'],
                ['Efisiensi kerja (E)','Rasio; 0<E≤1','Pilih berdasarkan kategori operasi pada bantuan referensi.'],
                ['Jam kerja per hari (H)','jam; 0<H≤24','Jadwal kerja rencana.']
            ]),
            F('Q = (Vb × FF × 3600 × E) / CT;  Qharian = Q × H'),
            N('Rumus utama belum menerapkan faktor kemiringan Fm secara eksplisit dan menggunakan asumsi Fm=1 (datar, 0%). Jika lintasan tidak datar, hasil perlu ditinjau dan asumsi ini dicatat.')
        ]},
        { id: 'guide-compactor', title: 'Produktivitas Compactor / Roller', blocks: [
            P('Fungsi: mengestimasi kapasitas pemadatan berdasarkan lebar efektif, kecepatan, lintasan, dan tebal akhir lapisan padat. Basis hasil adalah CCM.'),
            T(['Parameter','Satuan / batas form','Arti dan cara menentukan'],[
                ['Model Compactor','Katalog / Input alat sendiri','Pilih unit untuk identifikasi; bantuan overlap meminta jenis pemadat.'],
                ['Lebar efektif setelah overlap (L)','m; >0','Lebar kerja bersih. Gunakan Bantu Hitung Tabel A.25: pilih jenis alat dan lebar nominal drum/roda, atau masukkan hasil pengukuran manual.'],
                ['Kecepatan pemadatan (V)','km/jam; >0','Kecepatan aktual sesuai jenis pemadat. Bantuan menyajikan rentang menurut vibrating roller besar/kecil atau soil compactor.'],
                ['Efisiensi kerja (E)','Rasio; 0<E≤1','Faktor kondisi operasi; berdasarkan kondisi aktual/referensi.'],
                ['Jumlah lintasan (N)','lintasan; bilangan bulat ≥1','Jumlah pass. Bantuan memberi rentang menurut road roller, tire roller, vibrating roller/soil compactor, macadam, atau tandem.'],
                ['Tebal akhir setelah pemadatan (T)','m; >0','Tebal lapisan CCM setelah dipadatkan, bukan tebal lepas. Verifikasi terhadap spesifikasi pekerjaan dan hasil uji lapangan.'],
                ['Jam kerja per hari (H)','jam; 0<H≤24','Jadwal operasi harian.']
            ]),
            F('Q = (L × V × 1000 × E / N) × T;  Qharian = Q × H'),
            N('Contoh ilustrasi: L=2,4 m, V=3 km/jam, E=0,8, N=4, T=0,2 m menghasilkan 288 m³/jam CCM. Pada H=8 jam, hasil 2.304 m³/hari CCM. Tebal bukan nilai yang dipilih otomatis dari tabel; verifikasi desain lapisan.')
        ]},
        { id: 'guide-combination', title: 'Produktivitas Kombinasi Alat', blocks: [
            P('Halaman kombinasi menampilkan beberapa kalkulator produktivitas Mandiri secara bersamaan. Masing-masing alat tetap dihitung independen dengan rumus kalkulatornya; halaman ini bukan model simulasi antrean atau pemadanan waktu siklus antaralat.'),
            S(['Centang jenis alat yang ingin ditampilkan (minimal satu), lalu tekan Tampilkan Kalkulator.','Isi parameter pada setiap alat dengan petunjuk di bagian produktivitas alat.','Tekan Hitung Ulang pada kalkulator yang ingin diperbarui. Bandingkan produktivitas hanya setelah basis serta pekerjaan yang dilayani disamakan.','Perbarui kombinasi untuk mengganti kalkulator di layar. Kalkulator yang tidak ditampilkan tetap mempertahankan input tersimpan.']),
            N('Penyimpanan kombinasi menggunakan kunci Mandiri tersendiri. Jangan menjumlahkan produktivitas alat berbeda secara langsung bila alat bekerja pada fungsi atau basis volume yang tidak sama.')
        ]},
        { id: 'guide-recommendation', title: 'Rekomendasi alat', blocks: [
            P('Rekomendasi membantu menyaring opsi awal alat dari jenis pekerjaan dan material. Halaman tidak meminta satuan volume atau tarif; jika dibuka dari Proyek Aktif, target produktivitas proyek ditampilkan dari BCM ÷ (target hari × jam kerja per hari).'),
            T(['Input / tindakan','Penjelasan'],[
                ['Jenis Pekerjaan','Pilih salah satu kategori pekerjaan yang tersedia. Pilihan menentukan opsi dan alasan rekomendasi.'],
                ['Jenis Material','Pilih tanah biasa, lempung, berpasir, keras, atau batuan. Material memengaruhi catatan pertimbangan.'],
                ['Tampilkan Opsi Alat','Menampilkan jenis alat rekomendasi, alasan, catatan material, dan target produktivitas jika tersedia dari proyek.'],
                ['Gunakan Rekomendasi','Mengisi checklist rekomendasi; pengguna masih dapat mengubah pilihan.'],
                ['Simpan Pilihan Alat','Menyimpan pilihan ke proyek hanya dalam alur Proyek Aktif. Pada mode Mandiri, opsi hanya ditampilkan dan tidak disimpan ke proyek.']
            ]),
            S(['Pilih pekerjaan dan material lalu tekan Tampilkan Opsi Alat.','Baca alasan dan catatan material; tekan Gunakan Rekomendasi bila ingin menyalin checklist.','Tinjau dan ubah checklist sesuai lingkup aktual. Di Proyek Aktif tekan Simpan Pilihan Alat.','Lanjutkan ke produktivitas dan estimasi; rekomendasi tidak otomatis menentukan model, produktivitas, jumlah unit, biaya, atau kelayakan akhir.']),
            N('Rekomendasi adalah opsi awal berbasis pemetaan aplikasi. Validasi kelas alat, kapasitas, akses, kondisi material, jarak kerja, keselamatan, dan spesifikasi sebelum digunakan.')
        ]},
        { id: 'guide-estimate', title: 'Estimasi unit, durasi, dan biaya', blocks: [
            P('Terdapat mode Estimasi Mandiri dan Estimasi Proyek Aktif. Mandiri memberi input volume, produktivitas, tarif, dan dua mode penentuan unit. Alur proyek memakai hasil produktivitas tersimpan per alat serta volume/basis kerja proyek.'),
            H('Estimasi Mandiri: kolom input'),
            T(['Kolom','Satuan','Makna'],[
                ['Jam Kerja per Hari','jam; 0<H≤24','Jam operasi harian yang dipakai mengubah jam menjadi hari kerja.'],
                ['Mode Perhitungan','Target Durasi / Jumlah Unit','Target Durasi menghitung kebutuhan unit dibulatkan ke atas. Jumlah Unit menghitung durasi dengan unit yang ditentukan pengguna.'],
                ['Pilih Alat','1–6 jenis','Pilih jenis alat; setiap alat dihitung independen dan tidak dijumlahkan sebagai kapasitas proyek tunggal.'],
                ['Nama / Model Alat','teks opsional','Label untuk mengenali unit.'],
                ['Volume Pekerjaan','m³','Volume yang harus ditangani oleh alat tersebut.'],
                ['Basis Volume','BCM, LCM, CCM','Kondisi material untuk volume dan produktivitas. Aplikasi tidak mengonversi volume otomatis saat basis diganti.'],
                ['Produktivitas per Unit','m³/jam','Hasil kalkulator produktivitas atau nilai yang diisi manual.'],
                ['Biaya Operasional per Unit','Rp/jam','Tarif operasional per unit; nol diizinkan. Pastikan komponen biaya yang dihitung sesuai definisi tarif internal.'],
                ['Target Durasi','hari','Wajib pada mode target; hasil unit dibulatkan ke atas.'],
                ['Jumlah Unit','unit bulat ≥1','Wajib pada mode jumlah unit.']
            ]),
            F('Produktivitas harian/unit = produktivitas per jam × jam/hari. Unit target = ceil(volume ÷ (produktivitas harian/unit × target hari)). Durasi jam = volume ÷ (produktivitas/jam × unit). Biaya = durasi jam × unit × tarif/unit/jam.'),
            H('Estimasi Proyek Aktif'),
            P('Isiannya mengacu ke volume dan target/jam kerja proyek; daftar alat serta produktivitas berasal dari kalkulator Produktivitas proyek. Untuk setiap alat, pengguna meninjau basis volume dan mengisi/menentukan volume pekerjaan, jumlah unit atau target sesuai komponen yang tersedia, serta biaya operasi per jam per unit. Tekan Hitung Estimasi untuk menyimpan snapshot. Simulasi memakai snapshot ini sebagai basis.'),
            S(['Sebelum menghitung, selesaikan kalkulator produktivitas untuk alat yang dipakai.','Pilih alat dan pastikan basis produktivitas cocok dengan volume pekerjaan. Pilihan LCM/CCM pada estimasi bukan konversi otomatis.','Isi jumlah unit dan biaya operasi per unit per jam sesuai data rencana. Periksa jam kerja dan target proyek.','Tekan Hitung Estimasi. Tinjau produktivitas total per jam, durasi jam/hari, biaya per jam total, dan total biaya.','Jika input produktivitas/volume/unit berubah setelah estimasi, hitung kembali sebelum membuka simulasi.']),
            N('Contoh ilustrasi Mandiri: volume 10.000 m³, produktivitas 100 m³/jam/unit, 8 jam/hari, target 5 hari → kebutuhan teoritis 2,5 unit sehingga dipakai 3 unit. Durasi model aplikasi tetap dihitung dari unit bulat: sekitar 4,17 hari; biaya bergantung tarif yang dimasukkan. Ini bukan asumsi penjadwalan beberapa jenis alat secara paralel.')
        ]},
        { id: 'guide-fleet', title: 'Simulasi Armada', blocks: [
            P('Simulasi Armada membutuhkan estimasi Proyek Aktif yang mutakhir. Sistem menggunakan daftar alat, jumlah dasar, produktivitas per unit, volume, durasi, biaya, target hari, dan jam kerja. Jika estimasi acuan berubah, hitung estimasi lagi sebelum memakai hasil simulasi.'),
            T(['Skenario','Konfigurasi awal','Cara membandingkan'],[
                ['Dasar','Menggunakan jumlah unit dasar dari estimasi; jumlahnya tidak diubah pada kartu dasar.','Menjadi acuan durasi dan biaya.'],
                ['Hemat','Alternatif pengurangan unit relatif terhadap dasar, sekurangnya 1 unit per alat.','Periksa penghematan biaya bersama konsekuensi durasi dan target.'],
                ['Cepat','Alternatif penambahan unit relatif terhadap dasar.','Periksa pemendekan durasi terhadap penambahan biaya/unit.']
            ]),
            S(['Buka Simulasi Armada setelah estimasi proyek dihitung. Periksa ringkasan target, unit dasar, biaya dasar, dan status data.','Tinjau jumlah unit tiap alat pada kartu Dasar, Hemat, dan Cepat. Sesuaikan unit alternatif dengan bilangan bulat positif.','Tekan Hitung Semua Skenario. Bandingkan total unit, biaya, durasi alat terlama, serta indikator target.','Pilih skenario pada daftar pilihan, lalu tekan Simpan Skenario Terpilih. Visualisasi opsional dapat dibuka setelah hasil dihitung.','Tinjau Smart Insights bila tersedia; rasio kapasitas alat adalah indikator potensial, bukan efisiensi/utilisasi aktual.']),
            N('“Durasi alat terlama” adalah maksimum durasi per alat pada skenario, bukan selalu jadwal proyek total. Ketergantungan urutan pekerjaan, antrean, mobilisasi, dan kerja paralel perlu dimodelkan atau ditetapkan terpisah. Hemat tidak selalu termurah bila jam/durasi dan biaya berubah.')
        ]},
        { id: 'guide-analysis', title: 'Analisis & Laporan', blocks: [
            P('Halaman ini membaca hasil tersimpan dari Proyek Aktif. Tekan Perbarui/Lihat Analisis untuk memuat ringkasan. Hasil pada halaman ini tidak menggantikan langkah Hitung Volume, Hitung Ulang Produktivitas, Hitung Estimasi, atau Hitung Semua Skenario.'),
            T(['Bagian laporan','Cara membaca'],[
                ['Identitas dan ringkasan','Nama/ID/lokasi/status proyek serta ringkasan hasil yang tersedia.'],
                ['Volume','BCM, LCM, CCM dan faktor/sumber yang tercatat. Periksa basis dan sumber parameternya.'],
                ['Produktivitas','Produktivitas alat dan basis yang tersimpan; cocokkan dengan kebutuhan pekerjaan.'],
                ['Estimasi','Daftar alat yang benar-benar ada pada hasil estimasi aktif: model, unit, volume, produktivitas, durasi dan biaya.'],
                ['Simulasi/perbandingan','Konfigurasi Dasar, Hemat, Cepat, skenario terpilih, unit, biaya, dan durasi bila hasilnya tersedia.'],
                ['Smart Insights / analisis otomatis','Penjelasan berbasis hasil yang dapat dipakai sebagai petunjuk meninjau kapasitas; bukan pengganti verifikasi teknis.'],
                ['Status tidak mutakhir','Estimasi/simulasi yang acuan inputnya berubah tidak ditampilkan sebagai hasil terbaru atau diberi peringatan. Hitung ulang pada modul asal.']
            ]),
            S(['Pastikan proyek yang dipilih benar.','Baca identitas, status hasil, satuan volume dan model/unit alat.','Bandingkan nilai ringkasan terhadap hasil modul sumber.','Gunakan Ekspor Excel atau Unduh Laporan PDF untuk dokumentasi; jika belum ada hasil, lengkapi dan hitung dahulu modul terkait.'])
        ]},
        { id: 'guide-export', title: 'Ekspor Excel dan PDF', blocks: [
            H('Ekspor Excel'),
            S(['Pada halaman hasil yang memiliki tombol Ekspor Excel, tekan tombol tersebut. Jika muncul pesan hasil belum tersedia/tidak mutakhir, kembali ke modul sumber dan hitung ulang.','Buka workbook. Sheet dipisahkan berdasarkan identitas, ringkasan, volume, produktivitas, estimasi, atau simulasi sesuai cakupan ekspor.','Sel input dibedakan warna dari sel formula/hasil. Ubah input hanya pada salinan kerja dan jangan menghapus formula yang menghubungkan sheet. Periksa satuan pada kolom keterangan.','Formula Excel aktif memperbarui hasil yang disusun workbook ketika input berubah; ini tidak menulis ulang ke localStorage atau proyek EXCABASE. Simpan salinan workbook di Excel untuk mempertahankan perubahan.']),
            P('Workbook Analisis & Laporan mengambil daftar alat dari project.results.estimate.equipment yang dianggap terkini. Sheet perhitungan alat dibuat untuk alat yang tercantum pada estimasi tersebut, bukan seluruh katalog atau kalkulator tersimpan. Simulasi menyajikan skenario terpilih dan alternatif pada sheet perbandingan armada; produktivitas alat dikelompokkan pada sheet bersama sesuai versi ekspor.'),
            H('Ekspor PDF'),
            S(['Pada halaman Analisis & Laporan, tekan Unduh Laporan PDF. PDF dibuat dari data tersimpan Proyek Aktif.','Periksa sampul, identitas dan ringkasan, bab perencanaan yang datanya tersedia, analisis/evaluasi, kesimpulan, serta lampiran rumus/waktu hitung.','Gunakan PDF sebagai laporan rekam hasil dan bahan tinjauan. Pastikan nilai, status, sumber faktor, asumsi, satuan, dan tanggal sesuai proyek sebelum dibagikan.']),
            N('Ekspor tidak menjalankan ulang metode perhitungan EXCABASE. Formula aktif Excel ditujukan untuk menguji perubahan input dalam workbook; hasil yang diedit di Excel tidak otomatis kembali ke aplikasi. PDF merupakan dokumen snapshot dan tidak berubah saat dibuka.')
        ]},
        { id: 'guide-catalog', title: 'Katalog dan perbandingan alat', blocks: [
            P('Katalog menyediakan referensi tipe, merek/model, dan spesifikasi yang digunakan sebagai pilihan pada kalkulator. Pilih tipe alat, buka model atau detailnya, lalu tinjau kapasitas sebelum dipakai. Kapasitas katalog dapat mengisi parameter produktivitas model terpilih.'),
            P('Perbandingan Alat meminta dua pilihan yang tersedia, kemudian menampilkan spesifikasi yang dapat dibandingkan dan kesimpulan ringkas. Gunakan perbandingan sebagai pemeriksaan referensi: kapasitas nominal saja belum menentukan produktivitas aktual atau biaya.'),
            N('Jika memilih Input alat sendiri, masukkan data yang benar-benar sesuai unit/attachment di lapangan. Katalog bukan basis data harga operasi dan tidak dapat menggantikan pemeriksaan spesifikasi pabrikan.')
        ]},
        { id: 'guide-settings', title: 'Penyimpanan, status proyek, dan catatan penggunaan', blocks: [
            P('EXCABASE menggunakan penyimpanan lokal browser untuk daftar proyek, proyek aktif, dan input/hasil kalkulator. Beberapa kalkulator Mandiri memakai kunci penyimpanan yang terpisah dari Proyek Aktif. Data lokal tidak otomatis tersedia di browser/perangkat lain.'),
            L(['Jangan menghapus data situs/browser bila masih memerlukan proyek yang tersimpan.','Sebelum mengubah input, catat hasil yang ingin dipertahankan atau ekspor dokumen.','Status hasil tidak mutakhir berarti snapshot tidak lagi cocok dengan input/acuan baru; hitung ulang dari sumbernya.','Gunakan satuan dan basis volume yang sama pada input yang dibandingkan.','Referensi bantuan faktor/parameter adalah panduan perencanaan; tulis sumber dan asumsi, lalu validasi dengan pengamatan, spesifikasi, atau pengujian lapangan.']),
            P('Untuk memulai panduan dari halaman mana pun yang menggunakan navigasi utama, tekan Panduan di header. Daftar isi hanya berpindah antarbagian panduan; tutup modal untuk kembali ke halaman yang sedang dibuka.')
        ]}
    ];

    function makeGuide() {
        if (document.getElementById('excabaseUserGuide')) return;
        const pageHeader = document.querySelector('.sidebar-shell-header');
        if (!pageHeader) return;
        const profile = pageHeader.querySelector(':scope > .profile');
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'excabase-guide-trigger';
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.setAttribute('aria-controls', 'excabaseUserGuide');
        trigger.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M12 7.5C10.4 5.9 8.3 5 6 5H3v14h3c2.3 0 4.4.9 6 2.5m0-14C13.6 5.9 15.7 5 18 5h3v14h-3c-2.3 0-4.4.9-6 2.5m0-14v14"/></svg><span>Panduan</span>';
        if (profile) {
            const actions = document.createElement('div');
            actions.className = 'excabase-header-actions';
            pageHeader.insertBefore(actions, profile);
            actions.append(trigger, profile);
        } else {
            pageHeader.append(trigger);
        }

        const overlay = document.createElement('div');
        overlay.className = 'excabase-guide-overlay';
        overlay.id = 'excabaseUserGuide';
        overlay.hidden = true;
        overlay.innerHTML = '<section class="excabase-guide-dialog" role="dialog" aria-modal="true" aria-labelledby="excabaseGuideTitle" tabindex="-1"><header class="excabase-guide-head"><div><span class="excabase-guide-kicker">PUSAT BANTUAN EXCABASE</span><h2 id="excabaseGuideTitle">Panduan Penggunaan</h2><p>Petunjuk ringkas untuk menggunakan modul dan alur perencanaan.</p></div><button type="button" class="excabase-guide-close" aria-label="Tutup panduan"><span aria-hidden="true">×</span></button></header><div class="excabase-guide-body"><nav class="excabase-guide-nav" aria-label="Daftar topik panduan"></nav><main class="excabase-guide-content"></main></div><footer class="excabase-guide-foot"><span>EXCABASE · Heavy Equipment Management</span><button type="button" class="excabase-guide-done">Tutup panduan</button></footer></section>';
        document.body.append(overlay);
        const nav = overlay.querySelector('.excabase-guide-nav');
        const content = overlay.querySelector('.excabase-guide-content');
        guideSections.forEach(section => {
            const link = document.createElement('a');
            link.href = '#' + section.id;
            link.textContent = section.title;
            nav.append(link);
            const article = document.createElement('article');
            article.className = 'excabase-guide-section';
            article.id = section.id;
            const heading = document.createElement('h3'); heading.textContent = section.title;
            article.append(heading);
            section.blocks.forEach(block => {
                let node;
                if (block.type === 'p' || block.type === 'note') {
                    node = document.createElement(block.type === 'note' ? 'aside' : 'p');
                    if (block.type === 'note') node.className = 'excabase-guide-note';
                    node.textContent = block.text;
                } else if (block.type === 'h') {
                    node = document.createElement('h4'); node.textContent = block.text;
                } else if (block.type === 'formula') {
                    node = document.createElement('pre'); node.className = 'excabase-guide-formula'; node.textContent = block.text;
                } else if (block.type === 'list' || block.type === 'steps') {
                    node = document.createElement(block.type === 'steps' ? 'ol' : 'ul');
                    block.items.forEach(text => { const item = document.createElement('li'); item.textContent = text; node.append(item); });
                } else if (block.type === 'table') {
                    const wrapper = document.createElement('div'); wrapper.className = 'excabase-guide-table-wrap';
                    const table = document.createElement('table');
                    const thead = document.createElement('thead'); const headRow = document.createElement('tr');
                    block.headers.forEach(text => { const cell = document.createElement('th'); cell.scope = 'col'; cell.textContent = text; headRow.append(cell); });
                    thead.append(headRow); table.append(thead);
                    const tbody = document.createElement('tbody');
                    block.rows.forEach(row => { const tr = document.createElement('tr'); row.forEach(text => { const cell = document.createElement('td'); cell.textContent = text; tr.append(cell); }); tbody.append(tr); });
                    table.append(tbody); wrapper.append(table); node = wrapper;
                }
                if (node) article.append(node);
            });
            content.append(article);
        });

        const closeButtons = overlay.querySelectorAll('.excabase-guide-close, .excabase-guide-done');
        let priorFocus = null;
        function close() { overlay.hidden = true; document.body.classList.remove('excabase-guide-open'); priorFocus?.focus(); }
        function open() { priorFocus = document.activeElement; overlay.hidden = false; document.body.classList.add('excabase-guide-open'); overlay.querySelector('.excabase-guide-dialog').focus(); }
        trigger.addEventListener('click', open);
        closeButtons.forEach(button => button.addEventListener('click', close));
        overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
        overlay.addEventListener('click', event => {
            const link = event.target.closest('.excabase-guide-nav a');
            if (link) { event.preventDefault(); overlay.querySelector(link.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        });
        document.addEventListener('keydown', event => {
            if (overlay.hidden) return;
            if (event.key === 'Escape') { event.preventDefault(); close(); return; }
            if (event.key !== 'Tab') return;
            const items = [...overlay.querySelectorAll('button, a[href]')].filter(item => item.getClientRects().length);
            const dialog = overlay.querySelector('.excabase-guide-dialog');
            if (event.shiftKey && (document.activeElement === dialog || document.activeElement === items[0])) { event.preventDefault(); items.at(-1)?.focus(); }
            else if (!event.shiftKey && (document.activeElement === dialog || document.activeElement === items.at(-1))) { event.preventDefault(); items[0]?.focus(); }
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', makeGuide, { once: true });
    else makeGuide();
})();

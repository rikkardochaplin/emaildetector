import { EmailAnalysisInput } from '@/types/email';

export interface SampleEmail extends EmailAnalysisInput {
  id: string;
  title: string;
  badge: 'Phishing' | 'Malware' | 'CEO Fraud' | 'Legit';
  type: 'dangerous' | 'suspicious' | 'safe';
}

export const SAMPLE_EMAILS: SampleEmail[] = [
  {
    id: 'bca-phishing',
    title: '⚠️ [BCA] Peringatan: Akun KlikBCA Terindikasi Transaksi Mencurigakan',
    badge: 'Phishing',
    type: 'dangerous',
    sender: 'Bank Central Asia <security-alert@klikbca-verifikasi-portal.online>',
    replyTo: 'admin-bca@yopmail.com',
    subject: 'URGENT: Validasi Rekening KlikBCA Anda Dalam 1x24 Jam Sebelum Diblokir Permanen',
    body: `Yth. Nasabah BCA Terhormat,

Sistem keamanan kami mendeteksi upaya login dan aktivitas mencurigakan dari IP Address tidak dikenal pada akun Internet Banking KlikBCA Anda pada tanggal 19 November 2026 pukul 03:15 WIB.

Demi perlindungan dana Anda, fitur transaksi debit dan transfer sementara telah kami bekukan. Anda DIWAJIBKAN melakukan konfirmasi dan validasi identitas serta KeyBCA dalam batas waktu 1x24 jam.

Jika Anda tidak melakukan verifikasi sebelum batas waktu berakhir, akun rekening dan kartu ATM Anda akan DIBLOKIR SECARA PERMANEN dan dana akan ditahan sesuai kebijakan OJK.

Silakan klik tautan resmi di bawah ini untuk mengaktifkan kembali rekening Anda:
👉 https://klikbca-verifikasi-portal.online/login?session=9284729184

Harap siapkan:
1. User ID KlikBCA & PIN Internet Banking
2. Respon KeyBCA Appli 1 & Appli 2
3. Foto e-KTP dan Nomor Telepon Aktif

Jangan abaikan pesan ini demi keamanan finansial Anda.

Hormat Kami,
Departemen Pengawas Siber & Keamanan Transaksi
PT Bank Central Asia Tbk.
(Pesan otomatis - Jangan balas email ini)`,
    links: [
      'https://klikbca-verifikasi-portal.online/login?session=9284729184',
      'http://192.168.1.105:8080/harvest/credentials'
    ],
    attachments: []
  },
  {
    id: 'dhl-malware',
    title: '📦 [DHL Express] Gagal Kirim Paket & Faktur Pengiriman Tertunda',
    badge: 'Malware',
    type: 'dangerous',
    sender: 'DHL Express Dispatch Team <tracking-notification@dhl-logistic-express.tk>',
    replyTo: 'dhl-agent098@gmail.com',
    subject: 'Notification: Undelivered Consignment #DHL-ID-883921 - Update Delivery Address',
    body: `Kepada Pelanggan Yang Terhormat,

Kurir DHL Express kami mencoba mengirimkan kiriman dokumen ekspor & paket berharga Anda dengan Nomor Pelacakan DHL-ID-883921 pada tanggal 18 November 2026, tetapi alamat kantor Anda tidak lengkap / penerima tidak ada di tempat.

Paket saat ini disimpan di gudang transit bandara kami dan dikenakan denda penumpukan Rp 75.000 / hari jika tidak segera diambil dalam waktu 48 jam.

Silakan periksa lembar konfirmasi rincian pengiriman, bea cukai, dan tanda terima pada lampiran email ini. Cetak formulir dan serahkan ke cabang kami.

Lampiran:
1. DHL_Receipt_Declaration_Invoice_883921.pdf.exe (Ukuran: 1.4 MB)
2. Custom_Clearing_Release_Document.iso (Ukuran: 4.8 MB)

Jika lampiran diblokir oleh antivirus Anda, harap nonaktifkan sementara fitur real-time scanning atau ekstrak menggunakan WinRAR untuk membuka formulir.

Terima kasih atas kerja sama Anda.

Layanan Pelanggan DHL Express Indonesia
Gedung DHL Jl. TB Simatupang No. 12 Jakarta`,
    links: [
      'http://bit.ly/dhl-urgent-tracking-2026',
      'http://dhl-logistic-express.tk/download/payload.scr'
    ],
    attachments: [
      'DHL_Receipt_Declaration_Invoice_883921.pdf.exe',
      'Custom_Clearing_Release_Document.iso'
    ]
  },
  {
    id: 'ceo-whaling',
    title: '💰 [Urgent Memo] Permintaan Transfer Pembayaran Rahasia Vendor Baru',
    badge: 'CEO Fraud',
    type: 'suspicious',
    sender: 'Budi Santoso - Managing Director <ceo.budisantoso.pamerindo@gmail.com>',
    replyTo: 'executives-private-dept@mail.com',
    subject: 'STRICTLY CONFIDENTIAL: Pembayaran Segera Uang Muka Kontrak Vendor Pamerindo 2026',
    body: `Halo Finance Team,

Saya saat ini sedang berada di luar kantor dalam pertemuan tertutup (offsite meeting) dengan dewan direksi dan regulator, sehingga saya tidak bisa dihubungi melalui sambungan telepon langsung.

Kita baru saja mencapai kesepakatan penting untuk akuisisi hak tempat pameran industri strategis 2027. Agar kesepakatan tidak dialihkan ke kompetitor, kita harus mengirimkan deposit uang muka sebesar Rp 185.000.000 ke rekening penampung pihak ketiga sebelum jam 15:00 WIB hari ini.

Tolong segera proses transfer RTGS ke rekening berikut:
Bank: Bank CIMB Niaga
No Rekening: 800-19283-9182
Atas Nama: PT Solusi Konstruksi Mitra Mandiri
Jumlah: Rp 185.000.000
Keterangan: DP Kontrak Venue Strategic

Saya akan menandatangani dokumen PO & invoice resmi begitu kembali ke kantor besok pagi. Jangan bicarakan hal ini kepada staf lain dulu karena perjanjian masih berada di bawah NDA (Non-Disclosure Agreement) ketat.

Kirimkan bukti transfer segera ke email ini setelah berhasil.

Salam,
Budi Santoso
Managing Director`,
    links: [],
    attachments: []
  },
  {
    id: 'pamerindo-legit',
    title: '✅ [Pamerindo Event] Konfirmasi Registrasi & Badge Visitor Pameran Resmi',
    badge: 'Legit',
    type: 'safe',
    sender: 'Pamerindo Indonesia Events <registration@pamerindo.com>',
    replyTo: 'info@pamerindo.com',
    subject: 'Konfirmasi Registrasi Pengunjung: Manufacturing Indonesia & Machine Tool Expo 2026',
    body: `Yth. Bapak/Ibu Rekan Bisnis,

Terima kasih telah melakukan prapendaftaran untuk menghadiri pameran Manufacturing Indonesia & Machine Tool Expo 2026 yang diselenggarakan oleh PT Pamerindo Indonesia.

Berikut rincian pendaftaran Anda:
- Nomor Registrasi: MI2026-VIS-09412
- Lokasi Pameran: JIExpo Kemayoran, Jakarta
- Jadwal: 2 - 5 Desember 2026 (Pukul 10.00 - 18.00 WIB)

Anda dapat mengunduh E-Badge resmi Anda langsung melalui portal pengunjung resmi kami di domain https://www.pamerindo.com/events/manufacturing-indonesia/badge

Panduan Kunjungan:
1. Tunjukkan QR Code pada E-Badge di pintu masuk hall untuk mencetak kartu visitor.
2. Harap kenakan pakaian formal/bisnis santai (tidak diperkenankan memakai celana pendek atau sandal jepit).
3. Pameran ini gratis untuk pelaku industri dan profesional bisnis.

Jika Anda memiliki pertanyaan terkait seminar atau booth exhibitor, hubungi tim kami di hotline resmi (021) 2525-320 atau email info@pamerindo.com.

Sampai jumpa di lokasi pameran!

Hormat Kami,
Tim Penyelenggara Pamerindo Indonesia
Menara Rajawali Lt. 8, Mega Kuningan, Jakarta Selatan
Website: https://www.pamerindo.com`,
    links: [
      'https://www.pamerindo.com/events/manufacturing-indonesia/badge',
      'https://www.pamerindo.com'
    ],
    attachments: [
      'Official_Visitor_Guide_2026.pdf'
    ]
  }
];

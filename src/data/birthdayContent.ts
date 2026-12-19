export interface GalleryPhotoItem {
  id: string;
  title: string;
  dateLabel: string;
  caption: string;
  story: string;
  /** Replace with path like '/assets/photos/photo-1.jpg' when real photos are ready */
  imageUrl?: string;
  tintColor: string;
}

export interface LittleThingCard {
  id: string;
  category: 'Kesukaan' | 'Kebiasaan' | 'Hal Kecil Unik' | 'Karakter' | 'Detail Personal';
  title: string;
  placeholderNote: string;
  accentColor: string;
}

export interface MemoryTrailStop {
  id: string;
  order: number;
  landmark: string;
  title: string;
  narrative: string;
}

export interface BirthdayLetterContent {
  greeting: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}

export interface BirthdayVideoConfig {
  /** Place your MP4 video in public/assets/videos/birthday-surprise.mp4 */
  src: string;
  title: string;
  helperNote: string;
}

export const GALLERY_PHOTOS: GalleryPhotoItem[] = [
  {
    id: 'photo-1',
    title: 'Foto Kita #1',
    dateLabel: 'Belum ada tanggal',
    caption: '[BUTUH CERITA DARI SAYA — Caption foto #1]',
    story: '[BUTUH CERITA DARI SAYA] Tambahin foto asli ke public/assets/photos/ lalu tulis cerita singkat di balik foto pertama ini.',
    tintColor: '#FFD6E7',
  },
  {
    id: 'photo-2',
    title: 'Foto Kita #2',
    dateLabel: 'Belum ada tanggal',
    caption: '[BUTUH CERITA DARI SAYA — Caption foto #2]',
    story: '[BUTUH CERITA DARI SAYA] Cerita singkat di balik foto kedua. Bagian ini sengaja nunggu cerita aslimu.',
    tintColor: '#BFE8CF',
  },
  {
    id: 'photo-3',
    title: 'Foto Kita #3',
    dateLabel: 'Belum ada tanggal',
    caption: '[BUTUH CERITA DARI SAYA — Caption foto #3]',
    story: '[BUTUH CERITA DARI SAYA] Tulis detail kecil tentang hari pas foto ini diambil.',
    tintColor: '#CDEBFF',
  },
  {
    id: 'photo-4',
    title: 'Foto Kita #4',
    dateLabel: 'Belum ada tanggal',
    caption: '[BUTUH CERITA DARI SAYA — Caption foto #4]',
    story: '[BUTUH CERITA DARI SAYA] Catatan singkat kenapa foto ini selalu bikin kangen.',
    tintColor: '#FFE8A3',
  },
  {
    id: 'photo-5',
    title: 'Foto Kita #5',
    dateLabel: 'Belum ada tanggal',
    caption: '[BUTUH CERITA DARI SAYA — Caption foto #5]',
    story: '[BUTUH CERITA DARI SAYA] Cerita lucu atau hangat pas momen ini kejadian.',
    tintColor: '#DCD6FF',
  },
  {
    id: 'photo-6',
    title: 'Foto Kita #6',
    dateLabel: 'Belum ada tanggal',
    caption: '[BUTUH CERITA DARI SAYA — Caption foto #6]',
    story: '[BUTUH CERITA DARI SAYA] Foto favorit Dirra beserta cerita di baliknya.',
    tintColor: '#FFD6E7',
  },
  {
    id: 'photo-7',
    title: 'Foto Kita #7',
    dateLabel: 'Belum ada tanggal',
    caption: '[BUTUH CERITA DARI SAYA — Caption foto #7]',
    story: '[BUTUH CERITA DARI SAYA] Cerita singkat untuk momen spesial ketujuh.',
    tintColor: '#BFE8CF',
  },
  {
    id: 'photo-8',
    title: 'Foto Kita #8',
    dateLabel: 'Belum ada tanggal',
    caption: '[BUTUH CERITA DARI SAYA — Caption foto #8]',
    story: '[BUTUH CERITA DARI SAYA] Penutup galeri polaroid dengan foto & pesanmu sendiri.',
    tintColor: '#FFE8A3',
  },
];

export const LITTLE_THINGS_CARDS: LittleThingCard[] = [
  {
    id: 'lt-1',
    category: 'Kesukaan',
    title: 'Yang Paling Dirra Suka',
    placeholderNote: '[BUTUH CERITA DARI SAYA] Isi dengan minuman, makanan, warna, atau hal kesukaan Dirra yang beneran.',
    accentColor: '#FFD6E7',
  },
  {
    id: 'lt-2',
    category: 'Kebiasaan',
    title: 'Kebiasaan Kecil Dirra',
    placeholderNote: '[BUTUH CERITA DARI SAYA] Isi dengan kebiasaan khas Dirra yang sering kamu perhatiin.',
    accentColor: '#BFE8CF',
  },
  {
    id: 'lt-3',
    category: 'Hal Kecil Unik',
    title: 'Hal Unik yang Cuma Aku Tahu',
    placeholderNote: '[BUTUH CERITA DARI SAYA] Isi dengan hal kecil unik tentang Dirra.',
    accentColor: '#FFE8A3',
  },
  {
    id: 'lt-4',
    category: 'Karakter',
    title: 'Yang Aku Suka Dari Sifat Dirra',
    placeholderNote: '[BUTUH CERITA DARI SAYA] Isi dengan sifat Dirra yang paling bikin kamu nyaman.',
    accentColor: '#DCD6FF',
  },
  {
    id: 'lt-5',
    category: 'Detail Personal',
    title: 'Catatan Kecil Tentang Dirra',
    placeholderNote: '[BUTUH CERITA DARI SAYA] Isi dengan detail personal atau inside joke kalian berdua.',
    accentColor: '#CDEBFF',
  },
  {
    id: 'lt-6',
    category: 'Kesukaan',
    title: 'Penyelamat Mood Dirra',
    placeholderNote: '[BUTUH CERITA DARI SAYA] Isi dengan hal sederhana yang biasanya langsung bikin mood Dirra balik lagi.',
    accentColor: '#FFD6E7',
  },
];

export const MEMORY_TRAIL_STOPS: MemoryTrailStop[] = [
  {
    id: 'trail-1',
    order: 1,
    landmark: '🌳 Pohon Pertama',
    title: 'Awal Mula Kita',
    narrative:
      '[BUTUH CERITA DARI SAYA — Bab 1] Tulis cerita awal mula kenal atau momen pertama yang paling keinget sama Dirra.',
  },
  {
    id: 'trail-2',
    order: 2,
    landmark: '🪑 Bangku Taman',
    title: 'Obrolan Kita',
    narrative:
      '[BUTUH CERITA DARI SAYA — Bab 2] Ceritain obrolan santai atau hal-hal receh yang sering kalian ketawain bareng.',
  },
  {
    id: 'trail-3',
    order: 3,
    landmark: '🌉 Jembatan Kecil',
    title: 'Lewatin Bareng-bareng',
    narrative:
      '[BUTUH CERITA DARI SAYA — Bab 3] Ceritain momen pas kalian saling nemenin atau ngelewatin hari bareng.',
  },
  {
    id: 'trail-4',
    order: 4,
    landmark: '🌸 Taman Bunga',
    title: 'Hal Baik yang Numbuh',
    narrative:
      '[BUTUH CERITA DARI SAYA — Bab 4] Tulis hal-hal baik yang kamu rasain sejak ada Dirra, dengan bahasamu sendiri.',
  },
  {
    id: 'trail-5',
    order: 5,
    landmark: '✨ Ujung Jalur',
    title: 'Menuju Kastil Ulang Tahun',
    narrative:
      '[BUTUH CERITA DARI SAYA — Bab 5] Pesan pengantar singkat sebelum Dirra masuk ke Birthday Castle.',
  },
];

export const BIRTHDAY_LETTER: BirthdayLetterContent = {
  greeting: 'Buat Sayang,',
  paragraphs: [
    '[BUTUH CERITA DARI SAYA — Paragraf 1] Selamat ulang tahun ya, Sayang. Tulis pembukaan surat pakai suaramu sendiri di sini.',
    '[BUTUH CERITA DARI SAYA — Paragraf 2] Ceritain rasa syukur, kenangan favorit, atau hal sederhana yang paling kamu hargai dari Sayang.',
    '[BUTUH CERITA DARI SAYA — Paragraf 3] Tulis doa dan harapanmu buat Sayang ke depannya.',
  ],
  closing: 'Sekali lagi, selamat ulang tahun ya, Sayang.',
  signature: 'Dari aku yang bikin dunia kecil ini buat kamu ♡',
};

export const BIRTHDAY_VIDEO: BirthdayVideoConfig = {
  src: '/assets/videos/birthday-surprise.mp4',
  title: 'Video Kejutan Buat Dirra',
  helperNote:
    'Masukin file video MP4 ke public/assets/videos/birthday-surprise.mp4 supaya videonya bisa langsung diputar di sini ya.',
};

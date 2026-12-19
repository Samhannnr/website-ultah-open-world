import type { LocationId, WorldLocationMeta } from '../types/game';

export const WORLD_PALETTE = {
  softPink: '#FFD6E7',
  lavender: '#DCD6FF',
  cream: '#FFF8ED',
  babyBlue: '#CDEBFF',
  mintGreen: '#BFE8CF',
  darkPlum: '#493B59',
  softYellow: '#FFE8A3',
} as const;

export const PROJECT_META = {
  title: "Dirra's Little World",
  tagline: 'A little world, made just for you.',
  recipientName: 'Dirra Fatirrahmah Nur Hijjah A K A Suyunk aa',
  characterName: 'Dirra',
} as const;

export const LOCATION_ORDER: LocationId[] = [
  'welcome_garden',
  'memory_gallery',
  'little_things_house',
  'memory_trail',
  'birthday_castle',
];

export const WORLD_LOCATIONS: WorldLocationMeta[] = [
  {
    id: 'welcome_garden',
    name: 'Welcome Garden',
    order: 1,
    description: 'Taman awal yang adem, penuh bunga dan hewan-hewan kecil.',
    missionText: 'Baca papan sambutan di tengah taman dulu, ya.',
  },
  {
    id: 'memory_gallery',
    name: 'Memory Gallery',
    order: 2,
    description: 'Kumpulan foto polaroid dan cerita kecil kita.',
    missionText: 'Lihat semua foto yang ada di galeri.',
  },
  {
    id: 'little_things_house',
    name: 'Little Things House',
    order: 3,
    description: 'Rumah kecil isi catatan ringan tentang hal-hal kecil yang aku perhatiin dari kamu.',
    missionText: 'Buka semua catatan tempel di papan.',
  },
  {
    id: 'memory_trail',
    name: 'Memory Trail',
    order: 4,
    description: 'Jalur cerita yang nyimpan beberapa potongan kenangan.',
    missionText: 'Buka semua titik cerita di jalur ini.',
  },
  {
    id: 'birthday_castle',
    name: 'Birthday Castle',
    order: 5,
    description: 'Kastil ulang tahun — ada surat, kue, sama kejutan kecil buat kamu.',
    missionText: 'Buka suratnya dan tiup lilin ulang tahunnya!',
  },
];

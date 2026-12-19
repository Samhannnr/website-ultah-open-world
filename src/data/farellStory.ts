import type { CinematicDialogueLine, FarellInteractionId } from '../types/game';

/**
 * Editable story script for the first Gazebo Cinematic Meeting between Dirra and Farell.
 * Modify dialog text, speakers, emotions, or camera focus here without touching scene logic.
 */
export const GAZEBO_CINEMATIC_LINES: CinematicDialogueLine[] = [
  {
    id: 'gz-1',
    speaker: 'Dirra',
    text: 'Hmmm... tempat ini bagus banget, ya.',
    emotion: 'calm',
    cameraFocus: 'dirra',
  },
  {
    id: 'gz-2',
    speaker: 'Dirra',
    text: 'Banyak bunga, banyak hewan lucu...',
    emotion: 'happy',
    cameraFocus: 'dirra',
  },
  {
    id: 'gz-3',
    speaker: 'Dirra',
    text: 'Tapi kok sepi, ya?',
    emotion: 'thinking',
    cameraFocus: 'dirra',
  },
  {
    id: 'gz-4',
    speaker: 'Dirra',
    text: 'Kayaknya bakal lebih seru kalau ada seseorang yang bisa diajak ngobrol di sini.',
    emotion: 'thinking',
    cameraFocus: 'dirra',
  },
  {
    id: 'gz-5',
    speaker: 'Narasi',
    text: '*Terdengar langkah kaki.*',
    emotion: 'calm',
    cameraFocus: 'farell_approach',
    sfx: 'footsteps',
  },
  {
    id: 'gz-6',
    speaker: 'Farell',
    text: 'Loh, ternyata ada yang lagi bengong sendirian.',
    emotion: 'talk',
    cameraFocus: 'both',
  },
  {
    id: 'gz-7',
    speaker: 'Dirra',
    text: 'Eh?! Kamu siapa?',
    emotion: 'surprised',
    cameraFocus: 'both',
  },
  {
    id: 'gz-8',
    speaker: 'Farell',
    text: 'Hehe, akhirnya ketemu juga.',
    emotion: 'happy',
    cameraFocus: 'both',
  },
  {
    id: 'gz-9',
    speaker: 'Dirra',
    text: 'Kok bisa ada di sini?',
    emotion: 'thinking',
    cameraFocus: 'both',
  },
  {
    id: 'gz-10',
    speaker: 'Farell',
    text: 'Aku datang buat nemenin kamu.',
    emotion: 'talk',
    cameraFocus: 'both',
  },
  {
    id: 'gz-11',
    speaker: 'Dirra',
    text: 'Jadi sekarang aku punya teman?',
    emotion: 'happy',
    cameraFocus: 'both',
  },
  {
    id: 'gz-12',
    speaker: 'Farell',
    text: 'Ya dong. Masa dunia sebagus ini kamu jelajahi sendirian?',
    emotion: 'happy',
    cameraFocus: 'both',
    sfx: 'chime',
  },
];

export interface FarellInteractionMeta {
  id: FarellInteractionId;
  label: string;
  icon: string;
  description: string;
  farellReaction: string;
  toastText: string;
}

export const FARELL_INTERACTIONS: FarellInteractionMeta[] = [
  {
    id: 'chat',
    label: 'Mengobrol',
    icon: '💬',
    description: 'Ngobrol santai aja di taman.',
    farellReaction: 'Ngobrol berdua gini bikin betah lama-lama di sini~',
    toastText: 'Kamu sama Farell ngobrol santai sambil nikmatin angin taman 💬',
  },
  {
    id: 'give_flower',
    label: 'Kasih Bunga Pastel',
    icon: '🌸',
    description: 'Ada bunga kecil yang sengaja disiapin buat kamu.',
    farellReaction: 'Ini bunga buat kamu, Sayang. Jangan senyum-senyum gitu ah 🌸',
    toastText: 'Farell ngasih bunga pastel buat kamu! Udah disimpen ya 🌸✨',
  },
  {
    id: 'sit_together',
    label: 'Duduk Bersama',
    icon: '🪑',
    description: 'Cari bangku atau gazebo terdekat buat duduk bareng.',
    farellReaction: 'Duduk bareng gini adem banget, ya.',
    toastText: 'Duduk berdua dulu sambil lihatin taman~ (Gerak / tekan E buat berdiri) 🪑',
  },
  {
    id: 'high_five',
    label: 'High-Five',
    icon: '🙌',
    description: 'Tos dulu dong!',
    farellReaction: 'Tos! Kompak banget kita 🙌',
    toastText: 'Tos! Semangat terus ya jalan-jalannya 🙌✨',
  },
  {
    id: 'take_photo',
    label: 'Foto Bersama',
    icon: '📷',
    description: 'Jepret foto polaroid berdua buat kenangan.',
    farellReaction: 'Sini deketan, aku rangkul~ 📷',
    toastText: 'Cekrek! Momen berdua udah ketangkep kamera 📷♥',
  },
  {
    id: 'dance',
    label: 'Menari',
    icon: '🎶',
    description: 'Goyang-goyang santai ngikutin musik.',
    farellReaction: 'Ayo ikut goyang dikit, masa diem aja! ♪',
    toastText: 'Joget santai berdua di tengah taman! 🎶✨',
  },
];

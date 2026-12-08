// The 28 Arabic letters, in order, mapped to their recorded audio files.
// Clips are short single-name recordings (MIT-licensed set).
export const LETTERS = [
  { id: 1,  ch: 'ا', slug: 'Alif',     file: 'alif.mp3' },
  { id: 2,  ch: 'ب', slug: 'Baa',      file: 'baa.mp3' },
  { id: 3,  ch: 'ت', slug: 'Taa',      file: 'taa.mp3' },
  { id: 4,  ch: 'ث', slug: 'Thaa',     file: 'thaa.mp3' },
  { id: 5,  ch: 'ج', slug: 'Jeem',     file: 'jiim.mp3' },
  { id: 6,  ch: 'ح', slug: 'Haa',      file: "haa'.mp3" },
  { id: 7,  ch: 'خ', slug: 'Khaa',     file: 'khaa.mp3' },
  { id: 8,  ch: 'د', slug: 'Daal',     file: 'daal.mp3' },
  { id: 9,  ch: 'ذ', slug: 'Dhaal',    file: 'thaal.mp3' },
  { id: 10, ch: 'ر', slug: 'Raa',      file: 'raa.mp3' },
  { id: 11, ch: 'ز', slug: 'Zay',      file: 'zaay.mp3' },
  { id: 12, ch: 'س', slug: 'Seen',     file: 'siin.mp3' },
  { id: 13, ch: 'ش', slug: 'Sheen',    file: 'shiin.mp3' },
  { id: 14, ch: 'ص', slug: 'Saad',     file: 'saad.mp3' },
  { id: 15, ch: 'ض', slug: 'Daad',     file: 'daad.mp3' },
  { id: 16, ch: 'ط', slug: 'TaaHeavy', file: "taa'.mp3" },
  { id: 17, ch: 'ظ', slug: 'Zaa',      file: "thaa'.mp3" },
  { id: 18, ch: 'ع', slug: 'Ayn',      file: 'ayn.mp3' },
  { id: 19, ch: 'غ', slug: 'Ghayn',    file: 'ghayn.mp3' },
  { id: 20, ch: 'ف', slug: 'Faa',      file: 'faa.mp3' },
  { id: 21, ch: 'ق', slug: 'Qaaf',     file: 'qaaf.mp3' },
  { id: 22, ch: 'ك', slug: 'Kaaf',     file: 'kaaf.mp3' },
  { id: 23, ch: 'ل', slug: 'Laam',     file: 'laam.mp3' },
  { id: 24, ch: 'م', slug: 'Meem',     file: 'miim.mp3' },
  { id: 25, ch: 'ن', slug: 'Noon',     file: 'nuun.mp3' },
  { id: 26, ch: 'ه', slug: 'HaaLight', file: 'haa.mp3' },
  { id: 27, ch: 'و', slug: 'Waaw',     file: 'waaw.mp3' },
  { id: 28, ch: 'ي', slug: 'Yaa',      file: 'yaa.mp3' },
];

export const letterById = (id) => LETTERS.find((l) => l.id === id);

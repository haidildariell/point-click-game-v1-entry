// scene.js — data adegan, hotspot, dan state permainan.
// Satu adegan padat: interior mercusuar saat senja, penjaga Maren di tengah.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Hotspot: lingkaran klik di atas objek adegan.
export const HOTSPOTS = [
  {
    id: 'telescope',
    label: 'Teleskop Kuningan',
    x: 205, y: 330, r: 78,
    hint: 'Teleskop tua peninggalan ayah Maren.',
  },
  {
    id: 'chest',
    label: 'Peti Laut Terkunci',
    x: 1020, y: 470, r: 95,
    hint: 'Peti kayu laut. Gemboknya berkarat.',
  },
  {
    id: 'lantern',
    label: 'Lentera Mercusuar',
    x: 640, y: 185, r: 85,
    hint: 'Lentera besar. Sumbu kering, butuh minyak.',
  },
];

export const ITEMS = [
  { id: 'key', name: 'Kunci Berkarat', color: '#c9a227', shape: 'key' },
  { id: 'oil', name: 'Kaleng Minyak', color: '#7fb069', shape: 'can' },
];

export function freshState() {
  return {
    chestOpen: false,
    lanternLit: false,
    won: false,
    selectedItem: null,      // 'key' | 'oil' | null
    keyUsed: false,
    oilUsed: false,
    dialogue: 'Senja terakhir sebelum badai. Maren menatap laut — lentera harus menyala malam ini.',
    speaker: 'Maren',
    hovered: null,           // hotspot id atau null
    clicks: 0,
    startedAt: 0,
  };
}

// Dialog per aksi. Mengembalikan teks + nama pembicara.
export function dialogueFor(state, target) {
  if (target === 'telescope') {
    return {
      speaker: 'Maren',
      text: 'Melalui teleskop, Maren melihat awan badai mendekat. "Malam ini laut takkan ampun. Lentera harus menyala."',
    };
  }
  if (target === 'chest') {
    if (!state.chestOpen) {
      if (!state.keyUsed) {
        return {
          speaker: 'Maren',
          text: 'Peti itu terkunci rapat. Gemboknya berkarat — kunci berkarat di saku Maren mungkin pas.',
        };
      }
      return {
        speaker: 'Maren',
        text: 'Di dalam peti: sumbu lentera cadangan dan catatan ayah. "Jaga apinya, Nak. Api itu janji kita pada kapal-kapal."',
      };
    }
    return {
      speaker: 'Maren',
      text: 'Peti sudah terbuka. Sumbu cadangan sudah di tangan Maren.',
    };
  }
  if (target === 'lantern') {
    if (state.won) {
      return {
        speaker: 'Narasi',
        text: 'Cahaya lentera berputar menembus senja. Kapal-kapal di kejauhan aman malam ini.',
      };
    }
    if (!state.chestOpen) {
      return {
        speaker: 'Maren',
        text: 'Lentera itu dingin. Sumbu di dalamnya kering — Maren harus membuka peti dulu dan menyiapkan sumbu baru.',
      };
    }
    if (!state.oilUsed) {
      return {
        speaker: 'Maren',
        text: 'Sumbu baru terpasang. Sekarang lentera butuh minyak — kaleng minyak di tas Maren sudah siap.',
      };
    }
    return {
      speaker: 'Maren',
      text: 'Minyak mengalir, sumbu basah. Satu korek api lagi dan malam ini mercusuar akan hidup.',
    };
  }
  return { speaker: 'Maren', text: state.dialogue };
}

// Terapkan aksi klik pada hotspot. Mengembalikan true bila state berubah.
export function applyHotspot(state, id) {
  state.clicks += 1;
  const line = dialogueFor(state, id);
  state.dialogue = line.text;
  state.speaker = line.speaker;

  if (id === 'chest' && !state.chestOpen) {
    // Kunci berkarat selalu tersedia di inventory; klik peti memakainya.
    state.chestOpen = true;
    state.keyUsed = true;
    state.dialogue = 'Klik! Kunci berkarat itu ternyata pas. Peti terbuka — di dalamnya sumbu lentera cadangan dan catatan ayah Maren.';
    return true;
  }
  if (id === 'lantern' && state.chestOpen && !state.oilUsed) {
    state.oilUsed = true;
    state.dialogue = 'Minyak dituang ke lentera, sumbu basah berkilau. Maren menyalakan korek — dan cahaya pertama menyala.';
    state.lanternLit = true;
    state.won = true;
    return true;
  }
  return false;
}

// Klik pada slot inventory: pilih / batal pilih item.
export function applyInventoryClick(state, itemId) {
  state.clicks += 1;
  if (state.selectedItem === itemId) {
    state.selectedItem = null;
    state.dialogue = 'Maren menyimpan kembali barang itu.';
    state.speaker = 'Maren';
    return false;
  }
  state.selectedItem = itemId;
  if (itemId === 'key') {
    state.dialogue = state.chestOpen
      ? 'Kunci berkarat — tugasnya sudah selesai, peti sudah terbuka.'
      : 'Kunci berkarat. Berat, dingin, dan mungkin pas untuk gembok peti laut itu.';
  } else {
    state.dialogue = state.lanternLit
      ? 'Kaleng minyak — sudah kosong, tapi lentera sudah menyala.'
      : 'Kaleng minyak. Cukup untuk satu malam penuh cahaya.';
  }
  state.speaker = 'Maren';
  return false;
}

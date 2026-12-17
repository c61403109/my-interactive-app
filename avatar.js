/* =====================================================================
 * 【個人頭像與換裝商店 AvatarModule】
 * 支援 10 大分類、超過 70 種豐富造型：
 * 節慶套裝、髮型款式、髮色、膚色、眼睛、嘴巴、眼鏡臉飾、帽子頭飾、服裝外套、背飾配件。
 * ===================================================================== */
const AvatarModule = {
  STORAGE_KEY: 'amy_star_avatar_v1',

  CATEGORIES: [
    { id: 'festival', label: '🎉 節慶套裝', desc: '一鍵變身節慶與新奇主題套裝！' },
    { id: 'hairStyle', label: '✂️ 髮型款式', desc: '自由挑選短髮、雙馬尾、丸子頭等髮型！' },
    { id: 'hair', label: '💇 髮色', desc: '挑選專屬髮色，展現獨一無二的風格！' },
    { id: 'skin', label: '🎨 膚色', desc: '調整娃娃的可愛膚色！' },
    { id: 'eyes', label: '👀 眼睛', desc: '星星眼、笑笑眼、眨眼超有戲！' },
    { id: 'mouth', label: '👄 嘴巴', desc: '微笑、吐舌、貓咪嘴隨你換！' },
    { id: 'faceAcc', label: '👓 眼鏡臉飾', desc: '加上眼鏡、墨鏡或星星貼紙更可愛！' },
    { id: 'hat', label: '🧢 帽子頭飾', desc: '搭配可愛帽子、動物耳與魔法皇冠！' },
    { id: 'outfit', label: '👕 服裝外套', desc: '換上你最喜歡的繪本日常衣服！' },
    { id: 'acc', label: '🎒 背飾配件', desc: '翅膀、書包、噴射器與魔法道具！' }
  ],

  ITEMS: [
    // ==================== 🎉 節慶套裝（10 款） ====================
    { id: 'fest_none', cat: 'festival', name: '日常穿搭', icon: '😊', price: 0 },
    { id: 'fest_mage', cat: 'festival', name: '星星魔法師', icon: '🧙', price: 8, color: '#4F46E5' },
    { id: 'fest_astro', cat: 'festival', name: '太空探險家', icon: '👨‍🚀', price: 10, color: '#E2E8F0' },
    { id: 'fest_santa', cat: 'festival', name: '聖誕老公公', icon: '🎅', price: 12, color: '#DC2626' },
    { id: 'fest_pumpkin', cat: 'festival', name: '萬聖小南瓜', icon: '🎃', price: 10, color: '#EA580C' },
    { id: 'fest_cny', cat: 'festival', name: '新春拜年裝', icon: '🧧', price: 12, color: '#B91C1C' },
    { id: 'fest_dragon', cat: 'festival', name: '端午龍舟裝', icon: '🐉', price: 10, color: '#059669' },
    { id: 'fest_moon', cat: 'festival', name: '中秋兔兔裝', icon: '🐇', price: 10, color: '#FBCFE8' },
    { id: 'fest_sakura', cat: 'festival', name: '櫻花浴衣', icon: '🌸', price: 12, color: '#F472B6' },
    { id: 'fest_hero', cat: 'festival', name: '超能小英雄', icon: '🦸', price: 15, color: '#2563EB' },

    // ==================== ✂️ 髮型款式（6 款，全部免費） ====================
    { id: 'hs_short', cat: 'hairStyle', name: '元氣短髮', icon: '👦', price: 0 },
    { id: 'hs_twin', cat: 'hairStyle', name: '可愛雙馬尾', icon: '👧', price: 0 },
    { id: 'hs_bob', cat: 'hairStyle', name: '學生波波頭', icon: '💇', price: 0 },
    { id: 'hs_spiky', cat: 'hairStyle', name: '帥氣刺蝟頭', icon: '⚡', price: 0 },
    { id: 'hs_long', cat: 'hairStyle', name: '溫柔長捲髮', icon: '🌊', price: 0 },
    { id: 'hs_bun', cat: 'hairStyle', name: '高高丸子頭', icon: '🍡', price: 0 },

    // ==================== 💇 髮色（10 款） ====================
    { id: 'hair_brown', cat: 'hair', name: '栗子棕', icon: '🌰', price: 0, color: '#6B4226' },
    { id: 'hair_black', cat: 'hair', name: '星空黑', icon: '🌑', price: 0, color: '#1E1B2E' },
    { id: 'hair_gold', cat: 'hair', name: '蜂蜜金', icon: '🍯', price: 5, color: '#D97706' },
    { id: 'hair_pink', cat: 'hair', name: '草莓粉', icon: '🍓', price: 6, color: '#EC4899' },
    { id: 'hair_blue', cat: 'hair', name: '天空藍', icon: '☁️', price: 6, color: '#0284C7' },
    { id: 'hair_mint', cat: 'hair', name: '薄荷綠', icon: '🍃', price: 6, color: '#10B981' },
    { id: 'hair_purple', cat: 'hair', name: '夢幻紫', icon: '🍇', price: 8, color: '#7C3AED' },
    { id: 'hair_orange', cat: 'hair', name: '珊瑚橘', icon: '🍊', price: 6, color: '#F97316' },
    { id: 'hair_silver', cat: 'hair', name: '雪花銀', icon: '❄️', price: 8, color: '#94A3B8' },
    { id: 'hair_red', cat: 'hair', name: '蘋果紅', icon: '❤️', price: 6, color: '#DC2626' },

    // ==================== 🎨 膚色（4 款，全部免費） ====================
    { id: 'skin_fair', cat: 'skin', name: '白皙粉肌', icon: '🏻', price: 0, color: '#FFE8D6' },
    { id: 'skin_warm', cat: 'skin', name: '暖陽自然肌', icon: '🏼', price: 0, color: '#F5CBA7' },
    { id: 'skin_tan', cat: 'skin', name: '健康小麥肌', icon: '🏽', price: 0, color: '#D4A373' },
    { id: 'skin_elf', cat: 'skin', name: '精靈薄荷肌', icon: '🧚', price: 0, color: '#CCFBF1' },

    // ==================== 👀 眼睛（6 款，全部免費） ====================
    { id: 'eye_round', cat: 'eyes', name: '圓圓大眼', icon: '👀', price: 0 },
    { id: 'eye_smile', cat: 'eyes', name: '笑笑彎眼', icon: '😊', price: 0 },
    { id: 'eye_star', cat: 'eyes', name: '閃亮星星眼', icon: '🤩', price: 0 },
    { id: 'eye_wink', cat: 'eyes', name: '調皮眨眼', icon: '😉', price: 0 },
    { id: 'eye_heart', cat: 'eyes', name: '愛心電眼', icon: '😍', price: 0 },
    { id: 'eye_dot', cat: 'eyes', name: '呆萌豆豆眼', icon: '😐', price: 0 },

    // ==================== 👄 嘴巴（6 款，全部免費） ====================
    { id: 'm_smile', cat: 'mouth', name: '開心微笑', icon: '🙂', price: 0 },
    { id: 'm_laugh', cat: 'mouth', name: '元氣大笑', icon: '😄', price: 0 },
    { id: 'm_cat', cat: 'mouth', name: '貓咪嘟嘴', icon: '🐱', price: 0 },
    { id: 'm_tongue', cat: 'mouth', name: '調皮吐舌', icon: '😛', price: 0 },
    { id: 'm_o', cat: 'mouth', name: '驚喜 O 嘴', icon: '😮', price: 0 },
    { id: 'm_shy', cat: 'mouth', name: '害羞小嘴', icon: '☺️', price: 0 },

    // ==================== 👓 眼鏡臉飾（6 款，全部免費） ====================
    { id: 'fa_none', cat: 'faceAcc', name: '無臉飾', icon: '⬜', price: 0 },
    { id: 'fa_glasses', cat: 'faceAcc', name: '圓框眼鏡', icon: '🤓', price: 0 },
    { id: 'fa_sunglasses', cat: 'faceAcc', name: '酷炫墨鏡', icon: '😎', price: 0 },
    { id: 'fa_star', cat: 'faceAcc', name: '星星貼紙', icon: '⭐', price: 0 },
    { id: 'fa_bandaid', cat: 'faceAcc', name: '可愛創可貼', icon: '🩹', price: 0 },
    { id: 'fa_blush', cat: 'faceAcc', name: '超紅害羞臉', icon: '😳', price: 0 },

    // ==================== 🧢 帽子頭飾（10 款） ====================
    { id: 'hat_none', cat: 'hat', name: '不戴帽子', icon: '🚫', price: 0 },
    { id: 'hat_leaf', cat: 'hat', name: '皮克敏嫩葉', icon: '🌱', price: 0 },
    { id: 'hat_cap', cat: 'hat', name: '元氣鴨舌帽', icon: '🧢', price: 0 },
    { id: 'hat_crown', cat: 'hat', name: '閃耀小皇冠', icon: '👑', price: 8 },
    { id: 'hat_ribbon', cat: 'hat', name: '粉紅蝴蝶結', icon: '🎀', price: 6 },
    { id: 'hat_cat', cat: 'hat', name: '可愛貓耳', icon: '🐱', price: 8 },
    { id: 'hat_beret', cat: 'hat', name: '偵探貝雷帽', icon: '🎨', price: 8 },
    { id: 'hat_bear', cat: 'hat', name: '小熊毛帽', icon: '🐻', price: 8 },
    { id: 'hat_halo', cat: 'hat', name: '天使光環', icon: '😇', price: 10 },
    { id: 'hat_grad', cat: 'hat', name: '學士畢業帽', icon: '🎓', price: 10 },

    // ==================== 👕 服裝外套（10 款） ====================
    { id: 'out_yellow', cat: 'outfit', name: '陽光黃 T 恤', icon: '💛', price: 0, color: '#FFE600' },
    { id: 'out_blue', cat: 'outfit', name: '海洋吊帶褲', icon: '💙', price: 0, color: '#38BDF8' },
    { id: 'out_pink', cat: 'outfit', name: '莓果小洋裝', icon: '💗', price: 6, color: '#F472B6' },
    { id: 'out_green', cat: 'outfit', name: '森林探險裝', icon: '💚', price: 6, color: '#34D399' },
    { id: 'out_sailor', cat: 'outfit', name: '條紋水手服', icon: '⚓', price: 8, color: '#1D4ED8' },
    { id: 'out_dino', cat: 'outfit', name: '恐龍連身衣', icon: '🦖', price: 10, color: '#16A34A' },
    { id: 'out_galaxy', cat: 'outfit', name: '星空衛衣', icon: '🌌', price: 10, color: '#312E81' },
    { id: 'out_apron', cat: 'outfit', name: '甜心圍裙', icon: '🧁', price: 8, color: '#FB7185' },
    { id: 'out_jacket', cat: 'outfit', name: '帥氣夾克', icon: '🧥', price: 8, color: '#334155' },
    { id: 'out_hanfu', cat: 'outfit', name: '漢服小袍', icon: '🏮', price: 12, color: '#0D9488' },

    // ==================== 🎒 背飾配件（10 款） ====================
    { id: 'acc_none', cat: 'acc', name: '無背飾', icon: '⬜', price: 0 },
    { id: 'acc_bag', cat: 'acc', name: '紅色小書包', icon: '🎒', price: 0 },
    { id: 'acc_wings', cat: 'acc', name: '天使小翅膀', icon: '🪽', price: 10 },
    { id: 'acc_cape', cat: 'acc', name: '英雄披風', icon: '🧣', price: 8 },
    { id: 'acc_rainbow', cat: 'acc', name: '彩虹背包', icon: '🌈', price: 10 },
    { id: 'acc_wand', cat: 'acc', name: '星星魔法杖', icon: '🪄', price: 8 },
    { id: 'acc_balloon', cat: 'acc', name: '派對氣球串', icon: '🎈', price: 8 },
    { id: 'acc_guitar', cat: 'acc', name: '搖滾吉他', icon: '🎸', price: 10 },
    { id: 'acc_shell', cat: 'acc', name: '龜仙小背殼', icon: '🐢', price: 8 },
    { id: 'acc_rocket', cat: 'acc', name: '火箭噴射器', icon: '🚀', price: 12 }
  ],

  state: {
    name: '小花繪本娃娃',
    stars: 10,
    trophies: 0,
    gender: 'girl',
    equipped: {
      festival: 'fest_none',
      hairStyle: 'hs_twin',
      skin: 'skin_fair',
      eyes: 'eye_round',
      mouth: 'm_smile',
      faceAcc: 'fa_none',
      hat: 'hat_leaf',
      outfit: 'out_yellow',
      acc: 'acc_bag',
      hair: 'hair_brown'
    },
    owned: [
      'fest_none',
      'hs_short', 'hs_twin', 'hs_bob', 'hs_spiky', 'hs_long', 'hs_bun',
      'skin_fair', 'skin_warm', 'skin_tan', 'skin_elf',
      'eye_round', 'eye_smile', 'eye_star', 'eye_wink', 'eye_heart', 'eye_dot',
      'm_smile', 'm_laugh', 'm_cat', 'm_tongue', 'm_o', 'm_shy',
      'fa_none', 'fa_glasses', 'fa_sunglasses', 'fa_star', 'fa_bandaid', 'fa_blush',
      'hat_none', 'hat_cap', 'hat_leaf',
      'out_yellow', 'out_blue',
      'acc_none', 'acc_bag',
      'hair_brown', 'hair_black'
    ]
  },

  load() {
    try {
      const raw = SafeStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.state = {
          ...this.state,
          ...parsed,
          equipped: { ...this.state.equipped, ...(parsed.equipped || {}) },
          owned: Array.from(new Set([...this.state.owned, ...(parsed.owned || [])]))
        };
      }
    } catch (e) {}
  },

  save() {
    SafeStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
  },

  isOwned(itemId) {
    return this.state.owned.includes(itemId);
  },

  buyItem(itemId) {
    const item = this.ITEMS.find(i => i.id === itemId);
    if (!item) return false;
    if (this.isOwned(itemId)) return true;
    if (this.state.stars < item.price) return false;
    this.state.stars -= item.price;
    this.state.owned.push(itemId);
    this.save();
    return true;
  },

  addRewards(stars = 0, trophies = 0) {
    this.state.stars += stars;
    this.state.trophies += trophies;
    this.save();
  },

  // 渲染可愛 SVG 繪本紙娃娃
  renderSVG(config = null, isBack = false) {
    const cfg = config || this.state;
    const eq = cfg.equipped || this.state.equipped;
    const hairObj = this.ITEMS.find(i => i.id === eq.hair) || { color: '#6B4226' };
    const hairColor = hairObj.color || '#6B4226';
    const skinObj = this.ITEMS.find(i => i.id === eq.skin) || { color: '#FFE8D6' };
    const skinColor = skinObj.color || '#FFE8D6';

    // 節慶套裝優先覆蓋衣服顏色，否則使用日常服裝顏色
    const festObj = this.ITEMS.find(i => i.id === eq.festival);
    const outObj = this.ITEMS.find(i => i.id === eq.outfit) || { color: '#FFE600' };
    const shirtColor = (festObj && festObj.id !== 'fest_none' && festObj.color) ? festObj.color : (outObj.color || '#FFE600');

    // 胸口小圖案裝飾
    let chestDeco = '';
    if (eq.festival && eq.festival !== 'fest_none' && festObj) {
      chestDeco = `<text x="80" y="132" text-anchor="middle" font-size="22">${festObj.icon}</text>`;
    } else if (eq.outfit === 'out_sailor') {
      chestDeco = `<path d="M56 106 L80 124 L104 106" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round"/>`;
    } else if (eq.outfit === 'out_blue') {
      chestDeco = `<rect x="62" y="120" width="36" height="26" rx="4" fill="#2563EB" stroke="#1E1B2E" stroke-width="2.5"/>`;
    }

    // 背飾配件
    let backAcc = '';
    if (eq.acc === 'acc_bag') {
      backAcc = `<rect x="44" y="108" width="72" height="36" rx="10" fill="#EF4444" stroke="#1E1B2E" stroke-width="3.2"/>`;
    } else if (eq.acc === 'acc_wings') {
      backAcc = `<path d="M46 112 C12 88, 12 138, 48 134 Z" fill="#FFFFFF" stroke="#1E1B2E" stroke-width="3"/><path d="M114 112 C148 88, 148 138, 112 134 Z" fill="#FFFFFF" stroke="#1E1B2E" stroke-width="3"/>`;
    } else if (eq.acc === 'acc_cape') {
      backAcc = `<path d="M52 106 L30 156 L130 156 L108 106 Z" fill="#DC2626" stroke="#1E1B2E" stroke-width="3.2"/>`;
    } else if (eq.acc === 'acc_rainbow') {
      backAcc = `<path d="M40 140 A40 40 0 0 1 120 140" fill="none" stroke="#FF4D8D" stroke-width="7"/><path d="M48 140 A32 32 0 0 1 112 140" fill="none" stroke="#FFE600" stroke-width="6"/><path d="M55 140 A25 25 0 0 1 105 140" fill="none" stroke="#10E89A" stroke-width="5"/>`;
    } else if (eq.acc === 'acc_rocket') {
      backAcc = `<rect x="36" y="106" width="16" height="36" rx="6" fill="#94A3B8" stroke="#1E1B2E" stroke-width="2.5"/><rect x="108" y="106" width="16" height="36" rx="6" fill="#94A3B8" stroke="#1E1B2E" stroke-width="2.5"/>`;
    } else if (eq.acc === 'acc_wand') {
      backAcc = `<line x1="122" y1="90" x2="140" y2="145" stroke="#92400E" stroke-width="4" stroke-linecap="round"/><text x="113" y="92" font-size="20">⭐</text>`;
    } else if (eq.acc === 'acc_balloon') {
      backAcc = `<line x1="36" y1="115" x2="26" y2="66" stroke="#1E1B2E" stroke-width="1.8"/><text x="14" y="68" font-size="24">🎈</text>`;
    } else if (eq.acc === 'acc_guitar') {
      backAcc = `<text x="112" y="138" font-size="26">🎸</text>`;
    } else if (eq.acc === 'acc_shell') {
      backAcc = `<ellipse cx="80" cy="126" rx="34" ry="22" fill="#16A34A" stroke="#1E1B2E" stroke-width="3"/>`;
    }

    // 帽子頭飾
    let hatSVG = '';
    if (eq.hat === 'hat_leaf') {
      hatSVG = `<path d="M80 38 Q80 18 96 14 Q96 32 80 38 Z" fill="#16A34A" stroke="#1E1B2E" stroke-width="2.5"/><line x1="80" y1="42" x2="80" y2="26" stroke="#166534" stroke-width="3" stroke-linecap="round"/>`;
    } else if (eq.hat === 'hat_cap') {
      hatSVG = `<path d="M46 56 C46 28, 114 28, 114 56 Z" fill="#2563EB" stroke="#1E1B2E" stroke-width="3.2"/><path d="M76 54 L122 58 L114 64 L76 60 Z" fill="#1D4ED8" stroke="#1E1B2E" stroke-width="2.5"/>`;
    } else if (eq.hat === 'hat_crown') {
      hatSVG = `<polygon points="56,42 62,18 80,32 98,18 104,42" fill="#FFE600" stroke="#1E1B2E" stroke-width="3" stroke-linejoin="round"/>`;
    } else if (eq.hat === 'hat_ribbon') {
      hatSVG = `<text x="80" y="34" text-anchor="middle" font-size="26">🎀</text>`;
    } else if (eq.hat === 'hat_cat') {
      hatSVG = `<polygon points="48,54 52,24 72,42" fill="${hairColor}" stroke="#1E1B2E" stroke-width="3"/><polygon points="112,54 108,24 88,42" fill="${hairColor}" stroke="#1E1B2E" stroke-width="3"/>`;
    } else if (eq.hat === 'hat_beret') {
      hatSVG = `<ellipse cx="80" cy="40" rx="34" ry="12" fill="#DC2626" stroke="#1E1B2E" stroke-width="3"/>`;
    } else if (eq.hat === 'hat_bear') {
      hatSVG = `<circle cx="52" cy="40" r="11" fill="#92400E" stroke="#1E1B2E" stroke-width="3"/><circle cx="108" cy="40" r="11" fill="#92400E" stroke="#1E1B2E" stroke-width="3"/>`;
    } else if (eq.hat === 'hat_halo') {
      hatSVG = `<ellipse cx="80" cy="20" rx="22" ry="6" fill="none" stroke="#FACC15" stroke-width="4.5"/>`;
    } else if (eq.hat === 'hat_grad') {
      hatSVG = `<polygon points="42,38 80,22 118,38 80,50" fill="#1E1B2E" stroke="#1E1B2E" stroke-width="2"/><line x1="112" y1="40" x2="118" y2="62" stroke="#FACC15" stroke-width="2.5"/>`;
    }

    // 髮型背景層
    const hs = eq.hairStyle || (cfg.gender === 'girl' ? 'hs_twin' : 'hs_short');
    let backHairSVG = '';
    if (hs === 'hs_twin') {
      backHairSVG = `<circle cx="42" cy="74" r="14" fill="${hairColor}" stroke="#1E1B2E" stroke-width="3"/><circle cx="118" cy="74" r="14" fill="${hairColor}" stroke="#1E1B2E" stroke-width="3"/>`;
    } else if (hs === 'hs_bob') {
      backHairSVG = `<path d="M44 68 C40 100, 46 108, 60 106 L100 106 C114 108, 120 100, 116 68 Z" fill="${hairColor}" stroke="#1E1B2E" stroke-width="3.2"/>`;
    } else if (hs === 'hs_long') {
      backHairSVG = `<path d="M42 64 C32 96, 36 128, 52 132 L108 132 C124 128, 128 96, 118 64 Z" fill="${hairColor}" stroke="#1E1B2E" stroke-width="3.2"/>`;
    } else if (hs === 'hs_bun') {
      backHairSVG = `<circle cx="80" cy="34" r="15" fill="${hairColor}" stroke="#1E1B2E" stroke-width="3.2"/>`;
    } else if (hs === 'hs_spiky') {
      backHairSVG = `<polygon points="48,58 38,42 60,46 66,28 80,42 94,28 100,46 122,42 112,58" fill="${hairColor}" stroke="#1E1B2E" stroke-width="3" stroke-linejoin="round"/>`;
    }

    // 眼睛 SVG
    let eyesSVG = '';
    const eyeType = eq.eyes || 'eye_round';
    if (eyeType === 'eye_smile') {
      eyesSVG = `<path d="M60 72 Q67 64 74 72" fill="none" stroke="#1E1B2E" stroke-width="3.2" stroke-linecap="round"/><path d="M86 72 Q93 64 100 72" fill="none" stroke="#1E1B2E" stroke-width="3.2" stroke-linecap="round"/>`;
    } else if (eyeType === 'eye_star') {
      eyesSVG = `<text x="59" y="77" font-size="15">⭐</text><text x="85" y="77" font-size="15">⭐</text>`;
    } else if (eyeType === 'eye_wink') {
      eyesSVG = `<circle cx="67" cy="72" r="4.5" fill="#1E1B2E"/><circle cx="68.5" cy="70.5" r="1.4" fill="#FFFFFF"/><path d="M86 72 Q93 66 100 72" fill="none" stroke="#1E1B2E" stroke-width="3.2" stroke-linecap="round"/>`;
    } else if (eyeType === 'eye_heart') {
      eyesSVG = `<text x="59" y="77" font-size="14">❤️</text><text x="85" y="77" font-size="14">❤️</text>`;
    } else if (eyeType === 'eye_dot') {
      eyesSVG = `<circle cx="67" cy="72" r="2.8" fill="#1E1B2E"/><circle cx="93" cy="72" r="2.8" fill="#1E1B2E"/>`;
    } else {
      eyesSVG = `<circle cx="67" cy="72" r="4.5" fill="#1E1B2E"/><circle cx="93" cy="72" r="4.5" fill="#1E1B2E"/><circle cx="68.5" cy="70.5" r="1.4" fill="#FFFFFF"/><circle cx="94.5" cy="70.5" r="1.4" fill="#FFFFFF"/>`;
    }

    // 嘴巴 SVG
    let mouthSVG = '';
    const mType = eq.mouth || 'm_smile';
    if (mType === 'm_laugh') {
      mouthSVG = `<path d="M70 82 Q80 96 90 82 Z" fill="#EF4444" stroke="#1E1B2E" stroke-width="2.5" stroke-linejoin="round"/>`;
    } else if (mType === 'm_cat') {
      mouthSVG = `<path d="M72 85 Q76 89 80 85 Q84 89 88 85" fill="none" stroke="#1E1B2E" stroke-width="2.8" stroke-linecap="round"/>`;
    } else if (mType === 'm_tongue') {
      mouthSVG = `<path d="M72 83 Q80 91 88 83" fill="none" stroke="#1E1B2E" stroke-width="2.8" stroke-linecap="round"/><path d="M77 86 Q80 94 83 86 Z" fill="#FB7185" stroke="#1E1B2E" stroke-width="1.8"/>`;
    } else if (mType === 'm_o') {
      mouthSVG = `<circle cx="80" cy="86" r="5" fill="#1E1B2E"/>`;
    } else if (mType === 'm_shy') {
      mouthSVG = `<line x1="75" y1="86" x2="85" y2="86" stroke="#1E1B2E" stroke-width="2.8" stroke-linecap="round"/>`;
    } else {
      mouthSVG = `<path d="M72 84 Q80 92 88 84" fill="none" stroke="#1E1B2E" stroke-width="3" stroke-linecap="round"/>`;
    }

    // 眼鏡與臉飾 SVG
    let faceAccSVG = '';
    if (eq.faceAcc === 'fa_glasses') {
      faceAccSVG = `<circle cx="66" cy="72" r="10" fill="none" stroke="#1E1B2E" stroke-width="2.8"/><circle cx="94" cy="72" r="10" fill="none" stroke="#1E1B2E" stroke-width="2.8"/><line x1="76" y1="72" x2="84" y2="72" stroke="#1E1B2E" stroke-width="2.8"/>`;
    } else if (eq.faceAcc === 'fa_sunglasses') {
      faceAccSVG = `<rect x="54" y="64" width="22" height="14" rx="5" fill="#1E1B2E"/><rect x="84" y="64" width="22" height="14" rx="5" fill="#1E1B2E"/><line x1="76" y1="69" x2="84" y2="69" stroke="#1E1B2E" stroke-width="3"/>`;
    } else if (eq.faceAcc === 'fa_star') {
      faceAccSVG = `<text x="98" y="84" font-size="11">⭐</text>`;
    } else if (eq.faceAcc === 'fa_bandaid') {
      faceAccSVG = `<rect x="96" y="77" width="12" height="5" rx="2" fill="#FDE68A" stroke="#1E1B2E" stroke-width="1.2" transform="rotate(-12 102 79)"/>`;
    }

    const blushOpacity = eq.faceAcc === 'fa_blush' ? '1' : '0.8';
    const blushRx = eq.faceAcc === 'fa_blush' ? '8' : '5.5';

    const faceSVG = isBack
      ? `<circle cx="80" cy="70" r="34" fill="${hairColor}" stroke="#1E1B2E" stroke-width="3.5"/>`
      : `
        <circle cx="80" cy="70" r="34" fill="${skinColor}" stroke="#1E1B2E" stroke-width="3.5"/>
        <path d="M46 66 C46 30, 114 30, 114 66 C104 50, 90 48, 80 54 C70 48, 56 50, 46 66 Z" fill="${hairColor}" stroke="#1E1B2E" stroke-width="3.2"/>
        ${eyesSVG}
        <ellipse cx="56" cy="80" rx="${blushRx}" ry="3.8" fill="#FDA4AF" opacity="${blushOpacity}"/>
        <ellipse cx="104" cy="80" rx="${blushRx}" ry="3.8" fill="#FDA4AF" opacity="${blushOpacity}"/>
        ${mouthSVG}
        ${faceAccSVG}
      `;

    return `
      <svg viewBox="0 0 160 180" class="w-full h-full">
        ${!isBack ? backAcc : ''}
        ${backHairSVG}
        <rect x="60" y="144" width="14" height="24" rx="6" fill="#334155" stroke="#1E1B2E" stroke-width="3"/>
        <rect x="86" y="144" width="14" height="24" rx="6" fill="#334155" stroke="#1E1B2E" stroke-width="3"/>
        <path d="M48 106 C48 96, 112 96, 112 106 L116 146 L44 146 Z" fill="${shirtColor}" stroke="#1E1B2E" stroke-width="3.5" stroke-linejoin="round"/>
        ${chestDeco}
        ${isBack ? backAcc : ''}
        ${faceSVG}
        ${hatSVG}
      </svg>
    `;
  }
};
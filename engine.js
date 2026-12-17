/* =====================================================================
 * 【測驗核心邏輯引擎 QuizLogicEngine】
 * 負責題庫載入與儲存、錯題本、題本匯入匯出、音效合成 (Web Audio)、
 * 語音朗讀 (TTS)、注音 HTML 轉換與動態數學 SVG 圖解渲染。
 * ===================================================================== */
const QuizLogicEngine = {
  STORAGE_CUSTOM: 'amy_star_custom_bank_v1',
  STORAGE_WRONGBOOK: 'amy_star_wrongbook_v1',
  STORAGE_BOOKLETS: 'amy_star_booklets_v1',

  customBank: [],
  wrongBook: [],
  booklets: [],
  soundOn: true,
  bgmOn: false,
  _bgmTimer: null,
  _audioCtx: null,

  init() {
    this.loadCustomBank();
    this.loadWrongBook();
    this.loadBooklets();
  },

  loadCustomBank() {
    try {
      const raw = SafeStorage.getItem(this.STORAGE_CUSTOM);
      this.customBank = raw ? JSON.parse(raw) : [];
    } catch (e) {
      this.customBank = [];
    }
  },

  saveCustomBank() {
    SafeStorage.setItem(this.STORAGE_CUSTOM, JSON.stringify(this.customBank));
  },

  loadWrongBook() {
    try {
      const raw = SafeStorage.getItem(this.STORAGE_WRONGBOOK);
      this.wrongBook = raw ? JSON.parse(raw) : [];
    } catch (e) {
      this.wrongBook = [];
    }
  },

  saveWrongBook() {
    SafeStorage.setItem(this.STORAGE_WRONGBOOK, JSON.stringify(this.wrongBook));
  },

  loadBooklets() {
    try {
      const raw = SafeStorage.getItem(this.STORAGE_BOOKLETS);
      const saved = raw ? JSON.parse(raw) : null;
      this.booklets = Array.isArray(saved) && saved.length > 0 ? saved : [...QuizDataModule.DEFAULT_BOOKLETS];
    } catch (e) {
      this.booklets = [...QuizDataModule.DEFAULT_BOOKLETS];
    }
  },

  saveBooklets() {
    SafeStorage.setItem(this.STORAGE_BOOKLETS, JSON.stringify(this.booklets));
  },

  getAllQuestions() {
    return [...QuizDataModule.DEFAULT_BANK, ...this.customBank];
  },

  shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  },

  pickQuestions({ grade, subject, difficulty, count }) {
    const all = this.getAllQuestions();
    let pool = all.filter(q => q.grade === grade && q.subject === subject && q.difficulty === difficulty);
    if (pool.length < count) {
      const sameGS = all.filter(q => q.grade === grade && q.subject === subject && !pool.includes(q));
      pool = [...pool, ...this.shuffle(sameGS)];
    }
    if (pool.length < count) {
      const sameSubj = all.filter(q => q.subject === subject && !pool.includes(q));
      pool = [...pool, ...this.shuffle(sameSubj)];
    }
    if (pool.length < count) {
      const others = all.filter(q => !pool.includes(q));
      pool = [...pool, ...this.shuffle(others)];
    }
    return this.shuffle(pool).slice(0, Math.min(count, pool.length));
  },

  addWrongQuestion(q) {
    if (!q || !q.q) return;
    const exists = this.wrongBook.some(w => w.q === q.q);
    if (!exists) {
      this.wrongBook.unshift({ ...q, addedAt: Date.now() });
      this.saveWrongBook();
    }
  },

  removeWrongQuestionByText(qText) {
    const before = this.wrongBook.length;
    this.wrongBook = this.wrongBook.filter(w => w.q !== qText);
    if (this.wrongBook.length !== before) {
      this.saveWrongBook();
      return true;
    }
    return false;
  },

  // 把中文文字轉成帶直式注音的 HTML（依賴 ZHUYIN_DICT）
  toZhuyinHTML(text, enabled) {
    const safeText = String(text || '').replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
    if (!enabled) return safeText;
    const dict = QuizDataModule.ZHUYIN_DICT || {};
    return Array.from(safeText).map(ch => {
      const zy = dict[ch];
      if (!zy) return ch;
      let tone = '';
      let isNeutral = false;
      let syms = zy;
      if (syms.startsWith('˙')) {
        isNeutral = true;
        syms = syms.slice(1);
      } else if (/[ˊˇˋ]$/.test(syms)) {
        tone = syms.slice(-1);
        syms = syms.slice(0, -1);
      }
      const symArr = Array.from(syms);
      const colHTML = symArr.map((s, idx) => {
        const mark = idx === symArr.length - 1 && tone ? `<span class="zy-tone-mark">${tone}</span>` : '';
        return `<span class="zy-sym">${s}${mark}</span>`;
      }).join('');
      const neutralHTML = isNeutral ? '<span class="zy-neutral-dot">˙</span>' : '';
      return `<span class="zy-word"><span class="zy-char">${ch}</span><span class="zy-col">${neutralHTML}${colHTML}</span></span>`;
    }).join('');
  },

  // 動態數學 SVG 圖解產生器
  renderVisualSVG(visual) {
    if (!visual) return '';
    if (visual.type === 'clock') {
      const h = Number(visual.hour) || 12;
      const m = Number(visual.minute) || 0;
      const hourAngle = ((h % 12) + m / 60) * 30;
      const minAngle = m * 6;
      const marks = Array.from({ length: 12 }).map((_, i) => {
        const ang = (i * 30) * Math.PI / 180;
        const x1 = 60 + Math.sin(ang) * 44;
        const y1 = 60 - Math.cos(ang) * 44;
        const x2 = 60 + Math.sin(ang) * 50;
        const y2 = 60 - Math.cos(ang) * 50;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1E1B2E" stroke-width="${i % 3 === 0 ? 3 : 1.8}" stroke-linecap="round"/>`;
      }).join('');
      return `
        <svg viewBox="0 0 120 120" class="w-full h-full">
          <circle cx="60" cy="60" r="54" fill="#FFFDF2" stroke="#1E1B2E" stroke-width="4"/>
          ${marks}
          <line x1="60" y1="60" x2="60" y2="30" stroke="#EF4444" stroke-width="4.5" stroke-linecap="round" transform="rotate(${hourAngle} 60 60)"/>
          <line x1="60" y1="60" x2="60" y2="18" stroke="#2563EB" stroke-width="3" stroke-linecap="round" transform="rotate(${minAngle} 60 60)"/>
          <circle cx="60" cy="60" r="4.5" fill="#1E1B2E"/>
        </svg>
      `;
    }
    if (visual.type === 'fraction') {
      const num = Math.max(0, Number(visual.num) || 1);
      const den = Math.max(1, Number(visual.den) || 4);
      let slices = '';
      for (let i = 0; i < den; i++) {
        const a1 = (i / den) * Math.PI * 2 - Math.PI / 2;
        const a2 = ((i + 1) / den) * Math.PI * 2 - Math.PI / 2;
        const x1 = 60 + Math.cos(a1) * 48;
        const y1 = 60 + Math.sin(a1) * 48;
        const x2 = 60 + Math.cos(a2) * 48;
        const y2 = 60 + Math.sin(a2) * 48;
        const large = (1 / den) > 0.5 ? 1 : 0;
        const fill = i < num ? '#FF7A00' : '#F1F5F9';
        slices += `<path d="M60 60 L${x1} ${y1} A48 48 0 ${large} 1 ${x2} ${y2} Z" fill="${fill}" stroke="#1E1B2E" stroke-width="2.5"/>`;
      }
      return `<svg viewBox="0 0 120 120" class="w-full h-full">${slices}</svg>`;
    }
    if (visual.type === 'shape') {
      if (visual.shape === 'triangle') {
        return `<svg viewBox="0 0 120 120" class="w-full h-full"><polygon points="60,18 16,96 104,96" fill="#FDE047" stroke="#1E1B2E" stroke-width="3.5" stroke-linejoin="round"/><line x1="60" y1="18" x2="60" y2="96" stroke="#EF4444" stroke-width="2.2" stroke-dasharray="4 3"/><text x="60" y="112" text-anchor="middle" font-size="11" font-weight="900" fill="#1E1B2E">${visual.label || ''}</text></svg>`;
      }
      if (visual.shape === 'rect') {
        return `<svg viewBox="0 0 120 120" class="w-full h-full"><rect x="16" y="34" width="88" height="52" rx="4" fill="#93C5FD" stroke="#1E1B2E" stroke-width="3.5"/><text x="60" y="106" text-anchor="middle" font-size="11" font-weight="900" fill="#1E1B2E">${visual.label || ''}</text></svg>`;
      }
      if (visual.shape === 'circle') {
        return `<svg viewBox="0 0 120 120" class="w-full h-full"><circle cx="60" cy="56" r="38" fill="#A7F3D0" stroke="#1E1B2E" stroke-width="3.5"/><line x1="22" y1="56" x2="98" y2="56" stroke="#EF4444" stroke-width="2.5" stroke-dasharray="4 3"/><text x="60" y="112" text-anchor="middle" font-size="11" font-weight="900" fill="#1E1B2E">${visual.label || ''}</text></svg>`;
      }
    }
    return '';
  },

  // 簡易 Web Audio 音效合成
  playTone(freq, duration = 0.14, type = 'triangle', gainVal = 0.12) {
    if (!this.soundOn) return;
    try {
      if (!this._audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        this._audioCtx = new Ctx();
      }
      const ctx = this._audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  },

  playSFX(kind) {
    if (kind === 'correct') {
      this.playTone(523.25, 0.12, 'triangle', 0.14);
      setTimeout(() => this.playTone(659.25, 0.14, 'triangle', 0.14), 90);
      setTimeout(() => this.playTone(783.99, 0.22, 'triangle', 0.16), 180);
    } else if (kind === 'wrong') {
      this.playTone(260, 0.18, 'sawtooth', 0.08);
      setTimeout(() => this.playTone(196, 0.26, 'sawtooth', 0.08), 140);
    } else if (kind === 'click') {
      this.playTone(680, 0.06, 'sine', 0.07);
    } else if (kind === 'win') {
      [523, 659, 784, 1046].forEach((f, idx) => setTimeout(() => this.playTone(f, 0.2, 'triangle', 0.15), idx * 120));
    }
  },

  toggleBGM(force) {
    this.bgmOn = typeof force === 'boolean' ? force : !this.bgmOn;
    if (this._bgmTimer) {
      clearInterval(this._bgmTimer);
      this._bgmTimer = null;
    }
    if (this.bgmOn) {
      // 16 拍輕快魔法音樂盒主旋律（C 大調：0 代表休止符）
      const melody = [
        523.25, 0, 659.25, 783.99,   // C5, -, E5, G5
        880.00, 783.99, 659.25, 0,   // A5, G5, E5, -
        587.33, 0, 783.99, 659.25,   // D5, -, G5, E5
        523.25, 0, 523.25, 0         // C5, -, C5, -
      ];
      // 溫暖低音伴奏和弦（每 4 拍換一個根音：C -> F -> G -> C）
      const bass = [
        261.63, 0, 0, 0,   // C4
        349.23, 0, 0, 0,   // F4
        392.00, 0, 0, 0,   // G4
        261.63, 0, 0, 0    // C4
      ];
      // 清脆高音小鈴鐺點綴（在重拍輕輕響一下）
      const bell = [
        1046.5, 0, 0, 0,
        0, 0, 1174.66, 0,
        987.77, 0, 0, 0,
        1046.5, 0, 0, 0
      ];
      let idx = 0;
      this._bgmTimer = setInterval(() => {
        if (this.bgmOn && this.soundOn) {
          const step = idx % melody.length;
          if (melody[step]) {
            this.playTone(melody[step], 0.32, 'triangle', 0.045);
          }
          if (bass[step]) {
            this.playTone(bass[step], 0.95, 'sine', 0.035);
          }
          if (bell[step]) {
            this.playTone(bell[step], 0.28, 'sine', 0.018);
          }
          idx++;
        }
      }, 280);
    }
    return this.bgmOn;
  },

  // 語音朗讀 (Web Speech API)
  speak(text, lang = 'zh-TW') {
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text || '').replace(/<[^>]*>/g, ''));
      utter.lang = lang;
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  }
};
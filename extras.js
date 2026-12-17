/* =====================================================================
 * 【課堂擴充模組 ClassroomExtrasModule（全升級優化版）】
 * 負責幸運抽籤轉盤（防連抽）、小組積分榜、成就與每日簽到、AI 小幫手查詢，
 * 以及四大互動小遊戲（翻卡朗讀配對、回合結算傳統大富翁、補答版 2P 搶答賽、60 秒閃電賽）。
 * ===================================================================== */
const ClassroomExtrasModule = {
  STORAGE_LEADERBOARD: 'amy_star_leaderboard_v1',
  STORAGE_DAILY: 'amy_star_daily_v1',
  STORAGE_RUSH_BEST: 'amy_star_rush_best_v1',

  teams: [
    { name: '第一組（太陽隊）', icon: '☀️', score: 0 },
    { name: '第二組（月亮隊）', icon: '🌙', score: 0 },
    { name: '第三組（星星隊）', icon: '⭐', score: 0 },
    { name: '第四組（雲朵隊）', icon: '☁️', score: 0 },
    { name: '第五組（彩虹隊）', icon: '🌈', score: 0 },
    { name: '第六組（閃電隊）', icon: '⚡', score: 0 }
  ],

  $(id) {
    return document.getElementById(id);
  },

  init() {
    this.loadTeams();
    this.bindWheel();
    this.bindLeaderboard();
    this.bindAchievements();
    this.bindAIHelper();
    this.bindMemoryGame();
    this.bindMonopolyGame();
    this.bind2PGame();
    this.bindRushGame();
  },

  loadTeams() {
    try {
      const raw = SafeStorage.getItem(this.STORAGE_LEADERBOARD);
      if (raw) this.teams = JSON.parse(raw);
    } catch (e) {}
  },

  saveTeams() {
    SafeStorage.setItem(this.STORAGE_LEADERBOARD, JSON.stringify(this.teams));
  },

  /* =====================================================================
   * 🎡 幸運抽籤轉盤（支援自訂班級人數、排除已抽過與重置名單）
   * ===================================================================== */
  bindWheel() {
    let mode = 'student';
    let lastPicked = '';
    let pickedStudents = new Set();
    const bonuses = ['⭐ 額外加 10 分', '🎁 獲得雙倍星星', '🎉 全班掌聲鼓勵', '🔄 再轉一次', '💡 提示卡一張'];

    const getMaxStudents = () => {
      const val = parseInt(this.$('input-wheel-max')?.value || '30', 10);
      return Math.min(60, Math.max(1, isNaN(val) ? 30 : val));
    };

    const updatePickedUI = () => {
      const countEl = this.$('wheel-picked-count');
      if (countEl) countEl.textContent = String(pickedStudents.size);
    };

    this.$('btn-open-wheel')?.addEventListener('click', () => {
      updatePickedUI();
      this.$('modal-wheel')?.classList.remove('hidden');
    });
    this.$('btn-cover-wheel')?.addEventListener('click', () => {
      updatePickedUI();
      this.$('modal-wheel')?.classList.remove('hidden');
    });
    this.$('btn-close-wheel')?.addEventListener('click', () => this.$('modal-wheel')?.classList.add('hidden'));

    this.$('btn-wheel-mode-student')?.addEventListener('click', () => {
      mode = 'student';
      this.$('wheel-student-options')?.classList.remove('hidden');
      this.$('wheel-subtitle').textContent = `目前模式：抽幸運小朋友（1~${getMaxStudents()} 號）`;
      this.$('btn-wheel-mode-student').classList.add('bg-popYellow');
      this.$('btn-wheel-mode-student').classList.remove('bg-white');
      this.$('btn-wheel-mode-bonus').classList.add('bg-white');
      this.$('btn-wheel-mode-bonus').classList.remove('bg-popYellow');
    });

    this.$('btn-wheel-mode-bonus')?.addEventListener('click', () => {
      mode = 'bonus';
      this.$('wheel-student-options')?.classList.add('hidden');
      this.$('wheel-subtitle').textContent = '目前模式：抽魔法加分卡';
      this.$('btn-wheel-mode-bonus').classList.add('bg-popYellow');
      this.$('btn-wheel-mode-bonus').classList.remove('bg-white');
      this.$('btn-wheel-mode-student').classList.add('bg-white');
      this.$('btn-wheel-mode-student').classList.remove('bg-popYellow');
    });

    this.$('btn-wheel-reset-picked')?.addEventListener('click', () => {
      pickedStudents.clear();
      lastPicked = '';
      updatePickedUI();
      this.$('wheel-subtitle').textContent = '✅ 已重置名單，所有人都可以重新參加抽籤！';
      QuizLogicEngine.playSFX('click');
    });

    this.$('input-wheel-max')?.addEventListener('change', () => {
      const max = getMaxStudents();
      if (this.$('input-wheel-max')) this.$('input-wheel-max').value = String(max);
      if (mode === 'student') {
        this.$('wheel-subtitle').textContent = `目前模式：抽幸運小朋友（1~${max} 號）`;
      }
    });

    this.$('btn-spin-wheel')?.addEventListener('click', () => {
      const max = getMaxStudents();
      const excludePicked = !!this.$('chk-wheel-exclude')?.checked;
      let pool = [];

      if (mode === 'student') {
        const allStudents = Array.from({ length: max }, (_, i) => `${i + 1} 號小朋友`);
        pool = excludePicked ? allStudents.filter(s => !pickedStudents.has(s)) : allStudents;
        if (pool.length === 0) {
          this.$('wheel-subtitle').textContent = '🎉 全部同學都抽過一輪囉！請點「重置名單」再開始。';
          this.$('wheel-display').textContent = '全部抽完！';
          QuizLogicEngine.playSFX('win');
          return;
        }
      } else {
        pool = bonuses;
      }

      let count = 0;
      const disp = this.$('wheel-display');
      const timer = setInterval(() => {
        const preview = pool[Math.floor(Math.random() * pool.length)];
        disp.textContent = preview;
        QuizLogicEngine.playSFX('click');
        count++;
        if (count >= 12) {
          clearInterval(timer);
          const candidates = pool.filter(x => x !== lastPicked);
          const finalPick = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
          lastPicked = finalPick;
          if (mode === 'student' && excludePicked) {
            pickedStudents.add(finalPick);
            updatePickedUI();
          }
          disp.textContent = finalPick;
          if (mode === 'student') {
            this.$('wheel-subtitle').textContent = excludePicked
              ? `剩餘未抽：${max - pickedStudents.size} 人`
              : `目前模式：抽幸運小朋友（1~${max} 號）`;
          }
          QuizLogicEngine.playSFX('win');
        }
      }, 75);
    });
  },

  bindLeaderboard() {
    const render = () => {
      const list = this.$('leaderboard-list');
      if (!list) return;
      list.innerHTML = this.teams.map((t, i) => `
        <div class="rounded-2xl bg-white border-[3px] border-ink px-4 py-3 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 font-black text-ink">
            <span class="text-2xl">${t.icon}</span>
            <span>${t.name}</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="toy-pill bg-popYellow px-3 py-1 text-sm">${t.score} 分</span>
            <button data-add-team="${i}" type="button" class="toy-pill bg-popMint px-3 py-1 text-xs cursor-pointer">+10</button>
          </div>
        </div>
      `).join('');
      list.querySelectorAll('[data-add-team]').forEach(b => {
        b.addEventListener('click', () => {
          this.teams[Number(b.dataset.addTeam)].score += 10;
          this.saveTeams();
          QuizLogicEngine.playSFX('correct');
          render();
        });
      });
    };
    this.$('btn-open-leaderboard')?.addEventListener('click', () => { render(); this.$('modal-leaderboard')?.classList.remove('hidden'); });
    this.$('btn-close-leaderboard')?.addEventListener('click', () => this.$('modal-leaderboard')?.classList.add('hidden'));
    this.$('btn-reset-leaderboard')?.addEventListener('click', () => {
      this.teams.forEach(t => { t.score = 0; });
      this.saveTeams();
      render();
    });
  },

  bindAchievements() {
    const achievements = [
      { icon: '🌟', title: '初次啟程', desc: '完成第一場測驗', check: () => AvatarModule.state.stars >= 10 },
      { icon: '🏆', title: '滿分達人', desc: '累積 1 座榮譽獎盃', check: () => AvatarModule.state.trophies >= 1 },
      { icon: '👗', title: '小小造型師', desc: '擁有 10 件以上裝扮', check: () => AvatarModule.state.owned.length >= 10 },
      { icon: '📕', title: '錯題剋星', desc: '累積清空魔法錯題本', check: () => QuizLogicEngine.wrongBook.length === 0 }
    ];

    const render = () => {
      const today = new Date().toLocaleDateString('zh-TW');
      const last = SafeStorage.getItem(this.STORAGE_DAILY);
      const btn = this.$('btn-daily-checkin');
      if (btn) {
        if (last === today) {
          btn.textContent = '✅ 今日已簽到';
          btn.disabled = true;
          this.$('daily-status-title').textContent = '今天已經領取過簽到寶箱囉！';
        } else {
          btn.textContent = '🎁 領取今日簽到寶箱';
          btn.disabled = false;
        }
      }
      const grid = this.$('achievements-grid');
      let unlocked = 0;
      grid.innerHTML = achievements.map(a => {
        const ok = a.check();
        if (ok) unlocked++;
        return `
          <div class="rounded-2xl border-[3px] border-ink p-3 ${ok ? 'bg-[#FEF08A]' : 'bg-slate-100 opacity-70'}">
            <div class="text-3xl mb-1">${a.icon}</div>
            <div class="font-black text-ink">${a.title}</div>
            <div class="text-xs font-bold text-ink/75">${a.desc}</div>
          </div>
        `;
      }).join('');
      this.$('achievements-progress-badge').textContent = `已解鎖 ${unlocked} / ${achievements.length}`;
    };

    this.$('btn-open-achievements')?.addEventListener('click', () => { render(); this.$('modal-achievements')?.classList.remove('hidden'); });
    this.$('btn-close-achievements')?.addEventListener('click', () => this.$('modal-achievements')?.classList.add('hidden'));
    this.$('btn-daily-checkin')?.addEventListener('click', () => {
      const today = new Date().toLocaleDateString('zh-TW');
      SafeStorage.setItem(this.STORAGE_DAILY, today);
      AvatarModule.addRewards(3, 0);
      QuizLogicEngine.playSFX('win');
      QuizUIBridge.refreshCoverUI();
      QuizUIBridge.showToast('簽到成功！獲得 ⭐ +3 星星！', '🎁');
      render();
    });
  },

  bindAIHelper() {
    this.$('form-ai-ask')?.addEventListener('submit', e => {
      e.preventDefault();
      const input = this.$('input-ai-question');
      const query = (input?.value || '').trim();
      if (!query) return;

      const hit = QuizDataModule.AI_FAQ.find(item => item.keywords.some(k => query.includes(k)));
      const answer = hit
        ? hit.answer
        : `你問的是「${query}」對嗎？目前離線知識庫先幫你重點整理：建議可以先回頭查看題目解析，或請 AMY 老書在課堂上一起討論喔！`;

      this.$('ai-answer-content').textContent = answer;
      this.$('ai-answer-box')?.classList.remove('hidden');
      QuizLogicEngine.playSFX('click');
    });

    this.$('btn-ai-speak')?.addEventListener('click', () => {
      QuizLogicEngine.speak(this.$('ai-answer-content')?.textContent || '', 'zh-TW');
    });
    this.$('btn-ai-close')?.addEventListener('click', () => {
      this.$('ai-answer-box')?.classList.add('hidden');
    });
  },

  /* =====================================================================
   * 1. 🃏 配對遊戲 (Memory Match・升級翻開自動語音朗讀)
   * ===================================================================== */
  startMemoryGame() {
    const grid = this.$('memory-grid');
    if (!grid) return;

    const pairs = QuizLogicEngine.shuffle(QuizDataModule.MEMORY_PAIRS || []).slice(0, 6);
    const cards = [];
    pairs.forEach((p, idx) => {
      cards.push({ id: `${idx}-a`, pairId: idx, text: p.a });
      cards.push({ id: `${idx}-b`, pairId: idx, text: p.b });
    });
    const deck = QuizLogicEngine.shuffle(cards);

    let flipped = [];
    let matchedPairs = 0;
    let moves = 0;
    let locked = false;

    const updateHUD = () => {
      if (this.$('memory-matched-count')) this.$('memory-matched-count').textContent = String(matchedPairs);
      if (this.$('memory-moves-count')) this.$('memory-moves-count').textContent = String(moves);
    };
    updateHUD();

    grid.innerHTML = '';
    deck.forEach(card => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toy-btn bg-popYellow hover:bg-amber-200 text-ink min-h-[100px] sm:min-h-[120px] p-3 flex items-center justify-center text-lg sm:text-2xl font-black cursor-pointer';
      btn.textContent = '❓';
      btn.addEventListener('click', () => {
        if (locked || btn.dataset.matched === '1' || flipped.some(f => f.btn === btn)) return;
        QuizLogicEngine.playSFX('click');
        btn.textContent = card.text;
        btn.classList.remove('bg-popYellow', 'hover:bg-amber-200');
        btn.classList.add('bg-white');

        // 翻開卡片自動語音朗讀（純英文字母用 en-US，其餘用 zh-TW）
        const isEng = /^[A-Za-z\s]+$/.test(card.text);
        QuizLogicEngine.speak(card.text, isEng ? 'en-US' : 'zh-TW');

        flipped.push({ btn, card });

        if (flipped.length === 2) {
          moves += 1;
          updateHUD();
          const [f1, f2] = flipped;
          if (f1.card.pairId === f2.card.pairId) {
            QuizLogicEngine.playSFX('correct');
            f1.btn.dataset.matched = '1';
            f2.btn.dataset.matched = '1';
            f1.btn.classList.remove('bg-white');
            f2.btn.classList.remove('bg-white');
            f1.btn.classList.add('bg-popMint');
            f2.btn.classList.add('bg-popMint');
            flipped = [];
            matchedPairs += 1;
            updateHUD();
            if (matchedPairs === pairs.length) {
              QuizLogicEngine.playSFX('win');
              AvatarModule.addRewards(4, 0);
              QuizUIBridge.launchConfetti();
              QuizUIBridge.showToast(`配對完成！共使用 ${moves} 步，獲得 ⭐ +4 星星！`, '🎉');
              QuizUIBridge.refreshCoverUI();
            }
          } else {
            locked = true;
            QuizLogicEngine.playSFX('wrong');
            setTimeout(() => {
              [f1.btn, f2.btn].forEach(b => {
                b.textContent = '❓';
                b.classList.remove('bg-white');
                b.classList.add('bg-popYellow', 'hover:bg-amber-200');
              });
              flipped = [];
              locked = false;
            }, 700);
          }
        }
      });
      grid.appendChild(btn);
    });

    QuizUIBridge.switchView('view-memory');
  },

  bindMemoryGame() {
    this.$('btn-memory-restart')?.addEventListener('click', () => {
      QuizLogicEngine.playSFX('click');
      this.startMemoryGame();
    });
    this.$('btn-memory-back')?.addEventListener('click', () => {
      QuizLogicEngine.playSFX('click');
      QuizUIBridge.refreshCoverUI();
      QuizUIBridge.switchView('view-cover');
    });
  },

  /* =====================================================================
   * 2. 🎲 傳統正方形環繞式大富翁
   *    （一格一格跳＋符合年級出題＋答題加減分＋防誤觸清理＋10 回合勝負結算）
   * ===================================================================== */
  _monoState: null,
  _monoMoveTimer: null,
  _monoBotDelay: null,

  CHANCE_CARDS: [
    { text: '在公園撿到星星袋！獲得 +5 點 ⭐', delta: 5 },
    { text: '熱心幫助同學打掃，老師獎勵 +4 點 ⭐', delta: 4 },
    { text: '闖紅燈被扣分！扣除 -3 點 💦', delta: -3 },
    { text: '忘了帶水壺去買水，扣除 -2 點 💧', delta: -2 },
    { text: '幸運順風車！獲得 +3 點 🚀', delta: 3 },
    { text: '太興奮跑過頭，扣除 -2 點 🔙', delta: -2 }
  ],

  DESTINY_CARDS: [
    { text: '期中考滿分！獲得獎學金 +6 點 🎉', delta: 6 },
    { text: '太空隕石來襲！修理飛船扣除 -4 點 ☄️', delta: -4 },
    { text: '找到神秘藏寶圖！獲得 +5 點 🗺️', delta: 5 },
    { text: '遇到太空塞車，暫停一回！⏸️', skip: true },
    { text: '不小心打翻果汁，賠給老闆 -3 點 🧃', delta: -3 },
    { text: '魔法陣傳送！獲得 +3 點 ⭐', delta: 3 }
  ],

  stopMonopolyTimers() {
    if (this._monoMoveTimer) {
      clearInterval(this._monoMoveTimer);
      this._monoMoveTimer = null;
    }
    if (this._monoBotDelay) {
      clearTimeout(this._monoBotDelay);
      this._monoBotDelay = null;
    }
  },

  startMonopolyGame() {
    this.stopMonopolyTimers();
    const tiles = [
      { id: 0, row: 1, col: 1, type: 'start', name: '起點', icon: '🚀', owner: null },
      { id: 1, row: 1, col: 2, type: 'land', name: '國語星', icon: '📖', owner: null, price: 3 },
      { id: 2, row: 1, col: 3, type: 'chance', name: '機會', icon: '❓', owner: null },
      { id: 3, row: 1, col: 4, type: 'land', name: '數學星', icon: '🔢', owner: null, price: 3 },
      { id: 4, row: 1, col: 5, type: 'jail', name: '暫停一回', icon: '⏸️', owner: null },
      { id: 5, row: 2, col: 5, type: 'land', name: '英文星', icon: '🔤', owner: null, price: 3 },
      { id: 6, row: 3, col: 5, type: 'destiny', name: '命運', icon: '🔮', owner: null },
      { id: 7, row: 4, col: 5, type: 'land', name: '自然星', icon: '🔬', owner: null, price: 4 },
      { id: 8, row: 5, col: 5, type: 'bonus', name: '寶箱 +4', icon: '🎁', owner: null },
      { id: 9, row: 5, col: 4, type: 'land', name: '社會星', icon: '🏛️', owner: null, price: 4 },
      { id: 10, row: 5, col: 3, type: 'chance', name: '機會', icon: '❓', owner: null },
      { id: 11, row: 5, col: 2, type: 'land', name: '音樂星', icon: '🎵', owner: null, price: 3 },
      { id: 12, row: 5, col: 1, type: 'penalty', name: '繳稅 -3', icon: '💸', owner: null },
      { id: 13, row: 4, col: 1, type: 'land', name: '美術星', icon: '🎨', owner: null, price: 3 },
      { id: 14, row: 3, col: 1, type: 'destiny', name: '命運', icon: '🔮', owner: null },
      { id: 15, row: 2, col: 1, type: 'land', name: '體育星', icon: '⚽', owner: null, price: 3 }
    ];
    this._monoState = {
      tiles,
      playerPos: 0,
      botPos: 0,
      playerStars: 20,
      botStars: 20,
      playerSkip: false,
      botSkip: false,
      lastDice: '🎲',
      rolling: false,
      round: 1,
      maxRounds: 10,
      gameOver: false,
      currentQuiz: null,
      quizOpts: [],
      pendingTile: null
    };
    this.renderMonopolyBoard();
    if (this.$('mono-event-log')) {
      this.$('mono-event-log').textContent = '傳統大富翁開始（共 10 回合）！擲骰子一格格跳，停下來答對 +3 點、答錯 -2 點！';
    }
    QuizUIBridge.switchView('view-monopoly');
  },

  renderMonopolyBoard() {
    const st = this._monoState;
    const grid = this.$('mono-board-grid');
    if (!st || !grid) return;

    const pBases = st.tiles.filter(t => t.owner === 'player').length;
    const bBases = st.tiles.filter(t => t.owner === 'bot').length;
    if (this.$('mono-player-bases')) this.$('mono-player-bases').textContent = `${pBases}（⭐${st.playerStars}）`;
    if (this.$('mono-bot-bases')) this.$('mono-bot-bases').textContent = String(bBases);
    if (this.$('mono-bot-stars')) this.$('mono-bot-stars').textContent = String(st.botStars);

    grid.innerHTML = '';

    st.tiles.forEach(t => {
      const hasP = st.playerPos === t.id;
      const hasB = st.botPos === t.id;
      let bg = 'bg-white';
      if (t.type === 'start') bg = 'bg-[#FEF08A]';
      else if (t.type === 'chance') bg = 'bg-[#E0F2FE]';
      else if (t.type === 'destiny') bg = 'bg-[#F3E8FF]';
      else if (t.type === 'jail') bg = 'bg-[#FEE2E2]';
      else if (t.type === 'bonus') bg = 'bg-[#DCFCE7]';
      else if (t.type === 'penalty') bg = 'bg-[#FFEDD5]';
      else if (t.owner === 'player') bg = 'bg-[#BBF7D0]';
      else if (t.owner === 'bot') bg = 'bg-[#FBCFE8]';

      const ownerBadge = t.owner === 'player' ? '🚩' : t.owner === 'bot' ? '🤖' : '';
      const cell = document.createElement('div');
      cell.style.gridRow = String(t.row);
      cell.style.gridColumn = String(t.col);
      cell.className = `rounded-xl ${bg} border-[3px] border-ink p-1.5 flex flex-col items-center justify-between text-center min-h-[68px] sm:min-h-[80px] transition-transform duration-150 ${hasP ? 'scale-105 ring-4 ring-popYellow' : ''}`;
      cell.innerHTML = `
        <div class="w-full flex items-center justify-between text-[10px] font-black text-ink/70 leading-none">
          <span>#${t.id + 1}</span>
          <span>${ownerBadge}</span>
        </div>
        <div class="text-lg sm:text-2xl leading-none">${t.icon}</div>
        <div class="text-[11px] sm:text-xs font-black text-ink truncate w-full leading-tight">${t.name}</div>
        <div class="flex items-center justify-center gap-1 min-h-[16px] leading-none">
          ${hasP ? '<span class="text-sm sm:text-base" title="玩家">🧑‍🚀</span>' : ''}
          ${hasB ? '<span class="text-sm sm:text-base" title="機器人">👾</span>' : ''}
        </div>
      `;
      grid.appendChild(cell);
    });

    const center = document.createElement('div');
    center.style.gridRow = '2 / span 3';
    center.style.gridColumn = '2 / span 3';
    center.className = 'rounded-2xl bg-[#FFF4CC] border-[3.5px] border-ink p-3 sm:p-4 flex flex-col items-center justify-center gap-2 text-center shadow-inner overflow-y-auto';

    if (st.gameOver) {
      const winner = st.playerStars > st.botStars
        ? '🎉 恭喜你贏得太空大富翁！'
        : st.botStars > st.playerStars
          ? '🤖 機器人小勝！再來挑戰一次吧！'
          : '🤝 雙方平手！實力相當！';
      center.innerHTML = `
        <div class="text-4xl">🏆</div>
        <div class="toy-pill bg-popYellow text-ink px-3 py-0.5 text-xs font-black">10 回合結算完成</div>
        <div class="text-base sm:text-xl font-black text-ink">${winner}</div>
        <div class="text-xs sm:text-sm font-bold text-ink/80">🧑‍🚀 玩家：⭐ ${st.playerStars}　vs　👾 機器人：⭐ ${st.botStars}</div>
        <button id="btn-mono-play-again" type="button" class="toy-btn bg-popMint text-ink px-6 py-2.5 text-sm sm:text-base cursor-pointer mt-1">🔄 再玩一局</button>
      `;
      grid.appendChild(center);
      center.querySelector('#btn-mono-play-again')?.addEventListener('click', () => this.startMonopolyGame());
    } else if (st.currentQuiz) {
      const q = st.currentQuiz;
      center.innerHTML = `
        <div class="toy-pill bg-popBlue text-white px-3 py-0.5 text-xs font-black">🎯 闖關答題（答對 +3 點・答錯 -2 點）</div>
        <div class="text-sm sm:text-base font-black text-ink leading-snug px-1">${q.q}</div>
        <div id="mono-quiz-opts" class="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full mt-1"></div>
      `;
      grid.appendChild(center);
      const optsBox = center.querySelector('#mono-quiz-opts');
      st.quizOpts.forEach((opt, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'toy-btn bg-white hover:bg-popYellow text-ink px-2.5 py-2 text-xs sm:text-sm font-black cursor-pointer';
        b.textContent = opt.text;
        b.addEventListener('click', () => this.answerMonopolyQuiz(i));
        optsBox.appendChild(b);
      });
    } else {
      center.innerHTML = `
        <div class="toy-pill bg-white text-ink px-3 py-0.5 text-[11px] font-black">第 ${Math.min(st.round, st.maxRounds)} / ${st.maxRounds} 回合</div>
        <div class="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-black">
          <span class="toy-pill bg-popMint px-3 py-1">🧑‍🚀 玩家：⭐ ${st.playerStars} ${st.playerSkip ? '（⏸️暫停）' : ''}</span>
          <span class="toy-pill bg-popPink text-white px-3 py-1">👾 機器人：⭐ ${st.botStars} ${st.botSkip ? '（⏸️暫停）' : ''}</span>
        </div>
        <div class="text-4xl sm:text-5xl font-black leading-none py-1">${st.lastDice}</div>
        <button id="btn-mono-roll" type="button" ${st.rolling ? 'disabled' : ''} class="toy-btn ${st.rolling ? 'bg-slate-300' : 'bg-popOrange hover:bg-amber-500'} text-white px-6 py-2.5 sm:px-8 sm:py-3 text-base sm:text-xl cursor-pointer">
          ${st.rolling ? '🏃 移動中...' : '🎲 擲骰子前進！'}
        </button>
        <div class="text-[11px] sm:text-xs font-bold text-ink/70">經過起點 +5 點・答對 +3 點・答錯 -2 點</div>
      `;
      grid.appendChild(center);
      this.$('btn-mono-roll')?.addEventListener('click', () => this.rollMonopolyDice());
    }
  },

  applyMonopolyTile(who, tile, logs) {
    const st = this._monoState;
    const isPlayer = who === 'player';
    const label = isPlayer ? '你' : '機器人';
    const addPts = n => {
      if (isPlayer) st.playerStars = Math.max(0, st.playerStars + n);
      else st.botStars = Math.max(0, st.botStars + n);
    };

    if (tile.type === 'chance' || tile.type === 'destiny') {
      const deck = tile.type === 'chance' ? this.CHANCE_CARDS : this.DESTINY_CARDS;
      const card = deck[Math.floor(Math.random() * deck.length)];
      const cardName = tile.type === 'chance' ? '❓ 機會' : '🔮 命運';
      logs.push(`${label}抽出【${cardName}】：「${card.text}」`);
      if (card.delta) {
        addPts(card.delta);
        QuizLogicEngine.playSFX(card.delta > 0 ? 'correct' : 'wrong');
      }
      if (card.skip) {
        if (isPlayer) st.playerSkip = true;
        else st.botSkip = true;
        QuizLogicEngine.playSFX('wrong');
      }
    } else if (tile.type === 'jail') {
      if (isPlayer) st.playerSkip = true;
      else st.botSkip = true;
      QuizLogicEngine.playSFX('wrong');
      logs.push(`${label}進入休息站，下一回合⏸️暫停一回！`);
    } else if (tile.type === 'bonus') {
      addPts(4);
      QuizLogicEngine.playSFX('win');
      logs.push(`${label}打開寶箱，增加 +4 點 ⭐！`);
    } else if (tile.type === 'penalty') {
      addPts(-3);
      QuizLogicEngine.playSFX('wrong');
      logs.push(`${label}繳交太空稅，扣除 -3 點 💸！`);
    } else if (tile.type === 'land') {
      if (!tile.owner) {
        tile.owner = who;
        QuizLogicEngine.playSFX('correct');
        logs.push(`${label}佔領了「${tile.name}」！`);
      } else if (tile.owner !== who) {
        addPts(-3);
        if (isPlayer) st.botStars += 3;
        else st.playerStars += 3;
        QuizLogicEngine.playSFX('wrong');
        logs.push(`${label}踩到對手基地，支付過路費 -3 點！`);
      }
    }
  },

  stepMove(who, steps, onDone) {
    this.stopMonopolyTimers();
    const st = this._monoState;
    if (!st) return;
    const len = st.tiles.length;
    let moved = 0;

    this._monoMoveTimer = setInterval(() => {
      if (who === 'player') {
        st.playerPos = (st.playerPos + 1) % len;
        if (st.playerPos === 0) st.playerStars += 5;
      } else {
        st.botPos = (st.botPos + 1) % len;
        if (st.botPos === 0) st.botStars += 5;
      }
      QuizLogicEngine.playSFX('click');
      this.renderMonopolyBoard();
      moved++;
      if (moved >= steps) {
        clearInterval(this._monoMoveTimer);
        this._monoMoveTimer = null;
        if (onDone) onDone();
      }
    }, 260);
  },

  rollMonopolyDice() {
    const st = this._monoState;
    if (!st || st.rolling || st.currentQuiz || st.gameOver) return;
    st.rolling = true;

    if (st.playerSkip) {
      st.playerSkip = false;
      if (this.$('mono-event-log')) this.$('mono-event-log').textContent = '你本回合⏸️暫停休息一次！換機器人擲骰子...';
      this.renderMonopolyBoard();
      this.runBotTurn();
      return;
    }

    const pRoll = 1 + Math.floor(Math.random() * 6);
    st.lastDice = `🎲 ${pRoll}`;
    if (this.$('mono-event-log')) this.$('mono-event-log').textContent = `你擲出了 ${pRoll} 點！正在一格一格往前跳...`;
    this.renderMonopolyBoard();

    this.stepMove('player', pRoll, () => {
      const pTile = st.tiles[st.playerPos];
      st.pendingTile = pTile;
      // 優先抽取封面所選年級與科目的題目
      const picked = QuizLogicEngine.pickQuestions({
        grade: QuizUIBridge.state.grade,
        subject: QuizUIBridge.state.subject,
        difficulty: QuizUIBridge.state.difficulty,
        count: 1
      });
      const q = picked[0] || QuizLogicEngine.getAllQuestions()[0];
      st.currentQuiz = q;
      st.quizOpts = QuizLogicEngine.shuffle(q.opts.map((text, i) => ({ text, isCorrect: i === q.ans })));
      if (this.$('mono-event-log')) this.$('mono-event-log').textContent = `抵達「${pTile.name}」！請先回答中央的題目（答對 +3 點，答錯 -2 點）。`;
      this.renderMonopolyBoard();
    });
  },

  answerMonopolyQuiz(optIdx) {
    const st = this._monoState;
    if (!st || !st.currentQuiz) return;
    const isCorrect = !!st.quizOpts[optIdx]?.isCorrect;
    const pTile = st.pendingTile;
    const logs = [];

    if (isCorrect) {
      st.playerStars += 3;
      QuizLogicEngine.playSFX('correct');
      logs.push('🎉 答對了！獎勵 +3 點！');
      if (pTile) this.applyMonopolyTile('player', pTile, logs);
    } else {
      st.playerStars = Math.max(0, st.playerStars - 2);
      QuizLogicEngine.playSFX('wrong');
      logs.push(`💪 答錯了！扣除 -2 點。（正解：${st.currentQuiz.opts[st.currentQuiz.ans]}）`);
    }

    st.currentQuiz = null;
    st.pendingTile = null;
    if (this.$('mono-event-log')) this.$('mono-event-log').textContent = logs.join(' ');
    this.renderMonopolyBoard();
    this.runBotTurn();
  },

  finishMonopolyGame() {
    const st = this._monoState;
    if (!st) return;
    st.gameOver = true;
    st.rolling = false;
    const reward = st.playerStars > st.botStars ? 8 : 4;
    AvatarModule.addRewards(reward, st.playerStars > st.botStars ? 1 : 0);
    QuizLogicEngine.playSFX('win');
    QuizUIBridge.launchConfetti();
    QuizUIBridge.showToast(`大富翁結算！獲得 ⭐ +${reward} 星星獎勵！`, '🏆');
    QuizUIBridge.refreshCoverUI();
    this.renderMonopolyBoard();
  },

  runBotTurn() {
    const st = this._monoState;
    if (!st) return;
    const endTurn = () => {
      st.round += 1;
      if (st.round > st.maxRounds) this.finishMonopolyGame();
      else {
        st.rolling = false;
        this.renderMonopolyBoard();
      }
    };

    if (st.botSkip) {
      st.botSkip = false;
      endTurn();
      return;
    }

    const bRoll = 1 + Math.floor(Math.random() * 6);
    this._monoBotDelay = setTimeout(() => {
      this.stepMove('bot', bRoll, () => {
        const bTile = st.tiles[st.botPos];
        const logs = [];
        logs.push(`機器人擲出 ${bRoll} 點來到「${bTile.name}」。`);
        this.applyMonopolyTile('bot', bTile, logs);
        if (this.$('mono-event-log')) {
          const prev = this.$('mono-event-log').textContent;
          this.$('mono-event-log').textContent = `${prev} ｜ ${logs.join(' ')}`;
        }
        QuizUIBridge.refreshCoverUI();
        endTurn();
      });
    }, 450);
  },

  bindMonopolyGame() {
    this.$('btn-mono-reset')?.addEventListener('click', () => {
      QuizLogicEngine.playSFX('click');
      this.startMonopolyGame();
    });
    this.$('btn-mono-back')?.addEventListener('click', () => {
      this.stopMonopolyTimers();
      QuizLogicEngine.playSFX('click');
      QuizUIBridge.refreshCoverUI();
      QuizUIBridge.switchView('view-cover');
    });
  },

  /* =====================================================================
   * 3. ⚡ 雙人同螢幕搶答賽（升級「答錯換對手 5 秒補答」機制）
   * ===================================================================== */
  _tpState: null,

  start2PGame() {
    const qs = QuizLogicEngine.pickQuestions({
      grade: QuizUIBridge.state.grade,
      subject: QuizUIBridge.state.subject,
      difficulty: QuizUIBridge.state.difficulty,
      count: 5
    });
    this._tpState = {
      questions: qs,
      index: 0,
      blueScore: 0,
      redScore: 0,
      locked: false,
      lockedTeam: null,
      timerId: null,
      timeLeft: 10
    };
    this.$('tp-podium-overlay')?.classList.add('hidden');
    this.$('tp-left-panel')?.classList.remove('hidden');
    this.$('tp-right-panel')?.classList.remove('hidden');
    this.render2PQuestion();
    QuizUIBridge.switchView('view-2p');
  },

  stop2PTimer() {
    if (this._tpState?.timerId) {
      clearInterval(this._tpState.timerId);
      this._tpState.timerId = null;
    }
  },

  render2PQuestion() {
    const st = this._tpState;
    if (!st) return;
    this.stop2PTimer();
    const q = st.questions[st.index];
    if (!q) return this.finish2PGame();

    st.locked = false;
    st.lockedTeam = null;
    st.timeLeft = 10;
    this.$('tp-progress-pill').textContent = `第 ${st.index + 1} / ${st.questions.length} 題`;
    this.$('tp-blue-score').textContent = String(st.blueScore);
    this.$('tp-red-score').textContent = String(st.redScore);
    this.$('tp-question-text').textContent = q.q;
    this.$('tp-feedback-bar')?.classList.add('hidden');
    this.$('tp-status-banner').textContent = '🔥 兩隊準備搶答！先答對得 +25 分（答錯對手可補答）！';
    this.$('tp-timer-badge').textContent = `⏱️ ${st.timeLeft}s`;
    this.$('tp-timer-bar').style.width = '100%';

    const shuffled = QuizLogicEngine.shuffle(q.opts.map((text, i) => ({ text, isCorrect: i === q.ans })));
    st.currentOpts = shuffled;

    const blueKeys = ['A', 'S', 'D', 'F'];
    const redKeys = ['J', 'K', 'L', ';'];

    const renderSide = (containerId, team, keys) => {
      const box = this.$(containerId);
      if (!box) return;
      box.innerHTML = '';
      shuffled.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'toy-btn bg-white hover:bg-[#FFF4CC] text-ink p-3 text-left flex items-center gap-2 cursor-pointer';
        btn.innerHTML = `<span class="w-7 h-7 rounded-full border-2 border-ink bg-popYellow flex items-center justify-center text-xs font-black shrink-0">${keys[i] || i + 1}</span><span class="text-sm sm:text-base font-black leading-snug">${opt.text}</span>`;
        btn.addEventListener('click', () => this.submit2PAnswer(team, i));
        box.appendChild(btn);
      });
    };
    renderSide('tp-blue-options', 'blue', blueKeys);
    renderSide('tp-red-options', 'red', redKeys);

    st.timerId = setInterval(() => {
      st.timeLeft -= 1;
      if (this.$('tp-timer-badge')) this.$('tp-timer-badge').textContent = `⏱️ ${st.timeLeft}s`;
      if (this.$('tp-timer-bar')) this.$('tp-timer-bar').style.width = `${Math.max(0, st.timeLeft * 10)}%`;
      if (st.timeLeft <= 0) {
        this.stop2PTimer();
        st.locked = true;
        this.$('tp-feedback-text').textContent = `⏰ 時間到！正解是：${q.opts[q.ans]}`;
        this.$('tp-feedback-bar')?.classList.remove('hidden');
      }
    }, 1000);
  },

  submit2PAnswer(team, idx) {
    const st = this._tpState;
    if (!st || st.locked || st.lockedTeam === team) return;

    const q = st.questions[st.index];
    const ok = !!st.currentOpts[idx]?.isCorrect;
    const teamLabel = team === 'blue' ? '🔵 藍隊' : '🔴 紅隊';
    const otherLabel = team === 'blue' ? '🔴 紅隊' : '🔵 藍隊';

    if (ok) {
      st.locked = true;
      this.stop2PTimer();
      if (team === 'blue') st.blueScore += 25;
      else st.redScore += 25;
      QuizLogicEngine.playSFX('correct');
      this.$('tp-feedback-text').textContent = `${teamLabel} 搶答成功！獲得 +25 分！（正解：${q.opts[q.ans]}）`;
      this.$('tp-feedback-bar')?.classList.remove('hidden');
    } else if (!st.lockedTeam) {
      // 第一隊答錯，鎖定該隊並給對手 5 秒補答機會
      st.lockedTeam = team;
      st.timeLeft = Math.min(st.timeLeft, 5);
      QuizLogicEngine.playSFX('wrong');
      this.$('tp-status-banner').textContent = `${teamLabel} 答錯囉！${otherLabel} 有 5 秒鐘補答機會！`;
      if (this.$('tp-timer-badge')) this.$('tp-timer-badge').textContent = `⏱️ ${st.timeLeft}s`;
    } else {
      // 兩隊都答錯
      st.locked = true;
      this.stop2PTimer();
      QuizLogicEngine.playSFX('wrong');
      this.$('tp-feedback-text').textContent = `兩隊都答錯囉！正解是：${q.opts[q.ans]}`;
      this.$('tp-feedback-bar')?.classList.remove('hidden');
    }

    this.$('tp-blue-score').textContent = String(st.blueScore);
    this.$('tp-red-score').textContent = String(st.redScore);
  },

  finish2PGame() {
    this.stop2PTimer();
    const st = this._tpState;
    if (!st) return;
    this.$('tp-left-panel')?.classList.add('hidden');
    this.$('tp-right-panel')?.classList.add('hidden');
    this.$('tp-feedback-bar')?.classList.add('hidden');
    this.$('tp-podium-overlay')?.classList.remove('hidden');
    this.$('tp-podium-blue-final').textContent = `${st.blueScore} 分`;
    this.$('tp-podium-red-final').textContent = `${st.redScore} 分`;
    this.$('tp-podium-winner').textContent = st.blueScore > st.redScore ? '🔵 藍隊榮獲總冠軍！' : st.redScore > st.blueScore ? '🔴 紅隊榮獲總冠軍！' : '🤝 兩隊勢均力敵・平手！';
    QuizLogicEngine.playSFX('win');
    QuizUIBridge.launchConfetti();
  },

  bind2PGame() {
    this.$('btn-tp-next')?.addEventListener('click', () => {
      if (!this._tpState) return;
      this._tpState.index += 1;
      if (this._tpState.index >= this._tpState.questions.length) this.finish2PGame();
      else this.render2PQuestion();
    });
    this.$('btn-tp-restart')?.addEventListener('click', () => this.start2PGame());
    this.$('btn-tp-podium-again')?.addEventListener('click', () => this.start2PGame());
    const goHome = () => {
      this.stop2PTimer();
      QuizUIBridge.refreshCoverUI();
      QuizUIBridge.switchView('view-cover');
    };
    this.$('btn-tp-back')?.addEventListener('click', goHome);
    this.$('btn-tp-podium-home')?.addEventListener('click', goHome);

    window.addEventListener('keydown', e => {
      if (this.$('view-2p')?.classList.contains('hidden')) return;
      const k = e.key.toLowerCase();
      const bMap = { a: 0, s: 1, d: 2, f: 3 };
      const rMap = { j: 0, k: 1, l: 2, ';': 3 };
      if (k in bMap) this.submit2PAnswer('blue', bMap[k]);
      else if (k in rMap) this.submit2PAnswer('red', rMap[k]);
    });
  },

  /* =====================================================================
   * 4. ⏱️ 60 秒閃電快問快答模式 (Speed Rush)
   * ===================================================================== */
  _rushState: null,

  startRushGame() {
    this.stopRushTimer();
    const pool = QuizLogicEngine.shuffle(QuizLogicEngine.getAllQuestions());
    const best = Number(SafeStorage.getItem(this.STORAGE_RUSH_BEST) || 0);
    this._rushState = {
      pool,
      index: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      correctCount: 0,
      timeLeft: 60,
      best,
      timerId: null
    };
    this.$('rush-best-score').textContent = String(best);
    this.$('rush-play-area')?.classList.remove('hidden');
    this.$('rush-summary-area')?.classList.add('hidden');
    this.renderRushQuestion();

    this._rushState.timerId = setInterval(() => {
      const st = this._rushState;
      st.timeLeft -= 1;
      if (this.$('rush-time-pill')) this.$('rush-time-pill').textContent = `⏱️ ${Math.max(0, st.timeLeft)}s`;
      if (st.timeLeft <= 0) this.finishRushGame();
    }, 1000);

    QuizUIBridge.switchView('view-rush');
  },

  stopRushTimer() {
    if (this._rushState?.timerId) {
      clearInterval(this._rushState.timerId);
      this._rushState.timerId = null;
    }
  },

  renderRushQuestion() {
    const st = this._rushState;
    if (!st) return;
    const q = st.pool[st.index % st.pool.length];
    this.$('rush-q-counter').textContent = `閃電第 ${st.index + 1} 題`;
    this.$('rush-time-pill').textContent = `⏱️ ${Math.max(0, st.timeLeft)}s`;
    this.$('rush-combo-pill').textContent = `🔥 ${st.combo} 連擊`;
    this.$('rush-score-pill').textContent = `⭐ ${st.score} 分`;
    this.$('rush-question-text').textContent = q.q;

    const opts = QuizLogicEngine.shuffle(q.opts.map((text, i) => ({ text, isCorrect: i === q.ans })));
    const grid = this.$('rush-options-grid');
    grid.innerHTML = '';
    opts.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toy-btn bg-white hover:bg-[#FFF4CC] text-ink p-4 text-lg sm:text-2xl font-black cursor-pointer';
      btn.textContent = opt.text;
      btn.addEventListener('click', () => {
        if (opt.isCorrect) {
          QuizLogicEngine.playSFX('correct');
          st.combo += 1;
          st.correctCount += 1;
          st.maxCombo = Math.max(st.maxCombo, st.combo);
          st.score += st.combo >= 3 ? 20 : 10;
          st.timeLeft += 2;
        } else {
          QuizLogicEngine.playSFX('wrong');
          st.combo = 0;
          st.timeLeft = Math.max(0, st.timeLeft - 3);
        }
        st.index += 1;
        if (st.timeLeft <= 0) this.finishRushGame();
        else this.renderRushQuestion();
      });
      grid.appendChild(btn);
    });
  },

  finishRushGame() {
    this.stopRushTimer();
    const st = this._rushState;
    if (!st) return;
    if (st.score > st.best) {
      st.best = st.score;
      SafeStorage.setItem(this.STORAGE_RUSH_BEST, String(st.best));
    }
    AvatarModule.addRewards(Math.min(10, Math.floor(st.score / 20)), 0);
    QuizLogicEngine.playSFX('win');
    QuizUIBridge.launchConfetti();

    this.$('rush-play-area')?.classList.add('hidden');
    this.$('rush-summary-area')?.classList.remove('hidden');
    this.$('rush-best-score').textContent = String(st.best);
    this.$('rush-final-title').textContent = `總得分：${st.score} 分`;
    this.$('rush-final-desc').textContent = `共答對 ${st.correctCount} 題・最高連擊 ${st.maxCombo} 連擊`;
  },

  bindRushGame() {
    this.$('btn-rush-restart')?.addEventListener('click', () => this.startRushGame());
    this.$('btn-rush-again')?.addEventListener('click', () => this.startRushGame());
    const goHome = () => {
      this.stopRushTimer();
      QuizUIBridge.refreshCoverUI();
      QuizUIBridge.switchView('view-cover');
    };
    this.$('btn-rush-back')?.addEventListener('click', goHome);
    this.$('btn-rush-home')?.addEventListener('click', goHome);
  }
};
/* =====================================================================
 * 【介面橋接層 QuizUIBridge】
 * 負責封面選單、作答流程、倒數計時、分組 PK、榮譽結算、
 * 獎狀下載、換裝彈窗與題庫管理面板的 DOM 互動綁定。
 * ===================================================================== */
const QuizUIBridge = {
  state: {
    grade: '1',
    subject: 'chinese',
    difficulty: 'easy',
    count: 5,
    zhuyin: true,
    autoTTS: true,
    projector: false,
    pkMode: false,
    timerMode: false,
    livesMode: false,
    shuffleOpts: true,
    // 進行中狀態
    questions: [],
    currentIndex: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    lives: 3,
    blueScore: 0,
    redScore: 0,
    turn: 'blue',
    answered: false,
    used5050: 1,
    usedHint: 1,
    wrongInRound: [],
    timerId: null,
    timeLeft: 15,
    currentOpts: [],
    examMode: false,
    isWrongBookDrill: false,
    activeBookletTitle: ''
  },

  $(id) {
    return document.getElementById(id);
  },

  init() {
    QuizLogicEngine.init();
    AvatarModule.load();
    this.bindCover();
    this.bindPlay();
    this.bindSummary();
    this.bindEditor();
    this.bindAvatarModal();
    this.bindWrongBookModal();
    this.bindPracticeSetsModal();
    this.refreshCoverUI();
  },

  showToast(msg, icon = '✨') {
    const box = this.$('toast-box');
    const iconEl = this.$('toast-icon');
    const msgEl = this.$('toast-msg');
    if (!box || !msgEl) return;
    if (iconEl) iconEl.textContent = icon;
    msgEl.textContent = msg;
    box.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => box.classList.add('hidden'), 2600);
  },

  launchConfetti() {
    const layer = this.$('confetti-layer');
    if (!layer) return;
    const colors = ['#FFE600', '#FF4D8D', '#2563EB', '#10E89A', '#FF7A00'];
    for (let i = 0; i < 28; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.width = (8 + Math.random() * 8) + 'px';
      piece.style.height = (8 + Math.random() * 12) + 'px';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.4) + 's';
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 2600);
    }
  },

  switchView(viewId) {
    ['view-cover', 'view-play', 'view-summary', 'view-memory', 'view-monopoly', 'view-2p', 'view-rush'].forEach(id => {
      const el = this.$(id);
      if (!el) return;
      if (id === viewId) {
        el.classList.remove('hidden');
        el.classList.add('flex');
      } else {
        el.classList.add('hidden');
        el.classList.remove('flex');
      }
    });
    if (viewId !== 'view-play') this.stopTimer();
  },

  refreshCoverUI() {
    const av = AvatarModule.state;
    const thumb = this.$('cover-avatar-thumb');
    if (thumb) thumb.innerHTML = AvatarModule.renderSVG(av, false);
    const playThumb = this.$('play-avatar-thumb');
    if (playThumb) playThumb.innerHTML = AvatarModule.renderSVG(av, false);

    if (this.$('cover-player-name')) this.$('cover-player-name').textContent = av.name;
    if (this.$('cover-star-count')) this.$('cover-star-count').textContent = av.stars;
    if (this.$('cover-trophy-count')) this.$('cover-trophy-count').textContent = av.trophies;
    if (this.$('cover-wrongbook-count')) this.$('cover-wrongbook-count').textContent = QuizLogicEngine.wrongBook.length;
    if (this.$('cover-bank-total')) this.$('cover-bank-total').textContent = QuizLogicEngine.getAllQuestions().length;

    const btnPS = this.$('btn-open-practice-sets');
    if (btnPS) btnPS.textContent = `📋 篩選測驗練習 (${QuizLogicEngine.booklets.length})`;

    const gLabel = QuizDataModule.GRADE_LABELS[this.state.grade];
    const sLabel = QuizDataModule.SUBJECT_LABELS[this.state.subject];
    const startLabel = this.$('btn-start-label');
    if (startLabel) {
      startLabel.innerHTML = `
        <span class="text-xl sm:text-2xl font-black tracking-wide">${gLabel}</span>
        <span class="text-lg sm:text-xl font-extrabold text-popYellow mt-0.5">${sLabel}，${this.state.count}題</span>
      `;
    }

    if (this.$('btn-cover-zhuyin')) {
      this.$('btn-cover-zhuyin').textContent = `ㄅㄆㄇ 注音輔助：${this.state.zhuyin ? '開啟' : '關閉'}`;
      this.$('btn-cover-zhuyin').className = `toy-pill ${this.state.zhuyin ? 'bg-popYellow' : 'bg-slate-200'} text-ink px-3 py-2.5 text-sm sm:text-base cursor-pointer text-center w-full`;
    }
    if (this.$('btn-cover-tts')) {
      this.$('btn-cover-tts').textContent = `🗣️ 自動語音讀題：${this.state.autoTTS ? '開啟' : '關閉'}`;
      this.$('btn-cover-tts').className = `toy-pill ${this.state.autoTTS ? 'bg-popMint' : 'bg-slate-200'} text-ink px-3 py-2.5 text-sm sm:text-base cursor-pointer text-center w-full`;
    }
  },

  bindCover() {
    this.$('select-grade')?.addEventListener('change', e => { this.state.grade = e.target.value; this.refreshCoverUI(); });
    this.$('select-subject')?.addEventListener('change', e => { this.state.subject = e.target.value; this.refreshCoverUI(); });
    this.$('select-difficulty')?.addEventListener('change', e => { this.state.difficulty = e.target.value; this.refreshCoverUI(); });
    this.$('select-count')?.addEventListener('change', e => { this.state.count = Number(e.target.value) || 5; this.refreshCoverUI(); });

    this.$('btn-cover-zhuyin')?.addEventListener('click', () => {
      this.state.zhuyin = !this.state.zhuyin;
      QuizLogicEngine.playSFX('click');
      this.refreshCoverUI();
    });
    this.$('btn-cover-tts')?.addEventListener('click', () => {
      this.state.autoTTS = !this.state.autoTTS;
      QuizLogicEngine.playSFX('click');
      this.refreshCoverUI();
    });

    const toggleProjector = () => {
      this.state.projector = !this.state.projector;
      this.$('app-stage')?.classList.toggle('projector-mode', this.state.projector);
      if (this.$('btn-cover-projector')) this.$('btn-cover-projector').textContent = `🖥️ 大字投影：${this.state.projector ? '開' : '關'}`;
      QuizLogicEngine.playSFX('click');
    };
    this.$('btn-cover-projector')?.addEventListener('click', toggleProjector);
    this.$('btn-play-projector')?.addEventListener('click', toggleProjector);

    this.$('btn-cover-bgm')?.addEventListener('click', () => {
      const on = QuizLogicEngine.toggleBGM();
      this.$('btn-cover-bgm').textContent = on ? '🎵 音樂開' : '🎵 音樂關';
      this.$('btn-cover-bgm').className = `toy-pill ${on ? 'bg-popMint' : 'bg-popYellow'} text-ink px-3.5 py-1.5 text-sm sm:text-base cursor-pointer text-center w-full`;
    });

    this.$('btn-cover-sound')?.addEventListener('click', () => {
      QuizLogicEngine.soundOn = !QuizLogicEngine.soundOn;
      this.$('btn-cover-sound').textContent = QuizLogicEngine.soundOn ? '🔊 音效開' : '🔇 音效關';
      this.$('btn-cover-sound').className = `toy-pill ${QuizLogicEngine.soundOn ? 'bg-popMint' : 'bg-slate-200'} text-ink px-3.5 py-1.5 text-sm sm:text-base cursor-pointer text-center w-full`;
    });

    const wireToggle = (btnId, prop, descId, onText, offText) => {
      this.$(btnId)?.addEventListener('click', () => {
        this.state[prop] = !this.state[prop];
        const on = this.state[prop];
        const btn = this.$(btnId);
        if (btn) {
          btn.textContent = on ? '開啟中' : '關閉中';
          btn.className = `toy-btn ${on ? 'bg-popMint' : 'bg-slate-200'} text-ink px-4 py-2 text-base sm:text-lg cursor-pointer shrink-0`;
        }
        if (this.$(descId)) this.$(descId).textContent = on ? onText : offText;
        QuizLogicEngine.playSFX('click');
      });
    };
    wireToggle('btn-toggle-pk', 'pkMode', 'cover-pk-desc', '🔵 藍隊 vs 🔴 紅隊輪流作答', '單人挑戰模式');
    wireToggle('btn-toggle-timer', 'timerMode', 'cover-timer-desc', '每題限時 15 秒搶答！', '悠閒模式（不限時）');
    wireToggle('btn-toggle-lives', 'livesMode', 'cover-lives-desc', '答錯扣 1 顆愛心（共 3 顆）', '無限愛心（輕鬆練習）');
    wireToggle('btn-toggle-shuffle', 'shuffleOpts', 'cover-shuffle-desc', '每次重排選項順序', '維持題庫原順序');

    this.$('btn-start-game')?.addEventListener('click', () => {
      QuizLogicEngine.playSFX('click');
      const qs = QuizLogicEngine.pickQuestions(this.state);
      this.startSession(qs, { title: '' });
    });

    this.$('btn-launch-memory')?.addEventListener('click', () => ClassroomExtrasModule.startMemoryGame());
    this.$('btn-launch-monopoly')?.addEventListener('click', () => ClassroomExtrasModule.startMonopolyGame());
    this.$('btn-launch-2p')?.addEventListener('click', () => ClassroomExtrasModule.start2PGame());
    this.$('btn-launch-rush')?.addEventListener('click', () => ClassroomExtrasModule.startRushGame());
  },

  startSession(questions, opts = {}) {
    if (!questions || questions.length === 0) {
      this.showToast('目前沒有題目可以挑戰喔！', '⚠️');
      return;
    }
    this.state.questions = questions;
    this.state.currentIndex = 0;
    this.state.score = 0;
    this.state.combo = 0;
    this.state.maxCombo = 0;
    this.state.lives = QuizDataModule.GAME_CONFIG.maxLives;
    this.state.blueScore = 0;
    this.state.redScore = 0;
    this.state.turn = 'blue';
    this.state.used5050 = 1;
    this.state.usedHint = 1;
    this.state.wrongInRound = [];
    this.state.examMode = !!opts.examMode;
    this.state.isWrongBookDrill = !!opts.isWrongBookDrill;
    this.state.activeBookletTitle = opts.title || '';

    this.switchView('view-play');
    this.renderQuestion();
  },

  renderQuestion() {
    const s = this.state;
    const q = s.questions[s.currentIndex];
    if (!q) return this.finishSession();
    s.answered = false;

    this.$('play-progress-pill').textContent = `第 ${s.currentIndex + 1} / ${s.questions.length} 題`;
    const scopeText = s.activeBookletTitle || `${QuizDataModule.GRADE_LABELS[q.grade] || ''}・${QuizDataModule.SUBJECT_LABELS[q.subject] || ''}・${QuizDataModule.DIFF_LABELS[q.difficulty] || ''}`;
    this.$('play-scope-pill').textContent = scopeText;
    this.$('play-exam-mode-pill')?.classList.toggle('hidden', !s.examMode);
    this.$('play-score-pill').textContent = `⭐ ${s.score} 分`;

    const comboPill = this.$('play-combo-pill');
    if (s.combo >= 2) {
      comboPill.textContent = `🔥 ${s.combo} 連擊`;
      comboPill.classList.remove('hidden');
    } else {
      comboPill.classList.add('hidden');
    }

    const livesPill = this.$('play-lives-pill');
    if (s.livesMode) {
      livesPill.classList.remove('hidden');
      livesPill.textContent = '❤️'.repeat(Math.max(0, s.lives)) || '💔';
    } else {
      livesPill.classList.add('hidden');
    }

    const pkBoard = this.$('play-pk-scoreboard');
    const turnInd = this.$('play-turn-indicator');
    if (s.pkMode) {
      pkBoard?.classList.remove('hidden');
      turnInd?.classList.remove('hidden');
      this.$('pk-blue-badge').textContent = `🔵 藍隊：${s.blueScore}`;
      this.$('pk-red-badge').textContent = `🔴 紅隊：${s.redScore}`;
      turnInd.textContent = s.turn === 'blue' ? '🔵 輪到藍隊作答' : '🔴 輪到紅隊作答';
      turnInd.className = `toy-pill ${s.turn === 'blue' ? 'bg-sky-300 text-ink' : 'bg-rose-400 text-white'} px-4 py-1 text-sm sm:text-base font-black`;
    } else {
      pkBoard?.classList.add('hidden');
      turnInd?.classList.add('hidden');
    }

    this.$('play-question-meta').textContent = `題號 #${s.currentIndex + 1}`;
    this.$('play-hint-box')?.classList.add('hidden');
    this.$('play-feedback-panel')?.classList.add('hidden');

    // 道具按鈕
    const b5050 = this.$('btn-item-5050');
    const bHint = this.$('btn-item-hint');
    if (b5050) { b5050.textContent = `✂️ 刪去錯項 (${s.used5050})`; b5050.disabled = s.used5050 <= 0; }
    if (bHint) { bHint.textContent = `💡 魔法提示 (${s.usedHint})`; bHint.disabled = s.usedHint <= 0; }

    // 閱讀測驗 / 聽力題 / 一般題顯示
    const passageBox = this.$('play-reading-passage-box');
    const audioBox = this.$('play-audio-only-box');
    const qTextEl = this.$('play-question-text');
    const badgeSpecial = this.$('play-special-type-badge');

    const isReading = q.q.includes('【閱讀短文】') && q.q.includes('【問題】');
    if (isReading) {
      const parts = q.q.split('【問題】');
      passageBox?.classList.remove('hidden');
      audioBox?.classList.add('hidden');
      badgeSpecial?.classList.remove('hidden');
      badgeSpecial.textContent = '📖 閱讀理解題';
      this.$('play-reading-body').innerHTML = QuizLogicEngine.toZhuyinHTML(parts[0].replace('【閱讀短文】', '').trim(), s.zhuyin);
      qTextEl.innerHTML = QuizLogicEngine.toZhuyinHTML(parts[1].trim(), s.zhuyin);
    } else if (q.audioOnly) {
      passageBox?.classList.add('hidden');
      audioBox?.classList.remove('hidden');
      badgeSpecial?.classList.remove('hidden');
      badgeSpecial.textContent = '🎧 聽力辨識題';
      qTextEl.textContent = '（請點擊上方按鈕聽題目發音後作答）';
    } else {
      passageBox?.classList.add('hidden');
      audioBox?.classList.add('hidden');
      badgeSpecial?.classList.add('hidden');
      qTextEl.innerHTML = QuizLogicEngine.toZhuyinHTML(q.q, s.zhuyin);
    }

    // 數學圖解 SVG
    const visBox = this.$('play-visual-box');
    if (q.visual) {
      visBox?.classList.remove('hidden');
      this.$('play-visual-svg').innerHTML = QuizLogicEngine.renderVisualSVG(q.visual);
      this.$('play-visual-caption').textContent = q.visual.caption || '🎨 數學圖解';
    } else {
      visBox?.classList.add('hidden');
    }

    // 選項洗牌
    const indexed = q.opts.map((text, idx) => ({ text, isCorrect: idx === q.ans }));
    s.currentOpts = s.shuffleOpts ? QuizLogicEngine.shuffle(indexed) : indexed;

    const grid = this.$('play-options-grid');
    const letters = ['A', 'B', 'C', 'D'];
    grid.innerHTML = '';
    s.currentOpts.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.idx = String(i);
      btn.className = 'opt-btn toy-btn bg-white hover:bg-[#FFF4CC] text-ink px-4 py-4 sm:py-5 text-left flex items-center gap-3 cursor-pointer';
      btn.innerHTML = `
        <span class="w-9 h-9 rounded-full bg-popYellow border-2 border-ink flex items-center justify-center text-base font-black shrink-0">${letters[i] || i + 1}</span>
        <span class="opt-text-span text-lg sm:text-2xl font-black leading-snug">${QuizLogicEngine.toZhuyinHTML(opt.text, s.zhuyin)}</span>
      `;
      btn.addEventListener('click', () => this.submitAnswer(i));
      grid.appendChild(btn);
    });

    if (s.autoTTS && !q.audioOnly) {
      QuizLogicEngine.speak(q.q, q.subject === 'english' ? 'en-US' : 'zh-TW');
    } else if (q.audioOnly) {
      QuizLogicEngine.speak(q.audioText || q.q, 'en-US');
    }

    if (s.timerMode) this.startTimer();
    else this.$('play-timer-pill')?.classList.add('hidden');
  },

  startTimer() {
    this.stopTimer();
    this.state.timeLeft = QuizDataModule.GAME_CONFIG.timerSeconds;
    const pill = this.$('play-timer-pill');
    if (pill) {
      pill.classList.remove('hidden');
      pill.textContent = `⏱️ ${this.state.timeLeft}s`;
    }
    this.state.timerId = setInterval(() => {
      this.state.timeLeft -= 1;
      if (pill) pill.textContent = `⏱️ ${this.state.timeLeft}s`;
      if (this.state.timeLeft <= 0) {
        this.stopTimer();
        this.submitAnswer(-1);
      }
    }, 1000);
  },

  stopTimer() {
    if (this.state.timerId) {
      clearInterval(this.state.timerId);
      this.state.timerId = null;
    }
  },

  submitAnswer(idx) {
    const s = this.state;
    if (s.answered) return;
    s.answered = true;
    this.stopTimer();

    const q = s.questions[s.currentIndex];
    const isCorrect = idx >= 0 && s.currentOpts[idx] && s.currentOpts[idx].isCorrect;

    const btns = Array.from(this.$('play-options-grid').querySelectorAll('button'));
    btns.forEach((btn, i) => {
      btn.disabled = true;
      if (s.currentOpts[i]?.isCorrect) {
        btn.classList.remove('bg-white', 'hover:bg-[#FFF4CC]');
        btn.classList.add('bg-popMint');
      } else if (i === idx && !isCorrect) {
        btn.classList.remove('bg-white', 'hover:bg-[#FFF4CC]');
        btn.classList.add('bg-rose-300', 'animate-wrong-shake');
      }
    });

    if (isCorrect) {
      QuizLogicEngine.playSFX('correct');
      s.combo += 1;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
      const pts = 20 + (s.combo >= 2 ? 10 : 0);
      s.score += pts;
      if (s.pkMode) {
        if (s.turn === 'blue') s.blueScore += pts;
        else s.redScore += pts;
      }
      if (s.isWrongBookDrill) {
        QuizLogicEngine.removeWrongQuestionByText(q.q);
        AvatarModule.addRewards(2, 0);
      }
    } else {
      QuizLogicEngine.playSFX('wrong');
      s.combo = 0;
      s.wrongInRound.push(q);
      QuizLogicEngine.addWrongQuestion(q);
      if (s.livesMode) s.lives = Math.max(0, s.lives - 1);
    }

    if (s.pkMode) s.turn = s.turn === 'blue' ? 'red' : 'blue';

    const panel = this.$('play-feedback-panel');
    panel.classList.remove('hidden');
    panel.className = `rounded-2xl border-[3px] border-ink p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isCorrect ? 'bg-[#DCFCE7]' : 'bg-[#FEE2E2]'}`;
    this.$('play-feedback-icon').textContent = isCorrect ? '🎉' : (idx === -1 ? '⏰' : '💪');
    this.$('play-feedback-title').textContent = isCorrect ? `答對了！＋${20 + (s.combo >= 2 ? 10 : 0)} 分` : (idx === -1 ? '時間到囉！' : '再接再厲！');
    this.$('play-feedback-explain').textContent = q.explain || '你已經很棒了，繼續下一題！';
    this.$('btn-next-label').textContent = (s.currentIndex + 1 >= s.questions.length || (s.livesMode && s.lives <= 0)) ? '查看結算 🏆' : '下一題 →';
  },

  bindPlay() {
    this.$('btn-next-question')?.addEventListener('click', () => {
      QuizLogicEngine.playSFX('click');
      if (this.state.livesMode && this.state.lives <= 0) return this.finishSession();
      this.state.currentIndex += 1;
      if (this.state.currentIndex >= this.state.questions.length) this.finishSession();
      else this.renderQuestion();
    });

    this.$('btn-quit-to-cover')?.addEventListener('click', () => {
      QuizLogicEngine.playSFX('click');
      this.refreshCoverUI();
      this.switchView('view-cover');
    });

    this.$('btn-play-zhuyin')?.addEventListener('click', () => {
      this.state.zhuyin = !this.state.zhuyin;
      QuizLogicEngine.playSFX('click');
      this.renderQuestion();
    });

    this.$('btn-play-read-now')?.addEventListener('click', () => {
      const q = this.state.questions[this.state.currentIndex];
      if (q) QuizLogicEngine.speak(q.audioText || q.q, q.subject === 'english' ? 'en-US' : 'zh-TW');
    });

    this.$('btn-play-audio-prompt')?.addEventListener('click', () => {
      const q = this.state.questions[this.state.currentIndex];
      if (q) QuizLogicEngine.speak(q.audioText || q.q, 'en-US');
    });

    this.$('btn-item-5050')?.addEventListener('click', () => {
      if (this.state.used5050 <= 0 || this.state.answered) return;
      this.state.used5050 -= 1;
      const btns = Array.from(this.$('play-options-grid').querySelectorAll('button'));
      let removed = 0;
      btns.forEach((btn, i) => {
        if (!this.state.currentOpts[i]?.isCorrect && removed < 2) {
          btn.disabled = true;
          btn.classList.add('opacity-35');
          removed++;
        }
      });
      this.$('btn-item-5050').textContent = `✂️ 刪去錯項 (${this.state.used5050})`;
      this.$('btn-item-5050').disabled = true;
      QuizLogicEngine.playSFX('click');
    });

    this.$('btn-item-hint')?.addEventListener('click', () => {
      if (this.state.usedHint <= 0 || this.state.answered) return;
      this.state.usedHint -= 1;
      const q = this.state.questions[this.state.currentIndex];
      const box = this.$('play-hint-box');
      box.textContent = `💡 魔法提示：${(q.explain || '仔細再讀一次題目喔！').slice(0, 22)}...`;
      box.classList.remove('hidden');
      this.$('btn-item-hint').textContent = `💡 魔法提示 (${this.state.usedHint})`;
      this.$('btn-item-hint').disabled = true;
      QuizLogicEngine.playSFX('click');
    });

    // 鍵盤快速作答 (A~D / Enter)
    window.addEventListener('keydown', e => {
      if (this.$('view-play')?.classList.contains('hidden')) return;
      const key = e.key.toLowerCase();
      if (['a', 'b', 'c', 'd'].includes(key) && !this.state.answered) {
        const idx = ['a', 'b', 'c', 'd'].indexOf(key);
        if (idx < this.state.currentOpts.length) this.submitAnswer(idx);
      } else if (key === 'enter' && this.state.answered) {
        this.$('btn-next-question')?.click();
      }
    });
  },

  finishSession() {
    this.stopTimer();
    const s = this.state;
    const total = s.questions.length || 1;
    const correctCount = Math.max(0, total - s.wrongInRound.length);
    const acc = Math.round((correctCount / total) * 100);

    AvatarModule.addRewards(acc >= 80 ? 5 : 2, acc === 100 ? 1 : 0);
    QuizLogicEngine.playSFX('win');
    if (acc >= 60) this.launchConfetti();

    this.$('summary-total-score').textContent = `${s.score} 分`;
    this.$('summary-accuracy').textContent = `${acc}%`;
    this.$('summary-max-combo').textContent = `${s.maxCombo} 連擊`;
    this.$('summary-rank-title').textContent = acc === 100 ? '滿分知識小天王' : acc >= 80 ? '課堂閃耀之星' : acc >= 60 ? '努力進步小勇士' : '繼續加油小種子';

    const pkBanner = this.$('summary-pk-winner-banner');
    if (s.pkMode) {
      pkBanner.classList.remove('hidden');
      pkBanner.textContent = s.blueScore > s.redScore ? '🏆 藍隊獲勝！' : s.redScore > s.blueScore ? '🏆 紅隊獲勝！' : '🤝 兩隊平手！';
    } else {
      pkBanner.classList.add('hidden');
    }

    const review = this.$('summary-review-list');
    review.innerHTML = s.wrongInRound.length === 0
      ? `<div class="rounded-2xl bg-[#DCFCE7] border-2 border-ink p-4 text-center font-black text-emerald-800">🎉 太厲害了！本次闖關全部答對，沒有任何錯題！</div>`
      : s.wrongInRound.map((q, i) => `
          <div class="rounded-2xl bg-[#FFF4CC] border-2 border-ink p-3 text-sm font-bold text-ink">
            <div class="font-black text-popPink">錯題 ${i + 1}：${q.q}</div>
            <div class="text-emerald-700 mt-1">正解：${q.opts[q.ans]}</div>
            <div class="text-ink/75 text-xs mt-0.5">${q.explain || ''}</div>
          </div>
        `).join('');

    const retryBtn = this.$('btn-retry-wrong');
    if (s.wrongInRound.length > 0) {
      retryBtn.classList.remove('hidden');
      this.$('summary-wrong-count').textContent = s.wrongInRound.length;
    } else {
      retryBtn.classList.add('hidden');
    }

    this.switchView('view-summary');
    this.refreshCoverUI();
  },

  bindSummary() {
    this.$('btn-back-cover')?.addEventListener('click', () => {
      QuizLogicEngine.playSFX('click');
      this.refreshCoverUI();
      this.switchView('view-cover');
    });
    this.$('btn-play-again')?.addEventListener('click', () => {
      QuizLogicEngine.playSFX('click');
      this.startSession(QuizLogicEngine.pickQuestions(this.state), { title: this.state.activeBookletTitle });
    });
    this.$('btn-retry-wrong')?.addEventListener('click', () => {
      if (this.state.wrongInRound.length > 0) {
        this.startSession([...this.state.wrongInRound], { title: '🔁 錯題再練習' });
      }
    });
    this.$('btn-download-cert')?.addEventListener('click', () => this.downloadCertificate());
  },

  downloadCertificate() {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 640;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFDF2';
      ctx.fillRect(0, 0, 960, 640);
      ctx.strokeStyle = '#1E1B2E';
      ctx.lineWidth = 12;
      ctx.roundRect(24, 24, 912, 592, 28);
      ctx.stroke();

      ctx.fillStyle = '#2563EB';
      ctx.font = 'bold 46px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🏆 星星魔法闖關樂園 榮譽獎狀', 480, 140);

      ctx.fillStyle = '#1E1B2E';
      ctx.font = 'bold 34px "Noto Sans TC", sans-serif';
      ctx.fillText(`頒發給：${AvatarModule.state.name}`, 480, 260);
      ctx.font = 'bold 28px "Noto Sans TC", sans-serif';
      ctx.fillText(`本次得分：${this.state.score} 分　｜　最高連擊：${this.state.maxCombo} 連擊`, 480, 340);
      ctx.fillStyle = '#FF7A00';
      ctx.font = 'bold 32px "Noto Sans TC", sans-serif';
      ctx.fillText(`獲得稱號：${this.$('summary-rank-title')?.textContent || '課堂知識王'}`, 480, 420);

      ctx.fillStyle = '#64748B';
      ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
      ctx.fillText('AMY老書教你來讀冊 ・ ' + new Date().toLocaleDateString('zh-TW'), 480, 540);

      const link = document.createElement('a');
      link.download = `榮譽獎狀_${AvatarModule.state.name}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      this.showToast('已成功下載榮譽獎狀！', '📜');
    } catch (e) {
      this.showToast('獎狀產生失敗，請稍後再試', '⚠️');
    }
  },

  bindEditor() {
    this.$('btn-open-editor')?.addEventListener('click', () => {
      this.$('modal-editor')?.classList.remove('hidden');
      this.renderCustomList();
    });
    this.$('btn-close-editor')?.addEventListener('click', () => {
      this.$('modal-editor')?.classList.add('hidden');
      this.refreshCoverUI();
    });

    this.$('form-add-question')?.addEventListener('submit', e => {
      e.preventDefault();
      const q = {
        id: 'cus-' + Date.now(),
        grade: this.$('ed-grade').value,
        subject: this.$('ed-subject').value,
        difficulty: this.$('ed-difficulty').value,
        q: this.$('ed-question').value.trim(),
        opts: [
          this.$('ed-opt0').value.trim(),
          this.$('ed-opt1').value.trim(),
          this.$('ed-opt2').value.trim(),
          this.$('ed-opt3').value.trim()
        ],
        ans: 0,
        explain: this.$('ed-explain').value.trim() || '老師自訂題目解析',
        audioOnly: !!this.$('ed-audio-only')?.checked
      };
      QuizLogicEngine.customBank.unshift(q);
      QuizLogicEngine.saveCustomBank();
      e.target.reset();
      this.renderCustomList();
      this.refreshCoverUI();
      this.showToast('已加入自訂題庫！', '✅');
    });
  },

  renderCustomList() {
    const list = this.$('ed-custom-list');
    if (!list) return;
    if (QuizLogicEngine.customBank.length === 0) {
      list.innerHTML = `<div class="text-slate-500 text-center py-3">目前還沒有自訂題目喔！</div>`;
      return;
    }
    list.innerHTML = QuizLogicEngine.customBank.map((q, idx) => `
      <div class="rounded-xl bg-white border-2 border-ink p-2.5 flex items-center justify-between gap-2">
        <div class="truncate">📌 ${q.q}</div>
        <button data-del-idx="${idx}" type="button" class="toy-pill bg-rose-200 px-2.5 py-0.5 text-xs cursor-pointer">刪除</button>
      </div>
    `).join('');
    list.querySelectorAll('[data-del-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        QuizLogicEngine.customBank.splice(Number(btn.dataset.delIdx), 1);
        QuizLogicEngine.saveCustomBank();
        this.renderCustomList();
        this.refreshCoverUI();
      });
    });
  },

  bindWrongBookModal() {
    const render = () => {
      const wb = QuizLogicEngine.wrongBook;
      this.$('wb-drill-count').textContent = wb.length;
      const list = this.$('wrongbook-list');
      if (!list) return;
      list.innerHTML = wb.length === 0
        ? `<div class="rounded-2xl bg-white border-2 border-ink p-6 text-center font-black text-emerald-700">🎉 太棒了！目前錯題本是空的！</div>`
        : wb.map(q => `
            <div class="rounded-2xl bg-white border-2 border-ink p-3 space-y-1">
              <div class="font-black text-ink">${q.q}</div>
              <div class="text-xs font-bold text-emerald-700">正解：${q.opts[q.ans]}</div>
            </div>
          `).join('');
    };
    this.$('btn-open-wrongbook')?.addEventListener('click', () => { render(); this.$('modal-wrongbook')?.classList.remove('hidden'); });
    this.$('btn-close-wrongbook')?.addEventListener('click', () => this.$('modal-wrongbook')?.classList.add('hidden'));
    this.$('btn-clear-wrongbook')?.addEventListener('click', () => {
      QuizLogicEngine.wrongBook = [];
      QuizLogicEngine.saveWrongBook();
      render();
      this.refreshCoverUI();
    });
    this.$('btn-start-wrongbook-drill')?.addEventListener('click', () => {
      if (QuizLogicEngine.wrongBook.length === 0) return this.showToast('錯題本目前是空的喔！', '✨');
      this.$('modal-wrongbook')?.classList.add('hidden');
      this.startSession([...QuizLogicEngine.wrongBook], { title: '📕 錯題本弱點特訓', isWrongBookDrill: true });
    });
  },

  bindPracticeSetsModal() {
    const render = () => {
      const list = this.$('practice-sets-list');
      const countEl = this.$('practice-sets-count');
      if (countEl) countEl.textContent = `目前題本：${QuizLogicEngine.booklets.length} 份`;
      if (!list) return;
      list.innerHTML = QuizLogicEngine.booklets.map((bk, idx) => `
        <div class="rounded-2xl bg-white border-[3px] border-ink p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="text-base sm:text-lg font-black text-ink">${bk.title}</div>
            <p class="text-xs sm:text-sm font-bold text-ink/75 mt-0.5">${bk.desc || ''}（共 ${bk.questions.length} 題）</p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <button data-bk-idx="${idx}" data-mode="seq" type="button" class="toy-btn bg-popMint text-ink px-3.5 py-2 text-xs sm:text-sm cursor-pointer">▶ 開始練習</button>
            <button data-bk-idx="${idx}" data-mode="rand" type="button" class="toy-btn bg-popYellow text-ink px-3.5 py-2 text-xs sm:text-sm cursor-pointer">🔀 隨機挑戰</button>
          </div>
        </div>
      `).join('');
      list.querySelectorAll('[data-bk-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const bk = QuizLogicEngine.booklets[Number(btn.dataset.bkIdx)];
          const qs = btn.dataset.mode === 'rand' ? QuizLogicEngine.shuffle(bk.questions) : [...bk.questions];
          this.$('modal-practice-sets')?.classList.add('hidden');
          this.startSession(qs, { title: bk.title });
        });
      });
    };
    this.$('btn-open-practice-sets')?.addEventListener('click', () => { render(); this.$('modal-practice-sets')?.classList.remove('hidden'); });
    this.$('btn-close-practice-sets')?.addEventListener('click', () => this.$('modal-practice-sets')?.classList.add('hidden'));
  },

  bindAvatarModal() {
    let activeCat = 'festival';
    let isBack = false;
    let draft = null;

    const renderModal = () => {
      if (!draft) return;
      this.$('av-star-balance').textContent = AvatarModule.state.stars;
      this.$('av-preview-stage').innerHTML = AvatarModule.renderSVG(draft, isBack);
      this.$('av-owned-counter').textContent = `${AvatarModule.state.owned.length} 件已擁有`;

      // 檢查目前試穿中有幾件還沒購買、需要多少星星
      const unownedInDraft = Object.values(draft.equipped)
        .filter(id => !AvatarModule.isOwned(id))
        .map(id => AvatarModule.ITEMS.find(i => i.id === id))
        .filter(Boolean);
      const uniqueUnowned = Array.from(new Map(unownedInDraft.map(i => [i.id, i])).values());
      const needStars = uniqueUnowned.reduce((sum, i) => sum + (i.price || 0), 0);

      const statusEl = this.$('av-preview-status');
      const saveBtn = this.$('btn-av-save');
      if (uniqueUnowned.length > 0) {
        statusEl.textContent = `👀 試穿預覽中（含 ${uniqueUnowned.length} 件未解鎖，共 ⭐ ${needStars}）`;
        if (saveBtn) {
          saveBtn.textContent = AvatarModule.state.stars >= needStars
            ? `✨ 解鎖並儲存新造型（⭐ -${needStars}）`
            : `🔒 星星不足（試穿預覽中，需要 ⭐ ${needStars}）`;
        }
      } else {
        statusEl.textContent = isBack ? '🔄 背面造型預覽' : '✅ 正面造型預覽';
        if (saveBtn) saveBtn.textContent = '💾 儲存新造型與暱稱';
      }

      const tabs = this.$('av-category-tabs');
      tabs.innerHTML = AvatarModule.CATEGORIES.map(c => `
        <button data-cat="${c.id}" type="button" class="toy-pill ${activeCat === c.id ? 'bg-popYellow' : 'bg-white'} text-ink px-3 py-1 text-xs shrink-0 cursor-pointer">${c.label}</button>
      `).join('');
      tabs.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { activeCat = b.dataset.cat; renderModal(); }));

      const catObj = AvatarModule.CATEGORIES.find(c => c.id === activeCat);
      this.$('av-category-title').textContent = catObj.label;
      this.$('av-category-desc').textContent = catObj.desc;

      const items = AvatarModule.ITEMS.filter(i => i.cat === activeCat);
      const grid = this.$('av-items-grid');
      grid.innerHTML = items.map(it => {
        const owned = AvatarModule.isOwned(it.id);
        const equipped = draft.equipped[it.cat] === it.id;
        let stateLabel = owned ? '已擁有' : `⭐ ${it.price}（可試穿）`;
        if (equipped) stateLabel = owned ? '穿戴中' : `👀 試穿中 ⭐${it.price}`;
        return `
          <button data-item="${it.id}" type="button" class="pikmin-item-card p-2.5 flex flex-col items-center gap-1 cursor-pointer ${equipped ? 'is-preview' : ''}">
            <span class="text-2xl">${it.icon}</span>
            <span class="text-xs font-black text-ink">${it.name}</span>
            <span class="text-[11px] font-bold ${owned ? 'text-emerald-600' : 'text-popOrange'}">${stateLabel}</span>
          </button>
        `;
      }).join('');
      grid.querySelectorAll('[data-item]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = AvatarModule.ITEMS.find(i => i.id === btn.dataset.item);
          if (!item) return;
          // 即使星星不夠也直接套用到試穿預覽（draft），不立刻扣點
          draft.equipped[item.cat] = item.id;
          QuizLogicEngine.playSFX('click');
          renderModal();
        });
      });
    };

    const open = () => {
      draft = JSON.parse(JSON.stringify(AvatarModule.state));
      isBack = false;
      this.$('input-av-name').value = draft.name;
      this.$('modal-avatar')?.classList.remove('hidden');
      renderModal();
    };
    const close = () => this.$('modal-avatar')?.classList.add('hidden');

    this.$('btn-open-avatar')?.addEventListener('click', open);
    this.$('btn-close-avatar')?.addEventListener('click', close);
    this.$('btn-av-bottom-close')?.addEventListener('click', close);
    this.$('btn-av-flip-view')?.addEventListener('click', () => { isBack = !isBack; renderModal(); });
    this.$('btn-av-boy')?.addEventListener('click', () => { draft.gender = 'boy'; renderModal(); });
    this.$('btn-av-girl')?.addEventListener('click', () => { draft.gender = 'girl'; renderModal(); });

    // 🎲 隨機搭：從所有分類隨機挑選造型試穿
    this.$('btn-av-random')?.addEventListener('click', () => {
      if (!draft) return;
      AvatarModule.CATEGORIES.forEach(c => {
        const pool = AvatarModule.ITEMS.filter(i => i.cat === c.id);
        if (pool.length > 0) {
          const picked = pool[Math.floor(Math.random() * pool.length)];
          draft.equipped[c.id] = picked.id;
        }
      });
      QuizLogicEngine.playSFX('click');
      renderModal();
      this.showToast('已為你隨機搭配一套造型試穿！', '🎲');
    });

    // ↩️ 還原成目前正式已儲存的造型
    this.$('btn-av-reset-preview')?.addEventListener('click', () => {
      draft = JSON.parse(JSON.stringify(AvatarModule.state));
      QuizLogicEngine.playSFX('click');
      renderModal();
      this.showToast('已還原成原本的造型！', '↩️');
    });

    this.$('btn-av-save')?.addEventListener('click', () => {
      const unownedInDraft = Object.values(draft.equipped)
        .filter(id => !AvatarModule.isOwned(id))
        .map(id => AvatarModule.ITEMS.find(i => i.id === id))
        .filter(Boolean);
      const uniqueUnowned = Array.from(new Map(unownedInDraft.map(i => [i.id, i])).values());
      const needStars = uniqueUnowned.reduce((sum, i) => sum + (i.price || 0), 0);

      if (uniqueUnowned.length > 0) {
        if (AvatarModule.state.stars < needStars) {
          this.showToast(`星星不足喔！還差 ${needStars - AvatarModule.state.stars} 顆星星，先繼續試穿吧！`, '⚠️');
          return;
        }
        uniqueUnowned.forEach(item => AvatarModule.buyItem(item.id));
      }

      draft.name = this.$('input-av-name').value.trim() || '小花繪本娃娃';
      AvatarModule.state.name = draft.name;
      AvatarModule.state.gender = draft.gender;
      AvatarModule.state.equipped = draft.equipped;
      AvatarModule.save();
      this.refreshCoverUI();
      close();
      this.showToast('新造型與暱稱已儲存！', '💾');
    });
  }
};
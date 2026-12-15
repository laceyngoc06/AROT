/**
 * 聖殿古卷塔羅室 · 純原生 JavaScript 單頁式應用程式（SPA）主控模組
 * Zero TypeScript, Zero Framework Dependencies, GitHub Pages Static Ready
 */

import { CARD_BACK_IMAGE, MAJOR_ARCANA, SPREADS } from './arcana-data.js';
import { playDrawChime, playRevealChime, playShuffleChime } from './audio.js';
import { renderCardVisualMarkup } from './svg-plates.js';

const STORAGE_KEYS = {
  theme: 'sanctum_tarot_theme_v1',
  journal: 'sanctum_tarot_journal_v1',
  sound: 'sanctum_tarot_sound_v1',
};

const VALID_ROUTES = ['sanctuary', 'archive', 'spreads', 'journal'];

const state = {
  route: 'sanctuary',
  theme: 'parchment',
  soundEnabled: true,
  selectedSpreadId: 'single',
  includeReversed: true,
  ritualPhase: 'SETUP', // 'SETUP' | 'DRAWING' | 'REVEALED'
  shuffledDeck: [],
  drawnCards: [], // [{ card, isReversed, isFlipped, position }]
  savedCurrentReading: false,
  archiveElement: 'all',
  archiveQuery: '',
};

/* ==========================================================================
   DOM References
   ========================================================================== */

const el = {
  rootHtml: document.documentElement,
  navLinks: document.querySelectorAll('.nav-link'),
  mobileNavLinks: document.querySelectorAll('.mobile-nav-link'),
  mobileMenuToggle: document.getElementById('mobile-menu-toggle'),
  mobileNavDrawer: document.getElementById('mobile-nav-drawer'),
  views: {
    sanctuary: document.getElementById('view-sanctuary'),
    archive: document.getElementById('view-archive'),
    spreads: document.getElementById('view-spreads'),
    journal: document.getElementById('view-journal'),
  },
  btnStartReading: document.getElementById('btn-start-reading'),
  heroEnterTable: document.getElementById('hero-enter-table'),
  btnThemeToggle: document.getElementById('btn-theme-toggle'),
  btnSoundToggle: document.getElementById('btn-sound-toggle'),

  readingTable: document.getElementById('reading-table'),
  phaseIndicator: document.getElementById('phase-indicator'),
  questionInput: document.getElementById('question-input'),
  promptButtons: document.querySelectorAll('.prompt-btn'),
  spreadTabButtons: document.querySelectorAll('[data-spread]'),
  toggleReversed: document.getElementById('toggle-reversed'),
  selectedSpreadBrief: document.getElementById('selected-spread-brief'),
  btnShuffleDeck: document.getElementById('btn-shuffle-deck'),
  btnResetRitual: document.getElementById('btn-reset-ritual'),

  deckStage: document.getElementById('deck-stage'),
  deckInstruction: document.getElementById('deck-instruction'),
  remainingCount: document.getElementById('remaining-count'),
  btnAutoDraw: document.getElementById('btn-auto-draw'),
  cardFan: document.getElementById('card-fan'),

  spreadStage: document.getElementById('spread-stage'),
  activeReadingMeta: document.getElementById('active-reading-meta'),
  btnRevealAll: document.getElementById('btn-reveal-all'),
  btnRestartFromSpread: document.getElementById('btn-restart-from-spread'),
  spreadSlots: document.getElementById('spread-slots'),

  interpretationPanel: document.getElementById('interpretation-panel'),
  interpretationTitle: document.getElementById('interpretation-title'),
  interpretationList: document.getElementById('interpretation-list'),
  interpretationSynthesis: document.getElementById('interpretation-synthesis'),
  readingReflection: document.getElementById('reading-reflection'),
  btnSaveJournal: document.getElementById('btn-save-journal'),
  saveFeedback: document.getElementById('save-feedback'),

  archiveSearch: document.getElementById('archive-search'),
  archiveElementButtons: document.querySelectorAll('[data-element]'),
  archiveCount: document.getElementById('archive-count'),
  archiveGrid: document.getElementById('archive-grid'),

  spreadsAtlas: document.getElementById('spreads-atlas'),

  journalList: document.getElementById('journal-list'),
  btnExportJournal: document.getElementById('btn-export-journal'),
  btnClearJournal: document.getElementById('btn-clear-journal'),

  modal: document.getElementById('arcana-modal'),
  modalAccession: document.getElementById('modal-accession'),
  modalBody: document.getElementById('modal-body'),
  btnCloseModal: document.getElementById('btn-close-modal'),
};

/* ==========================================================================
   Utilities
   ========================================================================== */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSpreadById(id) {
  return SPREADS.find((s) => s.id === id) || SPREADS[0];
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

function formatDateTime(isoString) {
  const date = new Date(isoString);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

/* ==========================================================================
   Theme & Audio Preferences
   ========================================================================== */

function applyTheme(theme) {
  state.theme = theme === 'night' ? 'night' : 'parchment';
  el.rootHtml.setAttribute('data-theme', state.theme);
  try {
    localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  } catch {
    // Ignore storage errors in restricted contexts
  }
  if (el.btnThemeToggle) {
    const isNight = state.theme === 'night';
    el.btnThemeToggle.setAttribute('aria-pressed', String(isNight));
    el.btnThemeToggle.textContent = isNight ? '切換晨光羊皮紙' : '切換燭光夜讀';
  }
}

function applySoundSetting(enabled) {
  state.soundEnabled = Boolean(enabled);
  try {
    localStorage.setItem(STORAGE_KEYS.sound, state.soundEnabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
  if (el.btnSoundToggle) {
    el.btnSoundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
    el.btnSoundToggle.textContent = state.soundEnabled ? '儀式鐘磬：開啟' : '儀式鐘磬：靜音';
  }
}

/* ==========================================================================
   Hash SPA Router
   ========================================================================== */

function navigateTo(route, scrollTargetId = null) {
  const targetRoute = VALID_ROUTES.includes(route) ? route : 'sanctuary';
  state.route = targetRoute;

  if (window.location.hash !== `#${targetRoute}`) {
    window.location.hash = `#${targetRoute}`;
  }

  Object.keys(el.views).forEach((key) => {
    const viewEl = el.views[key];
    if (!viewEl) return;
    const isActive = key === targetRoute;
    viewEl.hidden = !isActive;
    viewEl.classList.toggle('is-active', isActive);
  });

  el.navLinks.forEach((link) => {
    const isCurrent = link.getAttribute('data-route') === targetRoute;
    link.classList.toggle('is-active', isCurrent);
    if (isCurrent) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  el.mobileNavLinks.forEach((link) => {
    const isCurrent = link.getAttribute('data-route') === targetRoute;
    link.classList.toggle('is-active', isCurrent);
  });

  if (el.mobileNavDrawer && !el.mobileNavDrawer.hidden) {
    el.mobileNavDrawer.hidden = true;
    el.mobileMenuToggle?.setAttribute('aria-expanded', 'false');
  }

  if (targetRoute === 'journal') {
    renderJournal();
  }

  if (scrollTargetId) {
    const targetEl = document.getElementById(scrollTargetId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function handleHashChange() {
  const rawHash = window.location.hash.replace('#', '').trim();
  const nextRoute = VALID_ROUTES.includes(rawHash) ? rawHash : 'sanctuary';
  if (nextRoute !== state.route) {
    navigateTo(nextRoute);
  }
}

/* ==========================================================================
   Reading Ritual State Machine
   ========================================================================== */

function updateSpreadSelection(spreadId) {
  state.selectedSpreadId = spreadId;
  const spread = getSpreadById(spreadId);

  el.spreadTabButtons.forEach((btn) => {
    const active = btn.getAttribute('data-spread') === spreadId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  if (el.selectedSpreadBrief) {
    el.selectedSpreadBrief.textContent = spread.brief;
  }
}

function resetRitual() {
  state.ritualPhase = 'SETUP';
  state.shuffledDeck = [];
  state.drawnCards = [];
  state.savedCurrentReading = false;

  if (el.phaseIndicator) {
    el.phaseIndicator.textContent = '步驟 1 / 3 · 設定提問與牌陣';
  }
  if (el.btnShuffleDeck) {
    el.btnShuffleDeck.disabled = false;
    el.btnShuffleDeck.textContent = '開始洗牌';
  }
  if (el.btnResetRitual) el.btnResetRitual.hidden = true;
  if (el.deckStage) el.deckStage.hidden = true;
  if (el.spreadStage) el.spreadStage.hidden = true;
  if (el.interpretationPanel) el.interpretationPanel.hidden = true;
  if (el.readingReflection) el.readingReflection.value = '';
  if (el.saveFeedback) el.saveFeedback.textContent = '';
  if (el.btnSaveJournal) {
    el.btnSaveJournal.disabled = false;
    el.btnSaveJournal.textContent = '收錄至占卜手札';
  }
}

function startShuffleRitual() {
  const spread = getSpreadById(state.selectedSpreadId);
  state.includeReversed = Boolean(el.toggleReversed?.checked);
  state.shuffledDeck = shuffleArray(MAJOR_ARCANA);
  state.drawnCards = [];
  state.savedCurrentReading = false;
  state.ritualPhase = 'DRAWING';

  playShuffleChime(state.soundEnabled);

  if (el.phaseIndicator) {
    el.phaseIndicator.textContent = `步驟 2 / 3 · 靜心抽牌（需抽取 ${spread.count} 張）`;
  }
  if (el.btnResetRitual) el.btnResetRitual.hidden = false;
  if (el.btnShuffleDeck) el.btnShuffleDeck.textContent = '重新洗牌';
  if (el.spreadStage) el.spreadStage.hidden = true;
  if (el.interpretationPanel) el.interpretationPanel.hidden = true;
  if (el.deckStage) el.deckStage.hidden = false;

  renderCardFan();
  updateRemainingPrompt();

  if (el.cardFan) {
    el.cardFan.classList.add('is-shuffling');
    setTimeout(() => {
      el.cardFan?.classList.remove('is-shuffling');
    }, 850);
  }

  el.deckStage?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function updateRemainingPrompt() {
  const spread = getSpreadById(state.selectedSpreadId);
  const remaining = Math.max(0, spread.count - state.drawnCards.length);
  if (el.remainingCount) {
    el.remainingCount.textContent = String(remaining);
  }
  if (el.deckInstruction && remaining === 0) {
    el.deckInstruction.textContent = '已抽取完畢，正在為您展開古卷牌陣。';
  } else if (el.deckInstruction) {
    el.deckInstruction.innerHTML = `請靜心凝視牌背，依序點選 <strong id="remaining-count">${remaining}</strong> 張牌展開（已完成 ${state.drawnCards.length} / ${spread.count}）。`;
  }
}

function renderCardFan() {
  if (!el.cardFan) return;
  const html = state.shuffledDeck
    .map(
      (card, idx) => `
      <button
        type="button"
        class="fan-card-btn"
        data-deck-index="${idx}"
        role="listitem"
        aria-label="抽取第 ${idx + 1} 張覆蓋的塔羅牌"
      >
        <img
          src="${CARD_BACK_IMAGE}"
          alt="覆蓋的聖殿塔羅牌背"
          referrerpolicy="no-referrer"
          onerror="this.style.display='none';"
        />
        <span class="fan-card-index">${idx + 1}</span>
      </button>
    `
    )
    .join('');

  el.cardFan.innerHTML = html;

  const fanButtons = el.cardFan.querySelectorAll('.fan-card-btn');
  fanButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-deck-index'));
      pickCardFromFan(idx, btn);
    });
  });
}

function pickCardFromFan(deckIndex, buttonEl) {
  const spread = getSpreadById(state.selectedSpreadId);
  if (state.drawnCards.length >= spread.count) return;
  if (buttonEl.classList.contains('is-picked')) return;

  const card = state.shuffledDeck[deckIndex];
  if (!card) return;

  const position = spread.positions[state.drawnCards.length];
  const isReversed = state.includeReversed ? Math.random() < 0.36 : false;

  state.drawnCards.push({
    card,
    isReversed,
    isFlipped: false,
    position,
  });

  buttonEl.classList.add('is-picked');
  buttonEl.disabled = true;

  playDrawChime(state.soundEnabled);
  updateRemainingPrompt();

  if (state.drawnCards.length === spread.count) {
    setTimeout(() => {
      enterSpreadRevealStage();
    }, 260);
  }
}

function autoDrawRemaining() {
  const spread = getSpreadById(state.selectedSpreadId);
  if (!el.cardFan) return;
  const availableBtns = Array.from(el.cardFan.querySelectorAll('.fan-card-btn:not(.is-picked)'));
  const shuffledBtns = shuffleArray(availableBtns);
  const needed = spread.count - state.drawnCards.length;

  for (let i = 0; i < needed && i < shuffledBtns.length; i += 1) {
    const btn = shuffledBtns[i];
    const idx = Number(btn.getAttribute('data-deck-index'));
    pickCardFromFan(idx, btn);
  }
}

function enterSpreadRevealStage() {
  const spread = getSpreadById(state.selectedSpreadId);
  state.ritualPhase = 'REVEALED';

  if (el.deckStage) el.deckStage.hidden = true;
  if (el.spreadStage) el.spreadStage.hidden = false;
  if (el.phaseIndicator) {
    el.phaseIndicator.textContent = '步驟 3 / 3 · 點擊牌面翻開並閱讀釋義';
  }

  const questionText = el.questionInput?.value.trim() || '未指定具體問題（今日能量與核心指引）';
  if (el.activeReadingMeta) {
    el.activeReadingMeta.innerHTML = `
      <span>牌陣：${escapeHtml(spread.name)}</span>
      <span aria-hidden="true">·</span>
      <span>提問：${escapeHtml(questionText)}</span>
    `;
  }

  renderSpreadSlots();
  el.spreadStage?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderSpreadSlots() {
  if (!el.spreadSlots) return;

  el.spreadSlots.innerHTML = state.drawnCards
    .map((entry, idx) => {
      const stateLabel = entry.isReversed ? '逆位' : '正位';
      return `
        <div class="spread-slot">
          <div>
            <div class="slot-heading">${entry.position.index}. ${escapeHtml(entry.position.title)}</div>
            <div class="slot-sub">${escapeHtml(entry.position.hint)}</div>
          </div>

          <button
            type="button"
            class="tarot-card-flip-wrap ${entry.isFlipped ? 'is-flipped' : ''}"
            data-slot-index="${idx}"
            aria-label="翻開第 ${entry.position.index} 張牌：${escapeHtml(entry.position.title)}"
          >
            <div class="tarot-card-inner">
              <div class="tarot-face tarot-face-back">
                <img
                  src="${CARD_BACK_IMAGE}"
                  alt="覆蓋的牌面"
                  referrerpolicy="no-referrer"
                  onerror="this.style.display='none';"
                />
                <span class="card-back-label">點擊翻牌</span>
              </div>
              <div class="tarot-face tarot-face-front">
                <div class="tarot-art-box ${entry.isReversed ? 'is-reversed' : ''}">
                  ${renderCardVisualMarkup(entry.card)}
                </div>
              </div>
            </div>
          </button>

          <div class="slot-result-caption" ${entry.isFlipped ? '' : 'hidden'}>
            <div class="slot-card-name">${entry.card.roman} · ${escapeHtml(entry.card.nameZh)}</div>
            <div class="slot-card-state ${entry.isReversed ? 'is-reversed' : ''}">
              ${stateLabel} · ${escapeHtml(entry.card.element)}元素
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  const slotButtons = el.spreadSlots.querySelectorAll('.tarot-card-flip-wrap');
  slotButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-slot-index'));
      flipSingleSlot(idx);
    });
  });

  updateInterpretationVisibility();
}

function flipSingleSlot(idx) {
  const entry = state.drawnCards[idx];
  if (!entry || entry.isFlipped) return;

  entry.isFlipped = true;
  playRevealChime(state.soundEnabled);

  const btn = el.spreadSlots?.querySelector(`[data-slot-index="${idx}"]`);
  if (btn) {
    btn.classList.add('is-flipped');
    const caption = btn.parentElement?.querySelector('.slot-result-caption');
    if (caption) caption.removeAttribute('hidden');
  }

  updateInterpretationVisibility();
}

function flipAllSlots() {
  let flippedAny = false;
  state.drawnCards.forEach((entry, idx) => {
    if (!entry.isFlipped) {
      entry.isFlipped = true;
      flippedAny = true;
      const btn = el.spreadSlots?.querySelector(`[data-slot-index="${idx}"]`);
      if (btn) {
        btn.classList.add('is-flipped');
        const caption = btn.parentElement?.querySelector('.slot-result-caption');
        if (caption) caption.removeAttribute('hidden');
      }
    }
  });

  if (flippedAny) {
    playRevealChime(state.soundEnabled);
  }
  updateInterpretationVisibility();
}

function updateInterpretationVisibility() {
  const allFlipped =
    state.drawnCards.length > 0 && state.drawnCards.every((entry) => entry.isFlipped);

  if (el.btnRevealAll) {
    el.btnRevealAll.hidden = allFlipped;
  }

  if (allFlipped) {
    renderInterpretationScroll();
    if (el.interpretationPanel) el.interpretationPanel.hidden = false;
  } else if (el.interpretationPanel) {
    el.interpretationPanel.hidden = true;
  }
}

function buildHolisticSynthesis(drawnCards, spread) {
  const elements = drawnCards.map((d) => d.card.element);
  const reversedCount = drawnCards.filter((d) => d.isReversed).length;
  const uprightCount = drawnCards.length - reversedCount;

  const elementCounts = elements.reduce((acc, elem) => {
    acc[elem] = (acc[elem] || 0) + 1;
    return acc;
  }, {});

  const dominantElement = Object.entries(elementCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '風';
  const elementCommentary = {
    火: '本次牌陣富含火元素動能，核心議題圍繞在行動魄力、熱情推進與自我主導權。',
    水: '本次牌陣以水元素為主調，重點在於情緒感受的流動、直覺判讀與人際關係的細膩互動。',
    風: '本次牌陣偏向風元素思辨，關鍵在於釐清思緒、客觀溝通與突破慣性思考框架。',
    土: '本次牌陣立足於土元素務實能量，提醒您將理想化為具體步驟、穩固基礎與耐心耕耘。',
  };

  let orientationNote = '';
  if (drawnCards.length === 1) {
    const only = drawnCards[0];
    orientationNote = only.isReversed
      ? '單張逆位提醒您先往內檢視阻力與保留之處，微調步調後再前行。'
      : '單張正位顯示能量流向順暢，可將這張牌的核心精神作為今日行事錨點。';
  } else if (reversedCount === 0) {
    orientationNote = '全組牌卡皆為正位，顯示局勢與內在能量趨於明朗，順勢推進將較容易看見回響。';
  } else if (uprightCount === 0) {
    orientationNote = '全組牌卡皆呈逆位，代表此議題正處於內在醞釀、校準或需要重新審視前提的轉折階段，不宜急躁硬闖。';
  } else {
    orientationNote = `本次包含 ${uprightCount} 張正位與 ${reversedCount} 張逆位，正位揭示可依循的優勢資源，逆位則標記出需要放慢腳步修補的盲點。`;
  }

  const anchorCard = drawnCards[drawnCards.length - 1];
  return `在「${spread.name}」的結構映照下，${elementCommentary[dominantElement] || ''} ${orientationNote} 特別留意末位「${anchorCard.position.title}」所出現的「${anchorCard.card.roman} ${anchorCard.card.nameZh}（${anchorCard.isReversed ? '逆位' : '正位'}）」——它為整體局勢定下收束方向：${anchorCard.card.advice}`;
}

function renderInterpretationScroll() {
  const spread = getSpreadById(state.selectedSpreadId);
  if (!el.interpretationList || !el.interpretationSynthesis) return;

  el.interpretationList.innerHTML = state.drawnCards
    .map((entry) => {
      const { card, isReversed, position } = entry;
      const keywords = isReversed ? card.keywordsReversed : card.keywordsUpright;
      const meaning = isReversed ? card.reversedMeaning : card.uprightMeaning;
      const stateLabel = isReversed ? '逆位' : '正位';

      return `
        <article class="interp-item">
          <div class="interp-thumb ${isReversed ? 'is-reversed' : ''}">
            ${renderCardVisualMarkup(card)}
          </div>
          <div>
            <div class="interp-meta">
              <span>位置 ${position.index} · ${escapeHtml(position.title)}</span>
              <span aria-hidden="true">·</span>
              <span>${stateLabel}</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(card.element)}元素 / ${escapeHtml(card.astrology)}</span>
            </div>
            <h4 class="interp-card-title">${card.roman} · ${escapeHtml(card.nameZh)}（${escapeHtml(card.nameEn)}）</h4>
            <p class="interp-keywords">核心關鍵詞：${escapeHtml(keywords)}</p>
            <p class="interp-prose">${escapeHtml(meaning)}</p>
            <p class="interp-advice"><strong>古卷建議：</strong>${escapeHtml(card.advice)}</p>
          </div>
        </article>
      `;
    })
    .join('');

  el.interpretationSynthesis.innerHTML = `
    <h4 class="synthesis-heading">古卷總論 · 整體脈絡綜合指引</h4>
    <p class="synthesis-body">${escapeHtml(buildHolisticSynthesis(state.drawnCards, spread))}</p>
  `;
}

/* ==========================================================================
   Journal Persistence (localStorage)
   ========================================================================== */

function loadJournalEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.journal);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveJournalEntries(entries) {
  try {
    localStorage.setItem(STORAGE_KEYS.journal, JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}

function saveCurrentReadingToJournal() {
  if (state.savedCurrentReading || state.drawnCards.length === 0) return;

  const spread = getSpreadById(state.selectedSpreadId);
  const question = el.questionInput?.value.trim() || '未指定具體問題（今日心境指引）';
  const reflection = el.readingReflection?.value.trim() || '';

  const entry = {
    id: `reading_${Date.now()}`,
    createdAt: new Date().toISOString(),
    spreadName: spread.name,
    question,
    reflection,
    cards: state.drawnCards.map((item) => ({
      positionTitle: item.position.title,
      roman: item.card.roman,
      nameZh: item.card.nameZh,
      isReversed: item.isReversed,
    })),
  };

  const entries = loadJournalEntries();
  entries.unshift(entry);
  const ok = saveJournalEntries(entries);

  if (ok) {
    state.savedCurrentReading = true;
    if (el.btnSaveJournal) {
      el.btnSaveJournal.disabled = true;
      el.btnSaveJournal.textContent = '已收錄至手札';
    }
    if (el.saveFeedback) {
      el.saveFeedback.textContent = '此次占卜與省思已妥善收錄於「占卜手札」。';
    }
  } else if (el.saveFeedback) {
    el.saveFeedback.textContent = '瀏覽器本地儲存空間無法寫入，請檢查隱私模式設定。';
  }
}

function renderJournal() {
  if (!el.journalList) return;
  const entries = loadJournalEntries();

  if (entries.length === 0) {
    el.journalList.innerHTML = `
      <div class="journal-empty">
        <p>手札目前尚無任何占卜紀錄。前往占卜殿堂完成一次抽牌並收錄，您的紀錄便會整理於此。</p>
        <button type="button" class="btn-primary" id="btn-empty-go-sanctuary">前往占卜殿堂</button>
      </div>
    `;
    document.getElementById('btn-empty-go-sanctuary')?.addEventListener('click', () => {
      navigateTo('sanctuary', 'reading-table');
    });
    return;
  }

  el.journalList.innerHTML = entries
    .map(
      (entry) => `
      <article class="journal-entry" data-entry-id="${escapeHtml(entry.id)}">
        <div class="journal-entry-top">
          <div class="journal-entry-meta">
            <span>${escapeHtml(formatDateTime(entry.createdAt))}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(entry.spreadName)}</span>
          </div>
          <button
            type="button"
            class="btn-text-toggle btn-delete-entry"
            data-delete-id="${escapeHtml(entry.id)}"
          >
            刪除此筆
          </button>
        </div>

        <h3 class="journal-entry-question">${escapeHtml(entry.question)}</h3>

        <ul class="journal-cards-summary">
          ${entry.cards
            .map(
              (c) => `
            <li>
              <strong>${escapeHtml(c.positionTitle)}：</strong>
              ${escapeHtml(c.roman)} ${escapeHtml(c.nameZh)}（${c.isReversed ? '逆位' : '正位'}）
            </li>
          `
            )
            .join('')}
        </ul>

        <div class="journal-reflection-block">
          <strong>個人省思：</strong>
          ${entry.reflection ? escapeHtml(entry.reflection) : '（未填寫文字筆記）'}
        </div>
      </article>
    `
    )
    .join('');

  el.journalList.querySelectorAll('.btn-delete-entry').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idToDelete = btn.getAttribute('data-delete-id');
      const nextEntries = loadJournalEntries().filter((e) => e.id !== idToDelete);
      saveJournalEntries(nextEntries);
      renderJournal();
    });
  });
}

function exportJournalAsText() {
  const entries = loadJournalEntries();
  if (entries.length === 0) return;

  const lines = [
    '聖殿古卷塔羅室 · 占卜手札典藏匯出',
    `匯出時間：${formatDateTime(new Date().toISOString())}`,
    '==================================================',
    '',
  ];

  entries.forEach((entry, idx) => {
    lines.push(`[${idx + 1}] ${formatDateTime(entry.createdAt)} · ${entry.spreadName}`);
    lines.push(`提問：${entry.question}`);
    entry.cards.forEach((c) => {
      lines.push(`  - ${c.positionTitle}：${c.roman} ${c.nameZh}（${c.isReversed ? '逆位' : '正位'}）`);
    });
    lines.push(`個人省思：${entry.reflection || '（無）'}`);
    lines.push('');
    lines.push('--------------------------------------------------');
    lines.push('');
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sanctum-tarot-journal-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/* ==========================================================================
   View 2: Major Arcana Archive & Modal
   ========================================================================== */

function renderArchive() {
  if (!el.archiveGrid || !el.archiveCount) return;

  const query = state.archiveQuery.trim().toLowerCase();
  const filtered = MAJOR_ARCANA.filter((card) => {
    const matchesElement = state.archiveElement === 'all' || card.element === state.archiveElement;
    if (!matchesElement) return false;
    if (!query) return true;

    const searchable = [
      card.roman,
      card.nameZh,
      card.nameEn,
      card.element,
      card.astrology,
      card.archetype,
      card.keywordsUpright,
      card.keywordsReversed,
    ]
      .join(' ')
      .toLowerCase();
    return searchable.includes(query);
  });

  el.archiveCount.textContent = `顯示 ${filtered.length} / ${MAJOR_ARCANA.length} 件典藏牌卡`;

  if (filtered.length === 0) {
    el.archiveGrid.innerHTML = `
      <div class="journal-empty" style="grid-column: 1 / -1;">
        <p>找不到符合「${escapeHtml(state.archiveQuery)}」的典藏牌卡，請嘗試其他關鍵字或重置元素篩選。</p>
      </div>
    `;
    return;
  }

  el.archiveGrid.innerHTML = filtered
    .map(
      (card) => `
      <button type="button" class="archive-card" data-arcana-id="${card.id}">
        <div class="archive-card-media">
          ${renderCardVisualMarkup(card)}
        </div>
        <div class="archive-card-body">
          <div class="archive-card-meta">${card.roman} · ${escapeHtml(card.element)}元素 · ${escapeHtml(card.astrology)}</div>
          <h3 class="archive-card-title">${escapeHtml(card.nameZh)}</h3>
          <p class="archive-card-keywords">${escapeHtml(card.keywordsUpright)}</p>
        </div>
      </button>
    `
    )
    .join('');

  el.archiveGrid.querySelectorAll('.archive-card').forEach((cardBtn) => {
    cardBtn.addEventListener('click', () => {
      const id = Number(cardBtn.getAttribute('data-arcana-id'));
      openArcanaModal(id);
    });
  });
}

function openArcanaModal(cardId) {
  const card = MAJOR_ARCANA.find((c) => c.id === cardId);
  if (!card || !el.modal || !el.modalBody || !el.modalAccession) return;

  el.modalAccession.textContent = `ARCHIVE · NO. ${String(card.id).padStart(2, '0')} · ${card.roman}`;
  el.modalBody.innerHTML = `
    <div class="modal-plate">
      ${renderCardVisualMarkup(card)}
    </div>
    <div class="modal-details">
      <h2 id="modal-card-title">${card.roman} · ${escapeHtml(card.nameZh)}</h2>
      <p class="modal-latin">${escapeHtml(card.nameEn)}</p>

      <dl class="accession-dl">
        <div class="accession-row">
          <dt>原型稱號</dt>
          <dd>${escapeHtml(card.archetype)}</dd>
        </div>
        <div class="accession-row">
          <dt>元素與星象</dt>
          <dd>${escapeHtml(card.element)}元素 · ${escapeHtml(card.astrology)}</dd>
        </div>
        <div class="accession-row">
          <dt>正位關鍵</dt>
          <dd>${escapeHtml(card.keywordsUpright)}</dd>
        </div>
        <div class="accession-row">
          <dt>逆位關鍵</dt>
          <dd>${escapeHtml(card.keywordsReversed)}</dd>
        </div>
      </dl>

      <div class="modal-section">
        <h3>正位釋義</h3>
        <p>${escapeHtml(card.uprightMeaning)}</p>
      </div>

      <div class="modal-section">
        <h3>逆位提醒</h3>
        <p>${escapeHtml(card.reversedMeaning)}</p>
      </div>

      <div class="modal-section">
        <h3>象徵考據</h3>
        <p>${escapeHtml(card.symbolismNote)}</p>
      </div>
    </div>
  `;

  el.modal.hidden = false;
  el.btnCloseModal?.focus();
}

function closeArcanaModal() {
  if (!el.modal) return;
  el.modal.hidden = true;
}

/* ==========================================================================
   View 3: Spreads Atlas
   ========================================================================== */

function renderSpreadsAtlas() {
  if (!el.spreadsAtlas) return;

  el.spreadsAtlas.innerHTML = SPREADS.map(
    (spread) => `
    <article class="spread-doc-card">
      <div>
        <div class="spread-doc-meta">抽牌數：${spread.count} 張 · ${escapeHtml(spread.subtitle)}</div>
        <h2 class="spread-doc-title">${escapeHtml(spread.name)}</h2>
        <p class="spread-doc-desc">${escapeHtml(spread.description)}</p>
        <ol class="spread-positions-list">
          ${spread.positions
            .map(
              (pos) => `
            <li>
              <span class="pos-num">${String(pos.index).padStart(2, '0')}</span>
              <div>
                <strong>${escapeHtml(pos.title)}：</strong>
                <span>${escapeHtml(pos.hint)}</span>
              </div>
            </li>
          `
            )
            .join('')}
        </ol>
      </div>
      <div>
        <button type="button" class="btn-primary btn-use-spread" data-use-spread="${spread.id}">
          以此牌陣開始占卜
        </button>
      </div>
    </article>
  `
  ).join('');

  el.spreadsAtlas.querySelectorAll('.btn-use-spread').forEach((btn) => {
    btn.addEventListener('click', () => {
      const spreadId = btn.getAttribute('data-use-spread');
      if (spreadId) {
        updateSpreadSelection(spreadId);
        resetRitual();
        navigateTo('sanctuary', 'reading-table');
      }
    });
  });
}

/* ==========================================================================
   Event Wiring & Initialization
   ========================================================================== */

function bindEvents() {
  // Navigation Links
  document.querySelectorAll('[data-route]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const route = link.getAttribute('data-route') || 'sanctuary';
      navigateTo(route);
    });
  });

  window.addEventListener('hashchange', handleHashChange);

  // Mobile Menu
  el.mobileMenuToggle?.addEventListener('click', () => {
    if (!el.mobileNavDrawer) return;
    const isHidden = el.mobileNavDrawer.hidden;
    el.mobileNavDrawer.hidden = !isHidden;
    el.mobileMenuToggle?.setAttribute('aria-expanded', String(isHidden));
  });

  // Top CTA & Hero CTA
  el.btnStartReading?.addEventListener('click', () => {
    navigateTo('sanctuary', 'reading-table');
  });

  el.heroEnterTable?.addEventListener('click', () => {
    navigateTo('sanctuary', 'reading-table');
    el.questionInput?.focus();
  });

  // Theme & Sound Toggles
  el.btnThemeToggle?.addEventListener('click', () => {
    applyTheme(state.theme === 'night' ? 'parchment' : 'night');
  });

  el.btnSoundToggle?.addEventListener('click', () => {
    applySoundSetting(!state.soundEnabled);
  });

  // Quick Prompt Buttons
  el.promptButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const promptText = btn.getAttribute('data-prompt') || '';
      if (el.questionInput) {
        el.questionInput.value = promptText;
        el.questionInput.focus();
      }
    });
  });

  // Spread Tabs
  el.spreadTabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const spreadId = btn.getAttribute('data-spread');
      if (spreadId) {
        updateSpreadSelection(spreadId);
        if (state.ritualPhase !== 'SETUP') {
          resetRitual();
        }
      }
    });
  });

  // Shuffle, Auto-draw, Reveal, Reset
  el.btnShuffleDeck?.addEventListener('click', startShuffleRitual);
  el.btnAutoDraw?.addEventListener('click', autoDrawRemaining);
  el.btnRevealAll?.addEventListener('click', flipAllSlots);
  el.btnResetRitual?.addEventListener('click', resetRitual);
  el.btnRestartFromSpread?.addEventListener('click', resetRitual);
  el.btnSaveJournal?.addEventListener('click', saveCurrentReadingToJournal);

  // Archive Filter & Search
  el.archiveSearch?.addEventListener('input', (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      state.archiveQuery = target.value;
      renderArchive();
    }
  });

  el.archiveElementButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const elem = btn.getAttribute('data-element') || 'all';
      state.archiveElement = elem;
      el.archiveElementButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderArchive();
    });
  });

  // Journal Actions
  el.btnExportJournal?.addEventListener('click', exportJournalAsText);
  el.btnClearJournal?.addEventListener('click', () => {
    if (loadJournalEntries().length === 0) return;
    const isConfirmed = el.btnClearJournal?.dataset.confirming === 'true';
    if (!isConfirmed && el.btnClearJournal) {
      el.btnClearJournal.dataset.confirming = 'true';
      el.btnClearJournal.textContent = '再次點擊確認清空';
      setTimeout(() => {
        if (el.btnClearJournal) {
          el.btnClearJournal.dataset.confirming = 'false';
          el.btnClearJournal.textContent = '清空手札';
        }
      }, 3500);
      return;
    }
    saveJournalEntries([]);
    if (el.btnClearJournal) {
      el.btnClearJournal.dataset.confirming = 'false';
      el.btnClearJournal.textContent = '清空手札';
    }
    renderJournal();
  });

  // Modal Close
  el.btnCloseModal?.addEventListener('click', closeArcanaModal);
  el.modal?.addEventListener('click', (event) => {
    if (event.target === el.modal) {
      closeArcanaModal();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && el.modal && !el.modal.hidden) {
      closeArcanaModal();
    }
  });
}

function init() {
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
    applyTheme(savedTheme === 'night' ? 'night' : 'parchment');
    const savedSound = localStorage.getItem(STORAGE_KEYS.sound);
    applySoundSetting(savedSound !== '0');
  } catch {
    applyTheme('parchment');
    applySoundSetting(true);
  }

  updateSpreadSelection('single');
  renderArchive();
  renderSpreadsAtlas();
  renderJournal();
  bindEvents();

  const initialHash = window.location.hash.replace('#', '').trim();
  navigateTo(VALID_ROUTES.includes(initialHash) ? initialHash : 'sanctuary');
}

init();

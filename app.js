// ===== Инициализация Telegram =====
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor?.('#1a1a22');
  tg.setBackgroundColor?.('#0f0f14');
}

// ===== Состояние =====
const state = {
  screen: 'home',
  selectedStarPack: null,
  history: JSON.parse(localStorage.getItem('history') || '[]'),
};

// Пакеты Stars (цена в рублях-заглушка, потом заменим на XTR)
const STAR_PACKS = [
  { count: 50,    price: 99 },
  { count: 100,   price: 189 },
  { count: 250,   price: 449 },
  { count: 500,   price: 849 },
  { count: 1000,  price: 1690 },
  { count: 2500,  price: 4190 },
  { count: 5000,  price: 8290 },
  { count: 10000, price: 16500 },
];

// ===== Утилиты =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 1800);
}

function showScreen(name) {
  state.screen = name;
  $$('.screen').forEach(s => s.classList.toggle('active', s.dataset.screen === name));
  $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.nav === name));
  $('#content').scrollTop = 0;
}

function saveHistory() {
  localStorage.setItem('history', JSON.stringify(state.history));
  renderHistory();
}

// ===== Пользователь =====
function initUser() {
  const user = tg?.initDataUnsafe?.user;
  if (user) {
    $('#userName').textContent = [user.first_name, user.last_name].filter(Boolean).join(' ') || 'Пользователь';
    $('#avatar').textContent = (user.first_name?.[0] || '?').toUpperCase();
  } else {
    $('#userName').textContent = 'Гость';
    $('#avatar').textContent = '?';
  }
  // Баланс-заглушка
  $('#userBalance').textContent = '0 ⭐';
}

// ===== Рендер Stars =====
function renderStars() {
  const grid = $('#starsGrid');
  grid.innerHTML = '';
  STAR_PACKS.forEach(pack => {
    const btn = document.createElement('button');
    btn.className = 'star-pack';
    btn.dataset.count = pack.count;
    btn.innerHTML = `
      <div class="star-pack__count">${pack.count} ⭐</div>
      <div class="star-pack__price">${pack.price} ₽</div>
    `;
    btn.addEventListener('click', () => {
      $$('.star-pack').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.selectedStarPack = pack;
      $('#starsTotal').textContent = `${pack.count} ⭐`;
      $('#buyStarsBtn').disabled = false;
    });
    grid.appendChild(btn);
  });
}

// ===== Рендер TON =====
function updateTonTotal() {
  const val = parseFloat($('#tonAmount').value) || 0;
  $('#tonTotal').textContent = `${val.toFixed(2)} TON`;
  $('#buyTonBtn').disabled = val <= 0;
}

// ===== История =====
function renderHistory() {
  const list = $('#historyList');
  const empty = $('#historyEmpty');
  list.innerHTML = '';
  if (!state.history.length) {
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  state.history.slice().reverse().forEach(item => {
    const li = document.createElement('li');
    li.className = 'history-item';
    li.innerHTML = `
      <div>
        <strong>${item.title}</strong>
        <small>${item.date}</small>
      </div>
      <span>${item.amount}</span>
    `;
    list.appendChild(li);
  });
}

// ===== Заглушки оплаты =====
function mockBuyStars() {
  if (!state.selectedStarPack) return;
  const pack = state.selectedStarPack;
  state.history.push({
    title: `Покупка ${pack.count} ⭐`,
    amount: `${pack.count} ⭐`,
    date: new Date().toLocaleString('ru-RU'),
    status: 'mock',
  });
  saveHistory();
  toast('Оплата появится позже ⏳');
  showScreen('history');
}

function mockBuyTon() {
  const val = parseFloat($('#tonAmount').value) || 0;
  if (val <= 0) return;
  state.history.push({
    title: `Покупка ${val} TON`,
    amount: `${val.toFixed(2)} TON`,
    date: new Date().toLocaleString('ru-RU'),
    status: 'mock',
  });
  saveHistory();
  toast('Подключение кошелька — позже ⏳');
  showScreen('history');
}

// ===== Обработчики =====
function bindEvents() {
  // Навигация
  $$('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => showScreen(btn.dataset.nav));
  });

  // Карточки и быстрые действия
  $$('[data-action="open-stars"]').forEach(el => el.addEventListener('click', () => showScreen('stars')));
  $$('[data-action="open-ton"]').forEach(el => el.addEventListener('click', () => showScreen('ton')));
  $$('[data-action="back"]').forEach(el => el.addEventListener('click', () => showScreen('home')));

  // TON
  $('#tonAmount').addEventListener('input', updateTonTotal);
  $$('.chip[data-ton]').forEach(chip => {
    chip.addEventListener('click', () => {
      $('#tonAmount').value = chip.dataset.ton;
      updateTonTotal();
    });
  });

  // Кнопки покупки (заглушки)
  $('#buyStarsBtn').addEventListener('click', mockBuyStars);
  $('#buyTonBtn').addEventListener('click', mockBuyTon);

  // Обновление
  $('#refreshBtn').addEventListener('click', () => {
    toast('Обновлено');
    initUser();
  });
}

// ===== Старт =====
function init() {
  initUser();
  renderStars();
  renderHistory();
  bindEvents();
}
init();

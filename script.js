const presetStrategies = [
  // 单腿 / 合成
  {
    id: 'longCall',
    category: '单腿',
    name: '买入看涨期权',
    note: '方向性做多，风险=权利金，收益理论上无限；适用于预期快速上涨或事件驱动。',
    profile: '方向性 / 看涨',
    legs: (spot) => [
      { type: 'call', side: 'long', strike: round(spot * 1.0), premium: round(spot * 0.05), qty: 1 },
    ],
  },
  {
    id: 'longPut',
    category: '单腿',
    name: '买入看跌期权',
    note: '方向性做空，风险=权利金；收益在标的趋近于 0 时封顶，适合尾部风险对冲。',
    profile: '方向性 / 看跌',
    legs: (spot) => [
      { type: 'put', side: 'long', strike: round(spot * 1.0), premium: round(spot * 0.05), qty: 1 },
    ],
  },
  {
    id: 'syntheticLong',
    category: '合成',
    name: '合成多头（买 Call 卖 Put）',
    note: '复制现货多头，保证金占用小，风险无限；适合杠杆替代持现货。',
    profile: '方向性 / 看涨 / 杠杆',
    legs: (spot) => [
      { type: 'call', side: 'long', strike: round(spot), premium: round(spot * 0.05), qty: 1 },
      { type: 'put', side: 'short', strike: round(spot), premium: round(spot * 0.05), qty: 1 },
    ],
  },
  {
    id: 'syntheticShort',
    category: '合成',
    name: '合成空头（卖 Call 买 Put）',
    note: '复制现货空头，风险在看涨方向无限；需严格风控或对冲。',
    profile: '方向性 / 看跌 / 杠杆',
    legs: (spot) => [
      { type: 'call', side: 'short', strike: round(spot), premium: round(spot * 0.05), qty: 1 },
      { type: 'put', side: 'long', strike: round(spot), premium: round(spot * 0.05), qty: 1 },
    ],
  },
  {
    id: 'coveredCall',
    category: '收益增强',
    name: '备兑开仓',
    note: '持有现货 + 卖出虚值 Call，降低持仓成本，风险是放弃上涨。',
    profile: '收益增强 / 减仓成本',
    legs: (spot) => [
      { type: 'call', side: 'short', strike: round(spot * 1.05), premium: round(spot * 0.03), qty: 1 },
    ],
  },
  {
    id: 'protectivePut',
    category: '保护',
    name: '保护性看跌',
    note: '持有现货 + 买入看跌锁定下行；适合风险厌恶的多头仓位。',
    profile: '保护 / 对冲',
    legs: (spot) => [
      { type: 'put', side: 'long', strike: round(spot * 0.97), premium: round(spot * 0.035), qty: 1 },
    ],
  },
  {
    id: 'collar',
    category: '保护',
    name: '领口 Collar',
    note: '持有现货 + 买入 Put + 卖出 Call，封顶上涨换取保护，下行锁定。',
    profile: '保护 / 收益封顶',
    legs: (spot) => [
      { type: 'put', side: 'long', strike: round(spot * 0.97), premium: round(spot * 0.035), qty: 1 },
      { type: 'call', side: 'short', strike: round(spot * 1.05), premium: round(spot * 0.03), qty: 1 },
    ],
  },
  // 垂直价差
  {
    id: 'bullCallSpread',
    category: '垂直价差',
    name: '牛市看涨价差',
    note: '买低卖高 Call，温和看涨，收益与风险均封顶，成本低于单买。',
    profile: '温和看涨 / 收益封顶',
    legs: (spot) => [
      { type: 'call', side: 'long', strike: round(spot * 0.98), premium: round(spot * 0.055), qty: 1 },
      { type: 'call', side: 'short', strike: round(spot * 1.05), premium: round(spot * 0.028), qty: 1 },
    ],
  },
  {
    id: 'bullPutCredit',
    category: '垂直价差',
    name: '牛市看跌贷记价差',
    note: '卖高买低 Put 收取权利金，温和看涨，最大亏损封顶=行权价差-净权利金。',
    profile: '温和看涨 / 收益封顶',
    legs: (spot) => [
      { type: 'put', side: 'short', strike: round(spot * 0.98), premium: round(spot * 0.04), qty: 1 },
      { type: 'put', side: 'long', strike: round(spot * 0.9), premium: round(spot * 0.02), qty: 1 },
    ],
  },
  {
    id: 'bearPutSpread',
    category: '垂直价差',
    name: '熊市看跌价差',
    note: '买高卖低 Put，温和看跌，成本低于单买，收益/亏损封顶。',
    profile: '温和看跌 / 收益封顶',
    legs: (spot) => [
      { type: 'put', side: 'long', strike: round(spot * 1.02), premium: round(spot * 0.055), qty: 1 },
      { type: 'put', side: 'short', strike: round(spot * 0.95), premium: round(spot * 0.025), qty: 1 },
    ],
  },
  {
    id: 'bearCallCredit',
    category: '垂直价差',
    name: '熊市看涨贷记价差',
    note: '卖低买高 Call 收权利金，温和看跌，亏损封顶=价差-净权利金。',
    profile: '温和看跌 / 收益封顶',
    legs: (spot) => [
      { type: 'call', side: 'short', strike: round(spot * 1.02), premium: round(spot * 0.035), qty: 1 },
      { type: 'call', side: 'long', strike: round(spot * 1.08), premium: round(spot * 0.018), qty: 1 },
    ],
  },
  // 波动率与跨/宽跨
  {
    id: 'longStraddle',
    category: '波动率多头',
    name: '买入跨式（平值双买）',
    note: '对冲方向，博大波动，亏损封顶为总权利金；适合事件行情。',
    profile: '波动率多头',
    legs: (spot) => [
      { type: 'call', side: 'long', strike: round(spot), premium: round(spot * 0.055), qty: 1 },
      { type: 'put', side: 'long', strike: round(spot), premium: round(spot * 0.055), qty: 1 },
    ],
  },
  {
    id: 'longStrangle',
    category: '波动率多头',
    name: '买入宽跨式（虚值双买）',
    note: '成本低于平值跨式，需更大波动才盈利；亏损封顶。',
    profile: '波动率多头',
    legs: (spot) => [
      { type: 'call', side: 'long', strike: round(spot * 1.05), premium: round(spot * 0.04), qty: 1 },
      { type: 'put', side: 'long', strike: round(spot * 0.95), premium: round(spot * 0.04), qty: 1 },
    ],
  },
  {
    id: 'shortStraddle',
    category: '波动率空头',
    name: '卖出跨式（平值双卖）',
    note: '收取最大权利金，风险双向无限；仅适合有对冲或严格风控。',
    profile: '波动率空头 / 风险高',
    legs: (spot) => [
      { type: 'call', side: 'short', strike: round(spot), premium: round(spot * 0.06), qty: 1 },
      { type: 'put', side: 'short', strike: round(spot), premium: round(spot * 0.06), qty: 1 },
    ],
  },
  {
    id: 'shortStrangle',
    category: '波动率空头',
    name: '卖出宽跨式（虚值双卖）',
    note: '收权利金博时间价值，风险理论无限；适合低波、需配合风控。',
    profile: '波动率空头',
    legs: (spot) => [
      { type: 'call', side: 'short', strike: round(spot * 1.05), premium: round(spot * 0.035), qty: 1 },
      { type: 'put', side: 'short', strike: round(spot * 0.95), premium: round(spot * 0.032), qty: 1 },
    ],
  },
  // 蝶式 / 秃鹰
  {
    id: 'butterfly',
    category: '蝶式',
    name: '多头蝶式（收敛博弈）',
    note: '押注收敛，中间行权价附近收益最高，亏损有限。',
    profile: '收敛 / 波动收缩',
    legs: (spot) => [
      { type: 'call', side: 'long', strike: round(spot * 0.95), premium: round(spot * 0.03), qty: 1 },
      { type: 'call', side: 'short', strike: round(spot * 1.0), premium: round(spot * 0.045), qty: 2 },
      { type: 'call', side: 'long', strike: round(spot * 1.05), premium: round(spot * 0.03), qty: 1 },
    ],
  },
  {
    id: 'brokenWingButterfly',
    category: '蝶式',
    name: '不对称蝶式（Broken Wing）',
    note: '向一侧偏移以减少成本甚至贷记，但单侧风险更大。',
    profile: '收敛 / 成本低',
    legs: (spot) => [
      { type: 'call', side: 'long', strike: round(spot * 0.95), premium: round(spot * 0.028), qty: 1 },
      { type: 'call', side: 'short', strike: round(spot * 1.0), premium: round(spot * 0.045), qty: 2 },
      { type: 'call', side: 'long', strike: round(spot * 1.08), premium: round(spot * 0.018), qty: 1 },
    ],
  },
  {
    id: 'ironCondor',
    category: '秃鹰',
    name: '铁秃鹰（双向价差双卖）',
    note: '区间交易，亏损封顶，收益为净权利金；适合低波区间震荡。',
    profile: '区间 / 风险可控',
    legs: (spot) => [
      { type: 'call', side: 'short', strike: round(spot * 1.03), premium: round(spot * 0.03), qty: 1 },
      { type: 'call', side: 'long', strike: round(spot * 1.08), premium: round(spot * 0.018), qty: 1 },
      { type: 'put', side: 'short', strike: round(spot * 0.97), premium: round(spot * 0.03), qty: 1 },
      { type: 'put', side: 'long', strike: round(spot * 0.92), premium: round(spot * 0.018), qty: 1 },
    ],
  },
  {
    id: 'ironButterfly',
    category: '秃鹰',
    name: '铁蝶（中间卖跨 + 两翼买保护）',
    note: '卖出平值跨式收权利金，外侧买保护封顶风险；押注收敛。',
    profile: '区间 / 权利金收取',
    legs: (spot) => [
      { type: 'call', side: 'short', strike: round(spot * 1.0), premium: round(spot * 0.045), qty: 1 },
      { type: 'put', side: 'short', strike: round(spot * 1.0), premium: round(spot * 0.045), qty: 1 },
      { type: 'call', side: 'long', strike: round(spot * 1.08), premium: round(spot * 0.018), qty: 1 },
      { type: 'put', side: 'long', strike: round(spot * 0.92), premium: round(spot * 0.018), qty: 1 },
    ],
  },
  // 日历与斜价差
  {
    id: 'callCalendar',
    category: '日历/斜价差',
    name: '看涨日历价差',
    note: '近月卖出、远月买入同执行价 Call，赚时间价值衰减；风险有限。',
    profile: '时间价值 / 中性偏多',
    legs: (spot) => [
      { type: 'call', side: 'long', strike: round(spot * 1.0), premium: round(spot * 0.06), qty: 1 },
      { type: 'call', side: 'short', strike: round(spot * 1.0), premium: round(spot * 0.035), qty: 1 },
    ],
  },
  {
    id: 'callDiagonal',
    category: '日历/斜价差',
    name: '看涨斜价差',
    note: '远月买低、近月卖高 Call，结合方向与时间价值；成本低于日历。',
    profile: '温和看涨 / 时间价值',
    legs: (spot) => [
      { type: 'call', side: 'long', strike: round(spot * 0.98), premium: round(spot * 0.06), qty: 1 },
      { type: 'call', side: 'short', strike: round(spot * 1.05), premium: round(spot * 0.035), qty: 1 },
    ],
  },
  // 比例与反转
  {
    id: 'ratioCallSpread',
    category: '比例',
    name: '比例看涨价差（1x2）',
    note: '买 1 卖 2 更高执行 Call，可贷记或低成本博上涨；高位风险上升。',
    profile: '温和看涨 / 高位风险',
    legs: (spot) => [
      { type: 'call', side: 'long', strike: round(spot * 1.0), premium: round(spot * 0.05), qty: 1 },
      { type: 'call', side: 'short', strike: round(spot * 1.08), premium: round(spot * 0.03), qty: 2 },
    ],
  },
  {
    id: 'riskReversal',
    category: '反转',
    name: '风险反转（卖 Put 买 Call）',
    note: '卖出虚值 Put、买入虚值 Call，方向性看涨且成本低/贷记；下行风险存在。',
    profile: '方向性 / 看涨 / 成本低',
    legs: (spot) => [
      { type: 'put', side: 'short', strike: round(spot * 0.95), premium: round(spot * 0.03), qty: 1 },
      { type: 'call', side: 'long', strike: round(spot * 1.05), premium: round(spot * 0.03), qty: 1 },
    ],
  },
  {
    id: 'jadeLizard',
    category: '反转',
    name: '玉蜥蜴（Jade Lizard）',
    note: '卖 Put + 卖 Call + 买更高 Call，避免上方裸卖风险，博区间收权利金。',
    profile: '区间 / 收权利金',
    legs: (spot) => [
      { type: 'put', side: 'short', strike: round(spot * 0.95), premium: round(spot * 0.03), qty: 1 },
      { type: 'call', side: 'short', strike: round(spot * 1.02), premium: round(spot * 0.025), qty: 1 },
      { type: 'call', side: 'long', strike: round(spot * 1.08), premium: round(spot * 0.015), qty: 1 },
    ],
  },
];


let legs = [];
let chart;
let currentProfile = '';

const spotInput = document.getElementById('spotInput');
const expiryInput = document.getElementById('expiryInput');
const rangeInput = document.getElementById('rangeInput');
const noteInput = document.getElementById('noteInput');
const presetSelect = document.getElementById('presetSelect');
const categoryFilter = document.getElementById('categoryFilter');
const legsTable = document.getElementById('legsTable');
const plotBtn = document.getElementById('plotBtn');
const addLegBtn = document.getElementById('addLeg');
const loadPresetBtn = document.getElementById('loadPreset');
const resetBtn = document.getElementById('resetBtn');


const maxProfitEl = document.getElementById('maxProfit');
const maxLossEl = document.getElementById('maxLoss');
const breakevensEl = document.getElementById('breakevens');
const profileEl = document.getElementById('profile');
const noteDisplay = document.getElementById('noteDisplay');
const libraryEl = document.getElementById('library');
const netPremiumEl = document.getElementById('netPremium');
const legsCountEl = document.getElementById('legsCount');
const riskBadge = document.getElementById('riskBadge');
const riskText = document.getElementById('riskText');
const instrumentInput = document.getElementById('instrumentInput');
const currencySelect = document.getElementById('currencySelect');
const fetchQuoteBtn = document.getElementById('fetchQuote');
const quoteUnderlying = document.getElementById('quoteUnderlying');
const quoteLast = document.getElementById('quoteLast');
const quoteBidAsk = document.getElementById('quoteBidAsk');
const quoteIv = document.getElementById('quoteIv');
const quoteTs = document.getElementById('quoteTs');
const quoteStatus = document.getElementById('quoteStatus');



function round(val) {
  return Math.round(val * 100) / 100;
}

let selectedCategory = 'all';

function init() {
  renderCategoryFilter();
  renderPresetSelect();
  renderLibrary();
  loadStrategy(presetStrategies[0].id);
  plot();
}

function getCategories() {
  const set = new Set();
  presetStrategies.forEach((s) => set.add(s.category || '未分类'));
  return Array.from(set);
}

function renderCategoryFilter() {
  categoryFilter.innerHTML = '';
  const allOpt = document.createElement('option');
  allOpt.value = 'all';
  allOpt.textContent = '全部分类';
  categoryFilter.appendChild(allOpt);
  getCategories().forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    categoryFilter.appendChild(opt);
  });
  categoryFilter.value = selectedCategory;
}

function renderPresetSelect() {
  presetSelect.innerHTML = '';
  presetStrategies
    .filter((s) => selectedCategory === 'all' || (s.category || '未分类') === selectedCategory)
    .forEach((s) => {
      const option = document.createElement('option');
      option.value = s.id;
      option.textContent = `${s.category ? `[${s.category}] ` : ''}${s.name}`;
      presetSelect.appendChild(option);
    });
}

function renderLibrary() {
  libraryEl.innerHTML = '';
  presetStrategies.forEach((s) => {
    if (selectedCategory !== 'all' && (s.category || '未分类') !== selectedCategory) return;
    const card = document.createElement('div');
    card.className = 'card';
    card.style.cursor = 'pointer';
    card.title = '点击载入该策略';

    const pillWrap = document.createElement('div');
    pillWrap.style.display = 'flex';
    pillWrap.style.gap = '8px';
    const pillCat = document.createElement('div');
    pillCat.className = 'pill';
    pillCat.textContent = s.category || '未分类';
    const pillProfile = document.createElement('div');
    pillProfile.className = 'pill';
    pillProfile.textContent = s.profile;
    pillWrap.appendChild(pillCat);
    pillWrap.appendChild(pillProfile);

    const title = document.createElement('h4');
    title.textContent = s.name;
    const p = document.createElement('p');
    p.textContent = s.note;

    card.appendChild(pillWrap);
    card.appendChild(title);
    card.appendChild(p);
    card.onclick = () => loadStrategy(s.id);
    libraryEl.appendChild(card);
  });
}



function renderLegs() {
  legsTable.innerHTML = '';
  const header = document.createElement('div');
  header.className = 'row header';
  header.innerHTML = `
    <span>类型</span>
    <span>方向</span>
    <span>行权价</span>
    <span>权利金</span>
    <span>数量</span>
    <span></span>
  `;
  legsTable.appendChild(header);

  const spot = parseFloat(spotInput.value) || 0;

  legs.forEach((leg, idx) => {
    const row = document.createElement('div');
    row.className = 'row';

    const typeSel = document.createElement('select');

    ['call', 'put'].forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t === 'call' ? 'Call（看涨）' : 'Put（看跌）';
      if (leg.type === t) opt.selected = true;
      typeSel.appendChild(opt);
    });
    typeSel.onchange = (e) => { leg.type = e.target.value; };

    const sideSel = document.createElement('select');
    ['long', 'short'].forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s;
      opt.textContent = s === 'long' ? '买入' : '卖出';
      if (leg.side === s) opt.selected = true;
      sideSel.appendChild(opt);
    });
    sideSel.onchange = (e) => { leg.side = e.target.value; };

    const strikeInput = document.createElement('input');
    strikeInput.type = 'number';
    strikeInput.value = leg.strike;
    strikeInput.step = '0.01';
    strikeInput.onchange = (e) => { leg.strike = parseFloat(e.target.value) || 0; renderLegs(); };
    const offsetPctNum = spot ? ((leg.strike / spot - 1) * 100) : 0;
    const offsetPct = offsetPctNum.toFixed(2);
    const strikeHint = document.createElement('span');
    strikeHint.className = 'hint-inline';
    strikeHint.textContent = `${offsetPctNum >= 0 ? '+' : ''}${offsetPct}% 相对现价`;

    const strikeWrap = document.createElement('div');
    strikeWrap.className = 'input-stack';
    strikeWrap.appendChild(strikeInput);
    strikeWrap.appendChild(strikeHint);

    const premiumInput = document.createElement('input');

    premiumInput.type = 'number';
    premiumInput.value = leg.premium;
    premiumInput.step = '0.01';
    premiumInput.onchange = (e) => { leg.premium = parseFloat(e.target.value) || 0; };

    const qtyInput = document.createElement('input');
    qtyInput.type = 'number';
    qtyInput.value = leg.qty;
    qtyInput.step = '1';
    qtyInput.onchange = (e) => { leg.qty = parseInt(e.target.value, 10) || 0; };

    const removeBtn = document.createElement('button');
    removeBtn.textContent = '删除';
    removeBtn.className = 'remove';
    removeBtn.onclick = () => { legs.splice(idx, 1); renderLegs(); };

    [typeSel, sideSel, strikeWrap, premiumInput, qtyInput, removeBtn].forEach((el) => row.appendChild(el));
    legsTable.appendChild(row);
  });
}


function loadStrategy(id) {
  const spot = parseFloat(spotInput.value) || 100;
  const strategy = presetStrategies.find((s) => s.id === id);
  if (!strategy) return;
  legs = strategy.legs(spot).map((l) => ({ ...l }));
  currentProfile = strategy.profile;
  noteDisplay.textContent = strategy.note;
  renderLegs();
  plot();
}

function addLeg() {
  legs.push({ type: 'call', side: 'long', strike: round(parseFloat(spotInput.value) || 100), premium: 1, qty: 1 });
  renderLegs();
}

function getRange(spot, pct) {
  const min = Math.max(0, spot * (1 - pct / 100));
  const max = spot * (1 + pct / 100);
  const points = 80;
  const step = (max - min) / points;
  return Array.from({ length: points + 1 }, (_, i) => round(min + step * i));
}

function legPnl(leg, price) {
  const intrinsic = leg.type === 'call' ? Math.max(price - leg.strike, 0) : Math.max(leg.strike - price, 0);
  const signedQty = leg.qty;
  const payoff = leg.side === 'long' ? intrinsic - leg.premium : leg.premium - intrinsic;
  return payoff * signedQty;
}

function totalPnl(price) {
  return legs.reduce((acc, leg) => acc + legPnl(leg, price), 0);
}

function netPremium() {
  return legs.reduce((acc, leg) => {
    const sign = leg.side === 'long' ? -1 : 1;
    return acc + sign * leg.premium * leg.qty;
  }, 0);
}

function hasNakedShort() {
  const hasShortCall = legs.some((l) => l.side === 'short' && l.type === 'call');
  const hasShortPut = legs.some((l) => l.side === 'short' && l.type === 'put');
  const hasLongCall = legs.some((l) => l.side === 'long' && l.type === 'call');
  const hasLongPut = legs.some((l) => l.side === 'long' && l.type === 'put');
  return (hasShortCall && !hasLongCall) || (hasShortPut && !hasLongPut);
}

function computeProfile(maxProfit, maxLoss) {

  if (!legs.length) return '未定义';
  if (currentProfile) return currentProfile;
  if (!isFinite(maxProfit) && isFinite(maxLoss)) return '收益无限 / 风险有限';
  if (isFinite(maxProfit) && !isFinite(maxLoss)) return '收益有限 / 风险无限';
  if (!isFinite(maxProfit) && !isFinite(maxLoss)) return '收益与风险均无限';
  return '收益风险均有限';
}

function plot() {
  const spot = parseFloat(spotInput.value);
  const pct = parseFloat(rangeInput.value);
  if (!legs.length || !spot || !pct) return;

  const prices = getRange(spot, pct);
  const data = prices.map((p) => totalPnl(p));
  const points = prices.map((p, idx) => ({ x: p, y: data[idx] }));
  const maxProfit = Math.max(...data);
  const maxLoss = Math.min(...data);

  const extremaPoints = [];
  const maxIdx = data.indexOf(maxProfit);
  const minIdx = data.indexOf(maxLoss);
  if (maxIdx >= 0) extremaPoints.push({ x: prices[maxIdx], y: maxProfit, label: '最大盈' });
  if (minIdx >= 0) extremaPoints.push({ x: prices[minIdx], y: maxLoss, label: '最大亏' });

  const breakevens = [];
  const breakevenPoints = [];

  for (let i = 1; i < prices.length; i += 1) {
    if ((data[i - 1] <= 0 && data[i] >= 0) || (data[i - 1] >= 0 && data[i] <= 0)) {
      const x1 = prices[i - 1];
      const x2 = prices[i];
      const y1 = data[i - 1];
      const y2 = data[i];
      const slope = (y2 - y1) / (x2 - x1 || 1);
      const breakeven = x1 - y1 / (slope || 1e-9);
      const rounded = round(breakeven);
      breakevens.push(rounded);
      breakevenPoints.push({ x: rounded, y: 0 });
    }
  }

  const netPrem = netPremium();
  maxProfitEl.textContent = formatMoney(maxProfit);
  maxLossEl.textContent = formatMoney(maxLoss);
  breakevensEl.textContent = breakevens.length ? breakevens.map((b) => `￥${b}`).join(' / ') : '无交叉';
  profileEl.textContent = computeProfile(maxProfit, maxLoss);
  noteDisplay.textContent = noteInput.value || noteDisplay.textContent;
  netPremiumEl.textContent = `${netPrem >= 0 ? '+' : ''}${formatMoney(netPrem)}`;

  legsCountEl.textContent = `${legs.length} 腿`;
  const naked = hasNakedShort();
  riskText.textContent = naked ? '存在裸卖风险' : '风险可控';
  riskBadge.classList.toggle('warning', naked);

  const ctx = document.getElementById('pnlChart');
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    data: {
      datasets: [
        {
          type: 'line',
          label: '到期收益 (￥)',
          data: points,
          parsing: false,
          fill: false,
          borderColor: '#7c3aed',
          backgroundColor: '#7c3aed',
          tension: 0.12,
          borderWidth: 2,
        },
        {
          type: 'scatter',
          label: '盈亏平衡',
          data: breakevenPoints,
          parsing: false,
          pointRadius: 5,
          pointBackgroundColor: '#06b6d4',
          showLine: false,
        },
        {
          type: 'scatter',
          label: '极值',
          data: extremaPoints,
          parsing: false,
          pointRadius: 5.5,
          pointBackgroundColor: '#fbbf24',
          pointBorderColor: '#fbbf24',
          showLine: false,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `价格 ￥${ctx.parsed.x}，收益 ￥${round(ctx.parsed.y)}`,
          },
        },
      },
      scales: {
        x: { type: 'linear', ticks: { color: '#94a3b8' }, title: { display: true, text: '到期标的价格', color: '#cbd5e1' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { ticks: { color: '#94a3b8' }, title: { display: true, text: '收益 (￥)', color: '#cbd5e1' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      },
      interaction: { intersect: false, mode: 'nearest' },
    },
  });
}


function formatMoney(num) {
  if (!isFinite(num)) return '无限';
  return `￥${round(num)}`;
}

async function fetchQuote() {
  const instrument = instrumentInput.value.trim() || `${currencySelect.value}-PERPETUAL`;
  quoteStatus.textContent = `拉取中：${instrument}`;
  quoteStatus.classList.remove('error');
  try {
    const res = await fetch(`https://www.deribit.com/api/v2/public/ticker?instrument_name=${instrument}`);
    const data = await res.json();
    if (!data.result) throw new Error(data.error ? data.error.message : '无结果');
    const r = data.result;
    quoteUnderlying.textContent = r.underlying_price ? `$${round(r.underlying_price)}` : '-';
    quoteLast.textContent = r.last_price ? `$${round(r.last_price)}` : '-';
    const bid = r.best_bid_price ? `$${round(r.best_bid_price)}` : '-';
    const ask = r.best_ask_price ? `$${round(r.best_ask_price)}` : '-';
    quoteBidAsk.textContent = `${bid} / ${ask}`;
    quoteIv.textContent = r.mark_iv ? `${round(r.mark_iv * 100)}%` : '-';
    quoteTs.textContent = r.timestamp ? new Date(r.timestamp).toLocaleString() : '-';
    quoteStatus.textContent = '成功获取（Deribit 公共行情）';
  } catch (e) {
    quoteStatus.textContent = `获取失败：${e.message}`;
    quoteStatus.classList.add('error');
  }
}

// Event bindings

loadPresetBtn.addEventListener('click', () => loadStrategy(presetSelect.value));
categoryFilter.addEventListener('change', (e) => {
  selectedCategory = e.target.value;
  renderPresetSelect();
  renderLibrary();
});
addLegBtn.addEventListener('click', addLeg);
plotBtn.addEventListener('click', plot);
spotInput.addEventListener('change', () => { renderLegs(); plot(); });
rangeInput.addEventListener('change', plot);
resetBtn.addEventListener('click', () => {

  spotInput.value = 100;
  rangeInput.value = 40;
  expiryInput.value = '';
  noteInput.value = '';
  currentProfile = '';
  loadStrategy(presetStrategies[0].id);
});

fetchQuoteBtn?.addEventListener('click', fetchQuote);
instrumentInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') fetchQuote();
});

noteInput.addEventListener('change', () => {

  noteDisplay.textContent = noteInput.value;
});

if ('serviceWorker' in navigator) {

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch((err) => console.error('SW register failed', err));
  });
}

init();


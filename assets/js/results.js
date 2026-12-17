
'use strict';

const elements = Object.fromEntries(['source','year','test','status','reset','scope','metrics','count','body','more','sync']
  .map(name => [name, document.getElementById('results-' + name)]));
const PAGE_SIZE = 40;
const integerFormat = new Intl.NumberFormat('ms-MY');
const monthFormat = new Intl.DateTimeFormat('ms-MY', { month: 'short', year: 'numeric', timeZone: 'UTC' });
let dataset;
let limit = PAGE_SIZE;

function scopedRows(records, scope) {
  return records.filter(row => scope === 'results' ? row.scope !== 'reference' : row.scope === scope);
}
function filteredRows(records, filters) {
  return scopedRows(records, filters.source).filter(row =>
    (!filters.year || String(row.year) === filters.year) &&
    (!filters.test || row.test === filters.test) &&
    (!filters.status || row.status === filters.status)
  );
}
function setOptions(select, prompt, items) {
  const oldValue = select.value;
  select.replaceChildren(new Option(prompt, ''), ...items.map(([value, label]) => new Option(label, value)));
  select.value = items.some(([value]) => oldValue === value) ? oldValue : '';
}
function refillFilters() {
  const scoped = scopedRows(dataset.records, elements.source.value);
  const years = [...new Set(scoped.map(row => String(row.year)))].sort().reverse();
  setOptions(elements.year, 'Semua tahun', years.map(year => [year, year]));
  const active = scoped.filter(row => !elements.year.value || String(row.year) === elements.year.value);
  const tests = [...new Set(active.map(row => row.test))].sort();
  setOptions(elements.test, 'Semua ujian', tests.map(test => [test, test]));
  const statuses = [...new Set(active.map(row => row.status))];
  setOptions(elements.status, 'Semua status', statuses.map(status => [status, dataset.labels[status]]));
}
function makeNode(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}
function render() {
  const filters = Object.fromEntries(['source','year','test','status'].map(key => [key, elements[key].value]));
  const rows = filteredRows(dataset.records, filters);
  const counts = Object.create(null);
  for (const row of rows) counts[row.status] = (counts[row.status] ?? 0) + 1;
  elements.metrics.replaceChildren(...Object.entries(dataset.labels).filter(([key]) => counts[key]).map(([key, label]) => {
    const item = document.createElement('div');
    item.className = 'results-metric results-' + key;
    item.append(makeNode('dt', label), makeNode('dd', integerFormat.format(counts[key])));
    return item;
  }));
  elements.scope.textContent = filters.source === 'reference'
    ? 'Tab rujukan boleh mengandungi rekod yang sama seperti tab tahunan. Jumlahnya dikira di paparan rujukan ini.'
    : 'Keputusan campuran dikira satu rekod. Bacaan serologi dan rekod tanpa keputusan kekal dalam kategori masing-masing.';
  elements.count.textContent = integerFormat.format(rows.length) + ' rekod';
  const tr = rows.slice(0, limit).map(row => {
    const item = document.createElement('tr');
    const month = row.month ? monthFormat.format(new Date(row.month + '-01T00:00:00Z')) : 'Bulan belum disahkan (' + row.year + ')';
    item.append(...[month, row.test, dataset.labels[row.status], row.reading || '—', row.samples ?? '—'].map(value => makeNode('td', value)));
    return item;
  });
  if (!tr.length) {
    const item = document.createElement('tr');
    const cell = makeNode('td', 'Tiada rekod untuk penapis ini.');
    cell.colSpan = 5;
    item.append(cell);
    tr.push(item);
  }
  elements.body.replaceChildren(...tr);
  elements.more.hidden = rows.length <= limit;
}
function applyFilters() {
  if (!dataset) return;
  limit = PAGE_SIZE;
  refillFilters();
  render();
}
for (const key of ['source','year','test','status']) elements[key].addEventListener('change', applyFilters);
elements.reset.addEventListener('click', () => {
  elements.source.value = 'results';
  for (const key of ['year','test','status']) elements[key].value = '';
  applyFilters();
});
elements.more.addEventListener('click', () => {
  limit += PAGE_SIZE;
  render();
});

async function loadResults() {
  try {
    const response = await fetch('./data/all-results.json', { cache: 'no-cache' });
    if (!response.ok) throw Error('HTTP ' + response.status);
    const payload = await response.json();
    if (payload.schemaVersion !== 1 || !payload.labels || !Array.isArray(payload.records)) throw Error('Format rekod tidak sah');
    dataset = payload;
    const date = new Intl.DateTimeFormat('ms-MY', { dateStyle: 'medium', timeZone: 'Asia/Kuala_Lumpur' }).format(new Date(payload.modifiedAt));
    elements.sync.textContent = 'Versi spreadsheet: ' + date;
    applyFilters();
  } catch (error) {
    console.error(error);
    elements.sync.textContent = 'Data keputusan tidak tersedia. Cuba muat semula halaman.';
  }
}
loadResults();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(console.warn));
}

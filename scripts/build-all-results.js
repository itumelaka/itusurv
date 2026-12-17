
'use strict';

const labels = {
  positive: 'Positif',
  negative: 'Negatif',
  mixed: 'Keputusan campuran',
  awaiting: 'Belum ada keputusan',
  reference: 'Rujuk laporan',
  review: 'Semakan audit',
  titre: 'Bacaan serologi',
  other: 'Dapatan lain',
  register: 'Daftar ujian'
};

const testGroups = [
  [/^(?:AI|ND)(?:[- ]HI)?$/i, value => value.toUpperCase().replace(' ', '-')],
  [/MYCOPLASMA/i, () => 'Mycoplasma'],
  [/AMR/i, () => 'AMR'],
  [/HISTOPATHOLOGY/i, () => 'Histopatologi'],
  [/POST\s*MORT/i, () => 'Post-mortem'],
  [/PARASIT/i, () => 'Parasitologi'],
  [/RT\s*[- ]?PCR/i, () => 'RT-PCR'],
  [/\bVIROLOGY\b/i, () => 'Virologi'],
  [/SALMONELLA/i, () => 'Salmonella / bakteriologi'],
  [/BACTERIOLOGY|E[. ]?\s*COLI/i, () => 'Bakteriologi']
];
const clean = value => String(value ?? '').trim().replace(/\s+/g, ' ');
const names = [
  [/\bSALMONELLA\s+(BRAENDERUP|AGONA|ALTONA|INFANTIS|HINDMARSH|JEDBURGH|WELTEVREDEN|(?:PARATYH?PI|PARATYPHI)\s*B)\b/i,
    value => 'Salmonella ' + value.replace(/^SALMONELLA\s+/i, '').replace(/^PARATY.*$/i, 'Paratyphi B').toLowerCase().replace(/^[a-z]/, c => c.toUpperCase()).replace('phi b','phi B')],
  [/\b(?:ESCHERICHIA\s+|E[.\s-]*)COLI\b/i, () => 'Escherichia coli'],
  [/\bMYCOPLASMA\b/i, () => 'Mycoplasma'],
  [/\bKLEBSIELLA PNEUMONIAE\b/i, () => 'Klebsiella pneumoniae'],
  [/\b(?:AEROMONAS|PROTEUS|STAPH|COCCIDIA|PROTALGES|DERMANYSSUS)\b/i, value => value[0].toUpperCase()+value.slice(1).toLowerCase()]
];
function namedFindings(text) {
  return names.flatMap(([pattern, label]) => {
    const hit = clean(text).match(pattern);
    return hit ? [label(hit[0])] : [];
  });
}
function monthOf(value, year) {
  const match = clean(value).replace(/\s+/g, '').match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})$/);
  if (!match) return '';
  const month = Number(match[2]);
  const enteredYear = Number(match[3]) + (match[3].length === 2 ? 2000 : 0);
  if (enteredYear !== year || month < 1 || month > 12 || Number(match[1]) < 1 || Number(match[1]) > new Date(year, month, 0).getDate()) return '';
  return year + '-' + String(month).padStart(2, '0');
}
function countOf(value) {
  const v = clean(value);
  return /^\d{1,5}$/.test(v) ? Number(v) : null;
}
function testName(value) {
  for (const [pattern, label] of testGroups) if (pattern.test(value)) return label(value);
  return 'Ujian lain / tidak dinyatakan';
}
function titreReading(titre, gmt) {
  const safe = value => /^[<>≤≥]?[\d.]+(?:\/\d+)?$/.test(clean(value)) ? clean(value) : '';
  return [safe(titre) && 'Titer ' + safe(titre), safe(gmt) && 'GMT ' + safe(gmt)].filter(Boolean).join(' · ');
}
function classify(result, serotype, notes, test) {
  if (/\bGMT\b/i.test(result) || /^(AI|ND)-HI$/.test(test)) {
    const gmt = result.match(/\bGMT\s*([<>]?\d+(?:\.\d+)?)/i)?.[1];
    return [result ? 'titre' : 'awaiting', titreReading('', gmt)];
  }
  const negative = /\b(?:NOT\s+ISOLATED|NOT\s+DETECTED|NEGATIVE|NEGATIF)\b|^\s*-\s*VE\b/i.test(result);
  const positive = !negative && /\b(?:ISOLATED|POSITIVE|POSITIF|DETECTED)\b|^\s*\+\s*VE\b/i.test(result);
  const ecoli = /\bISOLATED\s*E[.\s-]*COLI\b/i.test(notes) && !/\bNOT\s+ISOLATED\s*E[.\s-]*COLI\b/i.test(notes);
  const classified = [...new Set([...namedFindings(serotype), ...namedFindings(result),
    ...(ecoli ? ['Escherichia coli'] : namedFindings(notes).filter(x => /^Salmonella|Protalges|Dermanyssus/.test(x)))])];
  const finding = classified.join(', ');
  if (negative && ecoli) return ['mixed', 'Ujian utama: Tidak diasingkan · E. coli: Diasingkan'];
  if (negative) return ['negative', /NOT\s+ISOLATED/i.test(result) ? 'Tidak diasingkan' : 'Negatif / tidak dikesan'];
  if (positive && /\bMVZT0048\/24\b/i.test(result)) return ['review', finding];
  if (positive || ecoli || finding) return ['positive', finding || 'Positif dilaporkan'];
  if (!result) return ['awaiting', ''];
  if (/^REFER\b/i.test(result)) return ['reference', 'Keputusan dalam laporan makmal'];
  return ['other', 'Semak dapatan dalam rekod sumber'];
}

function buildSnapshot(sheets, modifiedAt) {
  const records = [];
  for (const [tab, rows] of Object.entries(sheets)) {
    const year = Number(tab.match(/^20\d{2}/)?.[0]) || (tab === 'Sheet6' ? 2024 : tab === 'Sheet10' ? 2025 : 0);
    if (!year || !rows.length) continue;
    const scope = tab === 'Sheet6' || tab === 'Sheet10' ? 'reference' : /AI\s*,\s*ND/i.test(tab) ? 'serology' : 'main';
    const headerIndex = rows.findIndex(row => row.some(value => /^TARIKH SAMPEL$/i.test(clean(value))));
    if (headerIndex < 0) throw Error('Tajuk TARIKH SAMPEL tiada dalam tab ' + tab);
    const headers = rows[headerIndex].map(value => clean(value).toUpperCase());
    const col = name => headers.indexOf(name);
    const findingIndex = headers.findIndex(value => /FINDINGS/.test(value));
    const sizeIndex = headers.findIndex(value => /JUMLAH SAMPE?L|NO\.OF SERUM/.test(value));
    let month = '';
    let priorTest = '';
    for (const row of rows.slice(headerIndex + 1)) {
      const get = name => clean(row[col(name)]);
      const date = get('TARIKH SAMPEL');
      const sample = clean(row[headers.findIndex(value => value.startsWith('JENIS SAMPEL'))]);
      const test = get('UJIAN');
      const finding = clean(row[findingIndex]);
      const serotype = get('SEROTYPING RESULT');
      const notes = get('CATATAN');
      const titre = get('TITER');
      const gmt = get('GMT');
      if (/^TOTAL$/i.test(test) || !(date || sample || finding || test || titre || gmt)) continue;
      if (date) {
        month = monthOf(date, year);
        priorTest = '';
      }
      if (test) priorTest = test;
      if (scope === 'serology' && !(test || titre || gmt)) continue;
      if (tab === 'Sheet10' && !(date && test)) continue;
      if (scope === 'main' && !date && !sample && !finding && !test) continue;
      const type = tab === 'Sheet6' ? 'Salmonella / bakteriologi' : testName(test || (scope === 'serology' ? priorTest : ''));
      const [status, reading] = scope === 'serology'
        ? [titre || gmt ? 'titre' : 'awaiting', titreReading(titre, gmt)]
        : tab === 'Sheet10' ? ['register', '']
        : classify(finding, serotype, notes, type);
      records.push({ year, month: date || scope !== 'main' ? month : '', scope, test: type, status, reading, samples: countOf(row[sizeIndex]) });
    }
  }
  records.sort((a,b) => b.year-a.year || b.month.localeCompare(a.month));
  return { schemaVersion: 1, modifiedAt, labels, records };
}

if (typeof module !== 'undefined') {
  module.exports = { buildSnapshot, classify };
  if (require.main === module) {
    const fs = require('node:fs');
    const input = JSON.parse(fs.readFileSync(process.argv[2] || 0, 'utf8'));
    process.stdout.write(JSON.stringify(buildSnapshot(input.sheets, input.modifiedAt)) + '\n');
  }
}

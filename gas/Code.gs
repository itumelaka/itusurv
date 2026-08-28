/**
 * ITUSurv Live Surveillance API
 * Google Apps Script Web App
 *
 * GET:
 *   ?action=health
 *   ?action=surveillance&years=2023,2024,2025
 *
 * Source:
 *   KEPUTUSAN UJIAN MAKMAL BAGI TERNAKAN POLTRI
 */

const CONFIG = Object.freeze({
  SPREADSHEET_ID: '1j-ZLQ5TymsFz4Y0hiy7sarpyd5v0JoI4U6fJRc_lfCQ',
  DEFAULT_YEARS: ['2023', '2024', '2025'],
  CACHE_SECONDS: 60,
  API_VERSION: '1.0.0'
});

// Explicit audit overrides.
// These must stay small, reviewable and documented.
const EVENT_OVERRIDES = Object.freeze({
  'MVZT0048/24': {
    classification: 'PENDING_REVIEW',
    dashboardPositive: false,
    evidenceStatus: 'NO_ATTACHMENT',
    evidence: [],
    auditNote:
      'Spreadsheet states ISOLATED at Sangkar and Pallet Dedak, but no source report attachment is available. Excluded from positive KPI pending source reconciliation.'
  }
});

const LOCATION_MAP = Object.freeze({
  'REBAN KOSONG C A.KAMPUNG': 'Reban Kosong Ayam Kampung C',
  'AYAM KAMPUNG REBAN A': 'Reban Ayam Kampung A',
  'AYAM KAMPUNG': 'Reban Ayam Kampung',
  'AYAM PENELUR': 'Reban Ayam Penelur',
  'AYAM PEDAGING': 'Reban Ayam Pedaging',
  'AY.PENELUR': 'Reban Ayam Penelur',
  'AY.PEDAGING': 'Reban Ayam Pedaging',
  'HY-LINE BROWN': 'Hy-Line Brown',
  'PUYUH': 'Reban Puyuh',
  'PULLET': 'Reban Pullet'
});

// Operational-context overrides confirmed by the laboratory team.
const CONTEXT_OVERRIDES = Object.freeze({
  '2025|2025-05-05|PULLET': {
    locationNormalised: 'Reban Pullet',
    eventType: 'FOLLOW_UP_INVESTIGATION',
    auditNote:
      'Team confirmation: follow-up from Pullet health/mortality investigation; separate chain from Reban C.'
  },
  '2025|2025-05-05|AYAM KAMPUNG': {
    locationNormalised: 'Reban C Ayam Kampung',
    eventType: 'RESAMPLING',
    parentEventId: '2025-MVZT0331-25',
    auditNote:
      'Team confirmation: re-sampling Reban C after Ayam Kampung moved in; clearance follow-up.'
  },
  '2025|2025-02-25|REBAN KOSONG C A.KAMPUNG': {
    locationNormalised: 'Reban Kosong Ayam Kampung C',
    eventType: 'PRE_MOVE_EMPTY_HOUSE',
    auditNote:
      'Team confirmation: Reban C was empty at sampling before Ayam Kampung were moved from Reban A.'
  }
});

function doGet(e) {
  const params = (e && e.parameter) || {};
  const action = String(params.action || 'surveillance').toLowerCase();

  try {
    if (action === 'health') {
      return jsonResponse_({
        ok: true,
        service: 'ITUSurv Live Surveillance API',
        version: CONFIG.API_VERSION,
        timestamp: new Date().toISOString()
      });
    }

    if (action !== 'surveillance') {
      return jsonResponse_({
        ok: false,
        error: 'UNKNOWN_ACTION',
        allowed: ['health', 'surveillance']
      });
    }

    const years = parseYears_(params.years);
    const cacheKey = 'surveillance:' + years.join(',');
    const cache = CacheService.getScriptCache();
    const cached = cache.get(cacheKey);

    if (cached && params.force !== '1') {
      const payload = JSON.parse(cached);
      payload.meta.cache = 'HIT';
      payload.meta.generatedAt = new Date().toISOString();
      return jsonResponse_(payload);
    }

    const payload = buildSurveillancePayload_(years);
    cache.put(cacheKey, JSON.stringify(payload), CONFIG.CACHE_SECONDS);
    return jsonResponse_(payload);

  } catch (err) {
    console.error(err);
    return jsonResponse_({
      ok: false,
      error: 'SERVER_ERROR',
      message: String(err && err.message ? err.message : err),
      timestamp: new Date().toISOString()
    });
  }
}

function buildSurveillancePayload_(years) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let rows = [];

  years.forEach(year => {
    const sheet = ss.getSheetByName(year);
    if (!sheet) return;
    rows = rows.concat(readYearSheet_(sheet, year));
  });

  const events = groupRowsIntoEvents_(rows);
  const positiveEvents = events.filter(e => e.dashboardPositive);
  const pendingEvents = events.filter(e => e.classification === 'PENDING_REVIEW');

  const positiveSamples = positiveEvents.reduce((n, e) => n + e.samples.length, 0);
  const locations = unique_(positiveEvents.map(e => e.locationNormalised));
  const findings = unique_(
    positiveEvents.flatMap(e => e.samples.map(s => s.displayFinding)).filter(Boolean)
  );

  // Data-quality metrics are scoped to dashboard-relevant surveillance cases:
  // positive events + explicit pending-review events.
  const qualityEvents = events.filter(e =>
    e.dashboardPositive || e.classification === 'PENDING_REVIEW'
  );

  const verified = qualityEvents.filter(e =>
    e.dashboardPositive && hasAuditedEvidence_(e)
  ).length;

  const withEvidence = qualityEvents.filter(hasAuditedEvidence_).length;

  return {
    ok: true,
    meta: {
      apiVersion: CONFIG.API_VERSION,
      generatedAt: new Date().toISOString(),
      spreadsheetId: CONFIG.SPREADSHEET_ID,
      years,
      cache: 'MISS',
      source: 'Google Sheets',
      datasetStatus: 'PROVISIONAL'
    },
    kpi: {
      positiveSamplePoints: positiveSamples,
      positiveEvents: positiveEvents.length,
      locationsInvolved: locations.length,
      findings: findings.length,
      verifiedEvents: verified,
      pendingReview: pendingEvents.length,
      evidenceCoveragePct: qualityEvents.length
        ? Math.round((withEvidence / qualityEvents.length) * 100)
        : 0
    },
    events,
    pendingReview: pendingEvents.map(e => ({
      eventId: e.eventId,
      labRef: e.labRef,
      date: e.date,
      location: e.locationNormalised,
      reason: e.auditNote
    }))
  };
}

function readYearSheet_(sheet, year) {
  const range = sheet.getDataRange();
  const values = range.getDisplayValues();
  const rich = range.getRichTextValues();

  if (!values.length) return [];

  const header = values[0].map(normalizeHeader_);
  const col = {
    bil: findHeader_(header, ['BIL']),
    ternakan: findHeader_(header, ['TERNAKAN']),
    tarikh: findHeader_(header, ['TARIKH SAMPEL']),
    sampel: findHeader_(header, ['JENIS SAMPEL (SWAB/ SERUM)', 'JENIS SAMPEL (SWAB)', 'JENIS SAMPEL']),
    findings: findHeader_(header, [
      'KEPUTUSAN/ FINDINGS (LAB.REF)',
      'KEPUTUSAN\\ FINDINGS (LAB.REF)',
      'KEPUTUSAN FINDINGS (LAB.REF)',
      'KEPUTUSAN\\ FINDINGS',
      'KEPUTUSAN FINDINGS'
    ]),
    serotype: findHeader_(header, ['SEROTYPING RESULT']),
    ujian: findHeader_(header, ['UJIAN']),
    jumlah: findHeader_(header, ['JUMLAH SAMPLE']),
    catatan: findHeader_(header, ['CATATAN']),
    laporanMakmal: findHeader_(header, ['LAPORAN MAKMAL']),
    laporanPositif: findHeader_(header, ['LAPORAN KES POSITIF'])
  };

  const out = [];
  let blockCounter = 0;
  let previousBlockSignature = '';
  let previousContext = null;

  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    if (!row.some(v => String(v).trim() !== '')) continue;

    const rawDate = cell_(row, col.tarikh);
    const rawLocation = cell_(row, col.ternakan);
    const findings = cell_(row, col.findings);
    const rawSample = cell_(row, col.sampel);
    const rawSerotypeCell = cell_(row, col.serotype);

    const labReportUrl = richLinkOrTextUrl_(rich, row, r, col.laporanMakmal);
    const positiveCaseUrl = richLinkOrTextUrl_(rich, row, r, col.laporanPositif);
    const serotypingUrl = richLinkOrTextUrl_(rich, row, r, col.serotype);

    const evidenceOnlyContinuation =
      !rawDate &&
      !rawLocation &&
      !findings &&
      !rawSample &&
      (labReportUrl || positiveCaseUrl || serotypingUrl) &&
      previousContext;

    const effectiveDate = evidenceOnlyContinuation
      ? previousContext.dateRaw
      : rawDate;

    const effectiveLocation = evidenceOnlyContinuation
      ? previousContext.ternakanRaw
      : rawLocation;

    const labRef = extractLabRef_(findings);

    const blockSignature = [
      normaliseDate_(effectiveDate),
      normalizeText_(effectiveLocation)
    ].join('|');

    if (!evidenceOnlyContinuation && blockSignature !== previousBlockSignature) {
      blockCounter++;
      previousBlockSignature = blockSignature;
    }

    const blockId = evidenceOnlyContinuation
      ? previousContext.blockId
      : year + '-BLOCK-' + blockCounter;

    const serotypeValue = /^https?:\/\//i.test(rawSerotypeCell)
      ? ''
      : rawSerotypeCell;

    const parsed = {
      sourceYear: year,
      sourceRow: r + 1,
      blockId,
      bil: cell_(row, col.bil),
      ternakanRaw: effectiveLocation,
      dateRaw: effectiveDate,
      samplePointRaw: rawSample,
      findingsRaw: findings,
      serotypeRaw: serotypeValue,
      testTypeRaw: cell_(row, col.ujian),
      sampleCountRaw: cell_(row, col.jumlah),
      notesRaw: cell_(row, col.catatan),
      labRef,
      labReportUrl,
      positiveCaseUrl,
      serotypingUrl
    };

    out.push(parsed);

    if (!evidenceOnlyContinuation && (effectiveDate || effectiveLocation)) {
      previousContext = {
        dateRaw: effectiveDate,
        ternakanRaw: effectiveLocation,
        blockId
      };
    }
  }

  return out;
}

function groupRowsIntoEvents_(rows) {
  const groups = new Map();

  rows.forEach(row => {
    const date = normaliseDate_(row.dateRaw);
    const fallbackRef = row.labRef || row.blockId || ('NOREF-' + row.sourceYear + '-' + row.sourceRow);
    const key = [row.sourceYear, date, fallbackRef, normalizeText_(row.ternakanRaw)].join('|');

    if (!groups.has(key)) {
      groups.set(key, {
        eventId: safeEventId_(row.sourceYear, fallbackRef, row.sourceRow),
        year: Number(row.sourceYear),
        date,
        labRef: row.labRef || 'NO LAB REF',
        locationRaw: row.ternakanRaw || 'Tidak dinyatakan',
        locationNormalised: normaliseLocation_(row.ternakanRaw),
        classification: 'NON_POSITIVE',
        dashboardPositive: false,
        evidenceStatus: 'SPREADSHEET_ONLY',
        evidence: [],
        eventType: 'ROUTINE_SAMPLING',
        parentEventId: '',
        auditNote: '',
        samples: [],
        sourceRows: []
      });
    }

    const event = groups.get(key);
    event.sourceRows.push(row.sourceRow);

    addEvidence_(event, row.labReportUrl, 'LAB_REPORT', 'Laporan Makmal');
    addEvidence_(event, row.positiveCaseUrl, 'POSITIVE_CASE', 'Laporan Kes Positif');
    addEvidence_(event, row.serotypingUrl, 'SEROTYPING', 'Laporan Serotyping');

    const classification = classifyRow_(row);

    if (classification.positive) {
      event.classification = 'POSITIVE';
      event.dashboardPositive = true;
      event.samples.push({
        sourceRow: row.sourceRow,
        samplePointRaw: row.samplePointRaw,
        samplePoint: normaliseSamplePoint_(row.samplePointRaw),
        organism: classification.organism,
        serotype: classification.serotype,
        displayFinding: classification.displayFinding,
        findingBasis: classification.basis
      });
    }
  });

  const events = Array.from(groups.values());

  events.forEach(event => {
    const contextKey = [
      event.year,
      event.date,
      normalizeText_(event.locationRaw)
    ].join('|');

    const contextOverride = CONTEXT_OVERRIDES[contextKey];
    if (contextOverride) {
      Object.assign(event, contextOverride);
    }

    if (event.evidence.length) {
      const hasSerotyping = event.evidence.some(x => x.type === 'SEROTYPING');
      event.evidenceStatus = hasSerotyping
        ? 'VERIFIED_SEROTYPING'
        : 'VERIFIED_REPORT';
    }

    // Apply audit overrides after inferred evidence state so an explicit audit
    // decision (for example NO_ATTACHMENT) remains authoritative.
    const override = EVENT_OVERRIDES[event.labRef];
    if (override) {
      Object.assign(event, override);
    }

    if (!event.dashboardPositive && event.classification !== 'PENDING_REVIEW') {
      event.classification = 'NON_POSITIVE';
    }
  });

  // Only keep events relevant to surveillance UI:
  // positive, pending review, or those with explicit evidence.
  return events.filter(e =>
    e.dashboardPositive ||
    e.classification === 'PENDING_REVIEW' ||
    e.evidence.length > 0
  );
}

function classifyRow_(row) {
  const isHistorical2023 = String(row.sourceYear) === '2023';
  const f = normalizeText_(row.findingsRaw);
  const note = normalizeText_(row.notesRaw);
  const testType = normalizeText_(row.testTypeRaw);
  const seroRaw = String(row.serotypeRaw || '').trim();
  const seroNorm = normalizeText_(seroRaw);

  if (/ISOLATED\s*E\.?\s*COLI/i.test(note)) {
    return {
      positive: true,
      organism: 'Escherichia coli',
      serotype: '',
      displayFinding: 'Escherichia coli',
      basis: 'CATATAN_ISOLATED_ECOLI'
    };
  }

  if (/NOT\s+ISOLATED/i.test(f)) {
    return { positive: false, basis: 'NOT_ISOLATED' };
  }

  const namedFinding = String(row.findingsRaw || '')
    .match(/\bSalmonella\s+([A-Za-z0-9 ._-]+)/i);

  if (isHistorical2023 && /BACTERIOLOG/i.test(testType) && namedFinding) {
    const named = normaliseSerotype_(
      ('Salmonella ' + namedFinding[1]).trim()
    );
    return {
      positive: true,
      organism: 'Salmonella',
      serotype: named,
      displayFinding: named,
      basis: 'HISTORICAL_NAMED_BACTERIOLOGY_FINDING'
    };
  }

  const namedNote = String(row.notesRaw || '')
    .match(/\bSalmonella\s+([A-Za-z0-9 ._-]+)/i);

  if (isHistorical2023 && /BACTERIOLOG/i.test(testType) && namedNote) {
    const named = normaliseSerotype_(
      ('Salmonella ' + namedNote[1]).trim()
    );
    return {
      positive: true,
      organism: 'Salmonella',
      serotype: named,
      displayFinding: named,
      basis: 'HISTORICAL_CATATAN_BACTERIOLOGY_FINDING'
    };
  }

  if (/PARASIT/i.test(testType) && seroRaw) {
    return {
      positive: true,
      organism: seroRaw,
      serotype: '',
      displayFinding: seroRaw,
      basis: 'PARASITOLOGY_NAMED_FINDING'
    };
  }

  if (isHistorical2023 && /PARASIT/i.test(testType)) {
    const rawNote = String(row.notesRaw || '').trim();
    if (/\b(Protalges|Dermanyssus)\b/i.test(rawNote)) {
      return {
        positive: true,
        organism: rawNote,
        serotype: '',
        displayFinding: rawNote,
        basis: 'HISTORICAL_CATATAN_PARASITOLOGY_FINDING'
      };
    }
  }

  if (/\bISOLATED\b/i.test(f)) {
    const cleanSerotype =
      seroRaw && seroNorm !== 'TB'
        ? normaliseSerotype_(seroRaw)
        : '';

    return {
      positive: true,
      organism: cleanSerotype ? 'Salmonella' : 'Organism not specified',
      serotype: cleanSerotype,
      displayFinding: cleanSerotype || 'Isolation detected - organism not specified',
      basis: 'DIRECT_ISOLATION'
    };
  }

  if (/\bPOSITIVE\b/i.test(f) && !/SEROLOGY|HI|TITRE|TITER/i.test(testType + ' ' + note)) {
    const cleanSerotype = seroRaw ? normaliseSerotype_(seroRaw) : '';
    return {
      positive: true,
      organism: cleanSerotype || 'Positive finding',
      serotype: cleanSerotype,
      displayFinding: cleanSerotype || 'Positive finding',
      basis: 'EXPLICIT_POSITIVE'
    };
  }

  return { positive: false, basis: 'NO_DIRECT_POSITIVE_RULE' };
}

function addEvidence_(event, url, type, label) {
  if (!url) return;
  if (event.evidence.some(x => x.url === url)) return;
  event.evidence.push({ type, label, url });
}

function hasAuditedEvidence_(event) {
  return event.evidenceStatus !== 'NO_ATTACHMENT' && event.evidence.length > 0;
}

function richLinkOrTextUrl_(richValues, displayRow, rowIndex, colIndex) {
  if (colIndex < 0) return '';
  try {
    const richCell = richValues[rowIndex][colIndex];
    const direct = richCell && richCell.getLinkUrl && richCell.getLinkUrl();
    if (direct) return direct;

    if (richCell && richCell.getRuns) {
      const run = richCell.getRuns().find(x => x.getLinkUrl && x.getLinkUrl());
      if (run) return run.getLinkUrl();
    }
  } catch (_) {}

  const raw = String(displayRow[colIndex] || '').trim();
  const match = raw.match(/https?:\/\/\S+/i);
  return match ? match[0] : '';
}

function extractLabRef_(value) {
  const text = String(value || '');
  const match = text.match(/\bMVZT\s*0*([0-9]{1,4})\s*\/\s*([0-9]{2,4})(?:-([A-Z0-9]+))?/i);
  if (!match) return '';
  const num = String(match[1]).padStart(4, '0');
  const year = String(match[2]).slice(-2);
  const suffix = match[3] ? '-' + match[3].toUpperCase() : '';
  return 'MVZT' + num + '/' + year + suffix;
}

function normaliseLocation_(raw) {
  const key = normalizeText_(raw);
  return LOCATION_MAP[key] || titleCase_(String(raw || '').trim()) || 'Tidak dinyatakan';
}

function normaliseSamplePoint_(raw) {
  let x = String(raw || '').trim();
  x = x.replace(/\s+/g, ' ');
  x = x.replace(/\s+[0-9]+$/i, '');
  x = x.replace(/^CLAOCA$/i, 'Cloaca');
  x = x.replace(/^KLOAKA$/i, 'Cloaca');
  x = x.replace(/^CLOACA$/i, 'Cloaca');
  x = x.replace(/^CLOAKA\s*SWAB[-\s]*\d+$/i, 'Cloaca');
  x = x.replace(/^CLOACA\s*SWAB[-\s]*\d+$/i, 'Cloaca');
  x = x.replace(/^CLAOCA\s*SWAB[-\s]*\d+$/i, 'Cloaca');
  x = x.replace(/^LANTAI\s*SWAP$/i, 'Lantai');
  x = x.replace(/^LANTAI\s*SWAB$/i, 'Lantai');
  return titleCase_(x);
}

function normaliseSerotype_(raw) {
  let x = String(raw || '').trim();
  x = x.replace(/Paratyhpi/ig, 'Paratyphi');
  x = x.replace(/\s*\([^)]*\)\s*$/g, '');
  if (/^Salmonella\b/i.test(x)) {
    x = titleCase_(x);
  }
  return x;
}

function normaliseDate_(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';

  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) {
    return iso[1] + '-' + pad2_(iso[2]) + '-' + pad2_(iso[3]);
  }

  const m = s.match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{2,4})/);
  if (m) {
    const year = m[3].length === 2 ? '20' + m[3] : m[3];
    return year + '-' + pad2_(m[2]) + '-' + pad2_(m[1]);
  }

  return s;
}

function parseYears_(raw) {
  if (!raw) return CONFIG.DEFAULT_YEARS.slice();
  const out = String(raw)
    .split(',')
    .map(x => x.trim())
    .filter(x => /^\d{4}$/.test(x));
  return out.length ? unique_(out) : CONFIG.DEFAULT_YEARS.slice();
}

function normalizeHeader_(v) {
  return String(v || '')
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

function findHeader_(headers, candidates) {
  const normalizedCandidates = candidates.map(normalizeHeader_);
  for (let i = 0; i < headers.length; i++) {
    if (normalizedCandidates.includes(headers[i])) return i;
  }
  return -1;
}

function cell_(row, index) {
  return index >= 0 ? String(row[index] || '').trim() : '';
}

function normalizeText_(v) {
  return String(v || '').replace(/\s+/g, ' ').trim().toUpperCase();
}

function titleCase_(v) {
  return String(v || '')
    .toLowerCase()
    .replace(/\b\w/g, c => c.toUpperCase());
}

function unique_(arr) {
  return Array.from(new Set(arr));
}

function pad2_(v) {
  return String(v).padStart(2, '0');
}

function safeEventId_(year, ref, row) {
  return String(year) + '-' + String(ref || ('ROW' + row))
    .replace(/[^A-Z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '');
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


const AUDITED_YEARS = ['2023', '2024', '2025'];
const PROVISIONAL_YEAR = '2026';
const SUPPORTED_YEARS = [...AUDITED_YEARS, PROVISIONAL_YEAR];
const PROVISIONAL_NOTE = 'Data 2026 sementara. Semakan laporan makmal belum selesai.';
const APP = {
  data:null,
  selectedYears:new Set(AUDITED_YEARS),
  pathogen:'ALL',
  location:'ALL',
  showAll:false,
  lastGood:null,
  aiContextKey:''
};
const MONTHS=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'];
const monthIndexFromDate=d=>{const n=Number(String(d).slice(5,7));return Number.isFinite(n)&&n>=1&&n<=12?n-1:0};
const uniq=a=>[...new Set(a)].filter(Boolean).sort((a,b)=>String(a).localeCompare(String(b)));
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
const positiveEvents=()=>APP.data ? APP.data.events.filter(e=>e.dashboardPositive) : [];
const rowsOf=events=>events.flatMap(e=>e.samples.map(s=>({event:e,sample:s})));
const finding=s=>s.displayFinding||s.serotype||s.organism||'Tidak dinyatakan';

function filteredEvents(){
  return positiveEvents().filter(e=>{
    const y=APP.selectedYears.has(String(e.year));
    const l=APP.location==='ALL'||e.locationNormalised===APP.location;
    const p=APP.pathogen==='ALL'||e.samples.some(s=>finding(s)===APP.pathogen);
    return y&&l&&p;
  }).map(e=>APP.pathogen==='ALL'?e:{...e,samples:e.samples.filter(s=>finding(s)===APP.pathogen)});
}
function countBy(arr,fn){return arr.reduce((m,x)=>{const k=fn(x);m[k]=(m[k]||0)+1;return m},{})}
function showLoading(on){
  loadingOverlay.classList.toggle('show',on);
  loadingOverlay.setAttribute('aria-hidden',String(!on));
  refreshData.classList.toggle('loading',on);
  refreshData.disabled=on;
}
function toast(msg,error=false){
  const el=document.getElementById('toast');el.textContent=msg;el.className='toast show'+(error?' error':'');
  clearTimeout(toast._t);toast._t=setTimeout(()=>el.className='toast',3200);
}
function formatSync(iso){
  try{return new Intl.DateTimeFormat('ms-MY',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kuala_Lumpur'}).format(new Date(iso))}
  catch{return iso}
}
async function loadLive(force=false){
  showLoading(true);
  try{
    // Always fetch the complete supported dataset.
    // Year buttons only filter data already loaded in the browser.
    const payload=await ITUSurvLive.fetchLatest({years:SUPPORTED_YEARS,force});
    APP.data=payload;
    populateFilters();renderAll();
    APP.lastGood=payload;
    lastSync.textContent='Dikemas kini: '+formatSync(payload.meta.generatedAt);
    toast(force?'Data terkini berjaya disegerakkan.':'Live data berjaya dimuatkan.');
  }catch(err){
    console.error(err);
    if (APP.lastGood) {
      APP.data = APP.lastGood;
      renderAll();
      lastSync.textContent = 'Data terakhir: ' + formatSync(APP.lastGood.meta.generatedAt);
      toast('Refresh gagal. Data terakhir dikekalkan.', true);
    } else {
      lastSync.textContent = 'Data tidak tersedia';
      toast('Gagal memuatkan data dashboard. Cuba Refresh Data.', true);
    }
  }finally{showLoading(false)}
}
function syncYearButtons() {
  yearPills.querySelectorAll('[data-year]').forEach(button => {
    const selected = APP.selectedYears.has(button.dataset.year);
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

function initYears() {
  yearPills.innerHTML = SUPPORTED_YEARS.map(year =>
    `<button class="year-pill" type="button" data-year="${year}">${year}</button>`
  ).join('');
  syncYearButtons();
  yearPills.querySelectorAll('[data-year]').forEach(button => {
    button.onclick = () => {
      const year = button.dataset.year;
      if (APP.selectedYears.has(year) && APP.selectedYears.size > 1) APP.selectedYears.delete(year);
      else APP.selectedYears.add(year);
      syncYearButtons();
      populateFilters();
      renderAll();
    };
  });
}
function populateFilters(){
  const events = positiveEvents().filter(event => APP.selectedYears.has(String(event.year)));
  const ps=uniq(rowsOf(events).map(x=>finding(x.sample)));
  const ls=uniq(events.map(e=>e.locationNormalised));
  const currentP=APP.pathogen,currentL=APP.location;
  filterPathogen.innerHTML='<option value="ALL">Semua Patogen</option>'+ps.map(x=>`<option>${escapeHtml(x)}</option>`).join('');
  filterLocation.innerHTML='<option value="ALL">Semua Lokasi</option>'+ls.map(x=>`<option>${escapeHtml(x)}</option>`).join('');
  if(ps.includes(currentP)) filterPathogen.value=currentP; else APP.pathogen='ALL';
  if(ls.includes(currentL)) filterLocation.value=currentL; else APP.location='ALL';
}
function renderAll(){
  if(!APP.data)return;
  const events=filteredEvents(),rows=rowsOf(events);
  kpiSamples.textContent=rows.length;
  kpiEvents.textContent=events.length;
  kpiLocations.textContent=new Set(events.map(e=>e.locationNormalised)).size;
  kpiFindings.textContent=new Set(rows.map(x=>finding(x.sample))).size;
  const quality=filteredQualityMetrics();
  document.getElementById('sampleStatus').textContent = quality.provisional
    ? 'Includes provisional 2026 results'
    : 'Verified positive analytical rows';
  qualityCoverage.textContent = quality.provisional ? '—' : quality.evidenceCoveragePct + '%';
  qualityVerified.textContent = quality.verifiedEvents ?? '—';
  qualityPending.textContent = quality.pendingReview ?? '—';
  auditCount.textContent = quality.pendingReview ?? '—';
  recordsLoaded.textContent=`${events.length} event ditapis`;
  renderTrend(events);renderHotspots(events);renderRanks(rows);renderInsights(events,rows,quality);renderAudit(quality);renderTable(events);syncAIContext();
}

function filteredQualityEvents(){
  if(!APP.data)return [];
  return APP.data.events.filter(e=>{
    const relevant=e.dashboardPositive||e.classification==='PENDING_REVIEW';
    return relevant && APP.selectedYears.has(String(e.year));
  });
}

function filteredQualityMetrics(){
  if (APP.selectedYears.has(PROVISIONAL_YEAR)) {
    return { provisional: true, evidenceCoveragePct: null, verifiedEvents: null, pendingReview: null };
  }
  const q=filteredQualityEvents();
  const hasAuditedEvidence=e=>e.evidenceStatus!=='NO_ATTACHMENT' && (e.evidence?.length||0)>0;
  const verified=q.filter(e=>e.dashboardPositive && hasAuditedEvidence(e)).length;
  const withEvidence=q.filter(hasAuditedEvidence).length;
  const pending=q.filter(e=>e.classification==='PENDING_REVIEW').length;
  return {
    verifiedEvents:verified,
    pendingReview:pending,
    evidenceCoveragePct:q.length?Math.round((withEvidence/q.length)*100):0
  };
}

function getFilteredPositiveEvents(){
  return filteredEvents();
}

function getSelectedPendingEvents(){
  if(!APP.data)return [];
  return APP.data.events.filter(e=>
    e.classification==='PENDING_REVIEW' && APP.selectedYears.has(String(e.year))
  );
}

function getLocationRanking(events=getFilteredPositiveEvents()){
  const counts=countBy(events,e=>e.locationNormalised||'Tidak dinyatakan');
  return Object.entries(counts)
    .map(([name,eventCount])=>({name,eventCount}))
    .sort((a,b)=>b.eventCount-a.eventCount||a.name.localeCompare(b.name));
}

function getFindingRanking(events=getFilteredPositiveEvents()){
  const counts=countBy(rowsOf(events),x=>finding(x.sample));
  return Object.entries(counts)
    .map(([name,samplePointCount])=>({name,samplePointCount}))
    .sort((a,b)=>b.samplePointCount-a.samplePointCount||a.name.localeCompare(b.name));
}

function getYearComparison(events=getFilteredPositiveEvents()){
  const years=[...APP.selectedYears].sort((a,b)=>Number(a)-Number(b));
  const counts=years.map(year=>({year,count:events.filter(e=>String(e.year)===year).length}));
  const changes=counts.slice(1).map((current,index)=>{
    const previous=counts[index];
    const direction=current.count>previous.count?'increase':current.count<previous.count?'decrease':'unchanged';
    return {from:previous.year,to:current.year,fromCount:previous.count,toCount:current.count,direction,difference:current.count-previous.count};
  });
  return {counts,changes};
}

function getRecurringLocations(events=getFilteredPositiveEvents()){
  const groups=new Map();
  events.forEach(event=>{
    const name=event.locationNormalised||'Tidak dinyatakan';
    if(!groups.has(name))groups.set(name,{name,eventIds:new Set(),years:new Set()});
    const group=groups.get(name);group.eventIds.add(event.eventId);group.years.add(String(event.year));
  });
  return [...groups.values()]
    .map(group=>({name:group.name,eventCount:group.eventIds.size,years:[...group.years].sort()}))
    .filter(group=>group.eventCount>1)
    .sort((a,b)=>b.eventCount-a.eventCount||a.name.localeCompare(b.name));
}

function getRecurringFindings(events=getFilteredPositiveEvents()){
  const groups=new Map();
  events.forEach(event=>{
    new Set(event.samples.map(finding)).forEach(name=>{
      if(!groups.has(name))groups.set(name,{name,eventIds:new Set(),years:new Set()});
      const group=groups.get(name);group.eventIds.add(event.eventId);group.years.add(String(event.year));
    });
  });
  return [...groups.values()]
    .map(group=>({name:group.name,eventCount:group.eventIds.size,years:[...group.years].sort()}))
    .filter(group=>group.eventCount>1)
    .sort((a,b)=>b.eventCount-a.eventCount||a.name.localeCompare(b.name));
}

function formatYearList(years,compact=false){
  const ordered=[...years].sort((a,b)=>Number(a)-Number(b));
  if(compact)return ordered.join(' • ');
  if(ordered.length<2)return ordered[0]||'';
  if(ordered.length===2)return `${ordered[0]} and ${ordered[1]}`;
  return `${ordered.slice(0,-1).join(', ')} and ${ordered[ordered.length-1]}`;
}

function selectedYearLabel(){
  return formatYearList(APP.selectedYears);
}

function activeFilterLabel(){
  const parts=[formatYearList(APP.selectedYears,true)];
  if(APP.pathogen!=='ALL')parts.push(APP.pathogen);
  if(APP.location!=='ALL')parts.push(APP.location);
  return parts.join(' · ');
}

function describeYearComparison(comparison){
  if(comparison.counts.length<2)return '';
  const totals=comparison.counts.map(x=>`${x.year}: ${x.count}`).join(', ');
  const changes=comparison.changes.map(change=>{
    if(change.direction==='unchanged')return `${change.from} to ${change.to} was unchanged at ${change.toCount}`;
    const article=change.direction==='increase'?'an':'a';
    return `${change.from} to ${change.to} showed ${article} ${change.direction} from ${change.fromCount} to ${change.toCount}`;
  }).join('; ');
  return `Positive events by year were ${totals}; ${changes}. This is a descriptive comparison and does not imply statistical significance.`;
}

function buildExecutiveSummary(){
  const events=getFilteredPositiveEvents(),rows=rowsOf(events),locations=getLocationRanking(events),findings=getFindingRanking(events);
  const quality=filteredQualityMetrics(),period=selectedYearLabel();
  const comparison=getYearComparison(events);
  const yearCounts=comparison.counts.map(x=>`${x.year}: ${x.count} positive event${x.count===1?'':'s'}`);
  const trendLines=comparison.changes.map(change=>{
    if(change.direction==='unchanged')return `${change.from} to ${change.to}: unchanged at ${change.toCount}.`;
    return `${change.from} to ${change.to}: ${change.direction} from ${change.fromCount} to ${change.toCount}.`;
  });
  if(comparison.changes.length)trendLines.push('This comparison is descriptive and does not imply statistical significance.');
  else trendLines.push('A year-to-year direction requires more than one selected year.');
  return {
    type:'briefing',
    sections:[
      {
        label:'SITUATION',
        lines:[
          `Selected year scope: ${period}.`,
          `${events.length} positive laboratory event${events.length===1?'':'s'} across ${locations.length} location${locations.length===1?'':'s'}.`,
          `${rows.length} positive sample point${rows.length===1?'':'s'} and ${findings.length} distinct finding${findings.length===1?'':'s'}.`
        ]
      },
      {
        label:'KEY SIGNAL',
        lines:[locations[0]?`${locations[0].name} recorded the highest positive-event frequency (${locations[0].eventCount}).`:'No dashboard-positive location matches the active filters.']
      },
      {
        label:'DOMINANT FINDING',
        lines:[findings[0]?`${findings[0].name} was most frequent, with ${findings[0].samplePointCount} positive sample point${findings[0].samplePointCount===1?'':'s'}.`:'No dashboard-positive finding matches the active filters.']
      },
      {
        label:'DATA QUALITY',
        lines: quality.provisional ? [PROVISIONAL_NOTE] : [
          `Audit-scope evidence coverage: ${quality.evidenceCoveragePct}%.`,
          `${quality.pendingReview} event${quality.pendingReview===1?' remains':'s remain'} under pending review.`
        ]
      },
      {label:'YEAR TREND',lines:[...yearCounts,...trendLines]}
    ]
  };
}

function buildCurrentViewExplanation(){
  const events=getFilteredPositiveEvents(),rows=rowsOf(events),locations=getLocationRanking(events),findings=getFindingRanking(events);
  const quality=filteredQualityMetrics(),pending=getSelectedPendingEvents();
  const parts=[
    `This ${activeFilterLabel()} view contains ${rows.length} Positive Sample Point${rows.length===1?'':'s'} and ${events.length} Positive Event${events.length===1?'':'s'}.`,
    'A Positive Sample Point is one positive analytical sample row; a Positive Event groups related positive samples from the same surveillance event, so one event can contain several positive sample points.'
  ];
  if(locations[0])parts.push(`The largest location concentration is ${locations[0].name}, with ${locations[0].eventCount} positive event${locations[0].eventCount===1?'':'s'}.`);
  if(findings[0])parts.push(`The largest finding concentration is ${findings[0].name}, appearing in ${findings[0].samplePointCount} positive sample point${findings[0].samplePointCount===1?'':'s'}.`);
  if (quality.provisional) {
    parts.push(PROVISIONAL_NOTE);
  } else {
    if(quality.evidenceCoveragePct<100)parts.push(`Evidence coverage is ${quality.evidenceCoveragePct}%, so the view has a documented data-quality limitation.`);
    else parts.push('Evidence coverage is complete for the dashboard-relevant events in the selected year scope.');
    if(pending.length)parts.push(`${pending.length} pending-review event${pending.length===1?'':'s'} may affect interpretation but ${pending.length===1?'is':'are'} excluded from positive totals and rankings.`);
    else parts.push('No pending-review event affects this selected year scope.');
  }
  return parts.join(' ');
}

function buildRiskSignals(){
  const events=getFilteredPositiveEvents(),quality=filteredQualityMetrics();
  const recurringLocations=getRecurringLocations(events),recurringFindings=getRecurringFindings(events);
  const multiSampleEvents=events.filter(e=>e.samples.length>1);
  const followUps=events.filter(e=>/RESAMPLING|FOLLOW_UP/i.test(e.eventType||'')||e.parentEventId);
  const lacksQualifyingEvidence=e=>e.evidenceStatus==='NO_ATTACHMENT'||!(e.evidence?.length);
  const positiveEvidenceGaps=events.filter(lacksQualifyingEvidence);
  const auditPositiveEvents=positiveEvents().filter(e=>APP.selectedYears.has(String(e.year)));
  const auditPositiveEvidenceGaps=auditPositiveEvents.filter(lacksQualifyingEvidence);
  const pending=getSelectedPendingEvents();
  const pendingEvidenceGaps=pending.filter(lacksQualifyingEvidence);
  const signals=[];
  if(recurringLocations.length){
    const crossYear=recurringLocations.filter(x=>x.years.length>1);
    signals.push(`Recurring detection signal: ${recurringLocations.map(x=>`${x.name} (${x.eventCount} events${x.years.length>1?`, ${formatYearList(x.years)}`:''})`).join('; ')}.${crossYear.length?' Cross-year recurrence may warrant review.':''}`);
  }
  const crossYearFindings=recurringFindings.filter(x=>x.years.length>1);
  if(crossYearFindings.length)signals.push(`Cross-year finding pattern: ${crossYearFindings.map(x=>`${x.name} (${formatYearList(x.years)})`).join('; ')} requires attention in longitudinal review.`);
  if(multiSampleEvents.length)signals.push(`Multiple-sample signal: ${multiSampleEvents.length} positive event${multiSampleEvents.length===1?' contains':'s contain'} more than one positive sample point; the largest contains ${Math.max(...multiSampleEvents.map(e=>e.samples.length))}.`);
  if(followUps.length)signals.push(`Follow-up pattern: ${followUps.length} positive re-sampling or follow-up event${followUps.length===1?'':'s'} ${followUps.length===1?'is':'are'} present in the selected view and may warrant chain review.`);
  if (quality.provisional) signals.push(PROVISIONAL_NOTE);
  else if(positiveEvidenceGaps.length||quality.evidenceCoveragePct<100){
    const evidenceParts=[];
    if(events.length&&!positiveEvidenceGaps.length)evidenceParts.push('All dashboard-positive events in the current filtered view have qualifying evidence.');
    if(positiveEvidenceGaps.length)evidenceParts.push(`${positiveEvidenceGaps.length} dashboard-positive event${positiveEvidenceGaps.length===1?'':'s'} in the current filtered view lack${positiveEvidenceGaps.length===1?'s':''} qualifying evidence.`);
    const auditGapReasons=[];
    if(auditPositiveEvidenceGaps.length)auditGapReasons.push(`${auditPositiveEvidenceGaps.length} dashboard-positive event${auditPositiveEvidenceGaps.length===1?'':'s'} in the selected-year audit scope lack${auditPositiveEvidenceGaps.length===1?'s':''} qualifying evidence`);
    if(pendingEvidenceGaps.length)auditGapReasons.push(`${pendingEvidenceGaps.length} pending-review event${pendingEvidenceGaps.length===1?' has':'s have'} no qualifying attachment`);
    if(auditGapReasons.length)evidenceParts.push(`Overall audit-scope evidence coverage is ${quality.evidenceCoveragePct}% because ${auditGapReasons.join(' and ')}.`);
    else evidenceParts.push(`Overall audit-scope evidence coverage is ${quality.evidenceCoveragePct}%; an audit-scope evidence gap remains.`);
    signals.push(`Evidence signal: ${evidenceParts.join(' ')}`);
  }
  if(pending.length)signals.push(`Audit signal: ${pending.length} pending-review event${pending.length===1?' requires':'s require'} attention and ${pending.length===1?'is':'are'} excluded from positive totals.`);
  const comparison=describeYearComparison(getYearComparison(events));
  if(comparison)signals.push(`Year comparison signal: ${comparison}`);
  if(!signals.length)return 'No deterministic surveillance signal requiring specific attention was identified in the current filtered view.';
  return signals.map((signal,index)=>`${index+1}. ${signal}`).join('\n');
}

function answerDeterministicQuestion(question){
  const q=String(question||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
  const events=getFilteredPositiveEvents(),rows=rowsOf(events),period=selectedYearLabel();
  const locations=getLocationRanking(events),findings=getFindingRanking(events),quality=filteredQualityMetrics();
  const frequencyCue=/(paling\s+(banyak|kerap|common)|paling.*(banyak|kerap)|most\s+(common|frequent)|\btop\b)/.test(q);
  const yearPeakCue=/(paling\s+(tinggi|banyak)|highest|most\s+positive)/.test(q);
  if(/lokasi berulang|recurring location|repeated location/.test(q)){
    const recurring=getRecurringLocations(events);
    return recurring.length?`Recurring positive locations for ${period}: ${recurring.map(x=>`${x.name} (${x.eventCount} events)`).join('; ')}.`:`No location has more than one positive event in the selected ${period} view.`;
  }
  const comparisonIntent=(/(banding|beza|compare|comparison)/.test(q)&&(/tahun|\b20\d{2}\b/.test(q)))||(/tahun/.test(q)&&yearPeakCue);
  if(comparisonIntent){
    const comparison=getYearComparison(events);
    if(comparison.counts.length<2)return `Only ${period} is selected, so a year-to-year comparison is not available.`;
    if(/tahun/.test(q)&&yearPeakCue){
      const highest=Math.max(...comparison.counts.map(x=>x.count));
      const leaders=comparison.counts.filter(x=>x.count===highest).map(x=>x.year);
      return `${formatYearList(leaders)} ${leaders.length===1?'has':'have'} the highest positive-event count in the selected view (${highest}). ${describeYearComparison(comparison)}`;
    }
    return describeYearComparison(comparison);
  }
  const salmonellaIntent=/\bsalmonella\b/.test(q)&&(/(apa|jenis|which|what|ditemui|detected|found|ada)/.test(q)||frequencyCue);
  if(salmonellaIntent){
    const salmonella=findings.filter(x=>/^Salmonella\b/i.test(x.name));
    if(!salmonella.length)return `No Salmonella finding appears in the selected ${period} positive dataset.`;
    if(frequencyCue)return `${salmonella[0].name} is the most common Salmonella finding in the selected ${period} view (${salmonella[0].samplePointCount} positive sample points).`;
    return `Salmonella findings in the selected ${period} view: ${salmonella.map(x=>x.name).join(', ')}.`;
  }
  const locationCue=frequencyCue||/(most\s+positive|top\s+positive)/.test(q);
  const locationIntent=/(lokasi|location|reban|tempat)/.test(q)&&locationCue&&/(positif|positive|kes)/.test(q);
  if(locationIntent)return locations[0]?`${locations[0].name} has the most positive events in the selected ${period} view (${locations[0].eventCount}).`:`No positive location is present in the selected ${period} view.`;
  const findingIntent=/(finding|patogen|pathogen|organisma|organism|bakteria|bacteria|bacterium)/.test(q)&&frequencyCue;
  if(findingIntent)return findings[0]?`${findings[0].name} is the most common finding in the selected ${period} view (${findings[0].samplePointCount} positive sample points).`:`No positive finding is present in the selected ${period} view.`;
  const countCue=/(berapa|jumlah|how many|count)/.test(q);
  const sampleCountIntent=countCue&&/(sampel|sample point|sample)/.test(q)&&/(positif|positive)/.test(q);
  const eventCountIntent=countCue&&/(kes|event)/.test(q)&&/(positif|positive)/.test(q);
  if(sampleCountIntent)return `The selected ${period} view contains ${rows.length} positive sample point${rows.length===1?'':'s'}.`;
  if(eventCountIntent)return `The selected ${period} view contains ${events.length} positive event${events.length===1?'':'s'}. Pending-review records are excluded.`;
  if(/jumlah\s+(kes\s+)?positif|total\s+positive/.test(q))return `The selected ${period} view contains ${events.length} positive event${events.length===1?'':'s'} and ${rows.length} positive sample point${rows.length===1?'':'s'}. Pending-review records are excluded.`;
  const evidenceIntent=/(data|evidence|bukti)/.test(q)&&/(lengkap|complete|coverage|liputan)/.test(q);
  if (evidenceIntent && quality.provisional) return PROVISIONAL_NOTE;
  if(evidenceIntent)return `Evidence coverage for the selected ${period} year scope is ${quality.evidenceCoveragePct}%, with ${quality.verifiedEvents} verified positive event${quality.verifiedEvents===1?'':'s'}. NO_ATTACHMENT records do not qualify as evidence.`;
  const pendingIntent=/(pending|belum\s+disahkan|semakan\s+tertangguh)/.test(q);
  if (pendingIntent && quality.provisional) return PROVISIONAL_NOTE;
  if(pendingIntent){
    const pending=getSelectedPendingEvents();
    const asksWhich=/(apa|mana|which|rekod)/.test(q);
    const refs=uniq(pending.map(e=>e.labRef||e.eventId));
    const detail=asksWhich&&refs.length?` Pending record${refs.length===1?'':'s'}: ${refs.join(', ')}.`:'';
    return `${quality.pendingReview} event${quality.pendingReview===1?' is':'s are'} under pending review for the selected ${period} year scope and excluded from positive totals.${detail}`;
  }
  if(/executive summary|ringkasan/.test(q))return buildExecutiveSummary();
  return 'AI Assist Phase 1A currently supports surveillance summary, comparison, location, finding, evidence and audit questions. Full natural-language AI is planned for a later phase.';
}

function setAIResponse(response){
  aiResponse.replaceChildren();
  if(response&&response.type==='briefing'&&Array.isArray(response.sections)){
    const briefing=document.createElement('div');
    briefing.className='ai-briefing';
    response.sections.forEach(section=>{
      const block=document.createElement('section');
      block.className='ai-briefing-section';
      const label=document.createElement('h3');
      label.textContent=section.label;
      const list=document.createElement('ul');
      section.lines.forEach(line=>{
        const item=document.createElement('li');
        item.textContent=line;
        list.appendChild(item);
      });
      block.append(label,list);
      briefing.appendChild(block);
    });
    aiResponse.appendChild(briefing);
    return;
  }
  const paragraph=document.createElement('p');
  paragraph.textContent=String(response||'');
  aiResponse.appendChild(paragraph);
}

function syncAIContext(){
  if(typeof aiFilterContext==='undefined'||typeof aiResponse==='undefined')return;
  const key=[...APP.selectedYears].sort().join(',')+'|'+APP.pathogen+'|'+APP.location;
  const provisional = APP.selectedYears.has(PROVISIONAL_YEAR);
  aiFilterContext.textContent = activeFilterLabel() + (provisional ? ' · Provisional' : '');
  document.getElementById('aiMode').textContent = provisional ? 'AI ASSIST · PROVISIONAL MODE' : 'AI ASSIST · AUDITED MODE';
  document.getElementById('aiDataScope').textContent = provisional ? PROVISIONAL_NOTE : 'Interpretation based on audited ITUSurv data · Dataset status: PROVISIONAL';
  if(APP.aiContextKey&&APP.aiContextKey!==key){
    aiResponse.textContent='Dashboard filters changed. Choose a quick action or ask a question to analyse the updated view.';
  }
  APP.aiContextKey=key;
}

function renderTrend(events){
  const monthly=Array(12).fill(0);
  events.forEach(e=>monthly[monthIndexFromDate(e.date)]++);
  let running=0;const cumulative=monthly.map(v=>(running+=v));
  const maxM=Math.max(1,...monthly),maxC=Math.max(1,...cumulative);
  const bars=`<div class="chart-bars">${MONTHS.map((m,i)=>{
    const h=(monthly[i]/maxM)*82;
    return `<div class="month-col" style="--bar-h:${h}%"><span class="month-value">${monthly[i]}</span><div class="month-bar" style="height:${Math.max(1,h)}%"></div><span class="month-label">${m.toUpperCase()}</span></div>`
  }).join('')}</div>`;
  const w=1000,h=205,pad=20,step=(w-pad*2)/11;
  const pts=cumulative.map((v,i)=>({x:pad+i*step,y:h-10-(v/maxC)*(h-38)}));
  const path=pts.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)).join(' ');
  const svg=`<div class="cum-line"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path class="cum-path" d="${path}"/>${pts.map((p,i)=>`<circle class="cum-dot" cx="${p.x}" cy="${p.y}" r="4"/><text class="cum-label" x="${p.x}" y="${Math.max(10,p.y-8)}" text-anchor="middle">${cumulative[i]}</text>`).join('')}</svg></div>`;
  trendChart.innerHTML=bars+svg;
  const pending=(APP.data.pendingReview||[]).find(x=>{
    const e=APP.data.events.find(ev=>ev.eventId===x.eventId);
    return e && APP.selectedYears.has(String(e.year));
  });
  auditNote.innerHTML=APP.selectedYears.has(PROVISIONAL_YEAR) ? PROVISIONAL_NOTE : pending?`ⓘ <b>${escapeHtml(pending.labRef)}</b> dikecualikan daripada metrik positif KPI dan menunggu semakan.`:'ⓘ Tiada event pending review untuk tahun dipilih.';
}
function renderHotspots(events){
  const groups={};events.forEach(e=>(groups[e.locationNormalised]??=[]).push(e));
  const cards=Object.entries(groups).sort((a,b)=>b[1].length-a[1].length).slice(0,6);
  hotspotGrid.innerHTML=cards.map(([loc,evs])=>{
    const finds=uniq(rowsOf(evs).map(x=>finding(x.sample))).slice(0,3);
    return `<article class="hotspot-card"><div class="radar"></div><div class="hotspot-copy"><strong>${escapeHtml(loc)}</strong><small>${finds.map(escapeHtml).join('<br>')}</small></div><span class="event-badge">${evs.length} EVENT${evs.length>1?'S':''}</span></article>`
  }).join('')||'<p class="muted">Tiada hotspot dalam filter semasa.</p>';
}
function renderRankList(el,map,total){
  const items=Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,7),max=items[0]?.[1]||1;
  el.innerHTML=items.map(([name,v],i)=>{
    const pct=total?((v/total)*100).toFixed(1):'0.0';
    return `<div class="rank-row"><span class="rank-no">${i+1}</span><span class="rank-name" title="${escapeHtml(name)}">${escapeHtml(name)}</span><div class="rank-track"><div class="rank-fill" style="width:${v/max*100}%"></div></div><span class="rank-count">${v}</span><span class="rank-pct">${pct}%</span></div>`
  }).join('')||'<p class="muted">Tiada data.</p>';
}
function renderRanks(rows){
  renderRankList(sampleRank,countBy(rows,x=>x.sample.samplePoint),rows.length);
  renderRankList(pathogenRank,countBy(rows,x=>finding(x.sample)),rows.length);
}
function renderInsights(events,rows,quality){
  const sampleCounts=countBy(rows,x=>x.sample.samplePoint);
  const findingCounts=countBy(rows,x=>finding(x.sample));
  const locCounts=countBy(events,x=>x.locationNormalised);
  const topSample=Object.entries(sampleCounts).sort((a,b)=>b[1]-a[1])[0];
  const topFinding=Object.entries(findingCounts).sort((a,b)=>b[1]-a[1])[0];
  const recurring=Object.entries(locCounts).filter(([,v])=>v>1).sort((a,b)=>b[1]-a[1]);
  const evidence=quality.evidenceCoveragePct;
  const insights=[];
  if(topSample) insights.push({icon:'◎',html:`<b>${escapeHtml(topSample[0])}</b> ialah titik sampel dominan dengan ${topSample[1]} positive sample point.`});
  if(topFinding) insights.push({icon:'✣',html:`Finding paling kerap ialah <b>${escapeHtml(topFinding[0])}</b> (${topFinding[1]} sample point).`});
  if(recurring.length) insights.push({icon:'⌖',html:`Positif berulang dikesan di <b>${recurring.length} lokasi</b>, terutama ${escapeHtml(recurring[0][0])}.`});
  insights.push({icon:'◇',html: quality.provisional ? PROVISIONAL_NOTE : `Evidence coverage kini <b>${evidence}%</b>; ${quality.pendingReview} event masih pending review untuk tahun dipilih.`});
  insightList.innerHTML=insights.slice(0,4).map(x=>`<div class="insight-item"><span class="insight-icon">${x.icon}</span><p>${x.html}</p></div>`).join('');
}
function renderAudit(quality){
  matrixVerifiedEvents.textContent = quality.verifiedEvents ?? '—';
  matrixEvidence.textContent = quality.verifiedEvents ?? '—';
  matrixPendingEvents.textContent = quality.pendingReview ?? '—';
  matrixPending.textContent = quality.pendingReview ?? '—';
  const p=(APP.data.pendingReview||[]).filter(x=>{
    const e=APP.data.events.find(ev=>ev.eventId===x.eventId);
    return e && APP.selectedYears.has(String(e.year));
  });
  auditDetail.innerHTML=quality.provisional ? PROVISIONAL_NOTE : p.length?p.map(x=>`⚠ ${escapeHtml(x.labRef)} — ${escapeHtml(x.reason)}`).join('<br>'):'✓ Tiada audit exception aktif.';
}
function renderTable(events){
  const sorted=[...events].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const selected=APP.showAll?sorted:sorted.slice(0,8);
  eventsTable.innerHTML=selected.map(e=>{
    const first=e.samples[0]||{};
    const findings=uniq(e.samples.map(finding)).join(', ');
    const points=uniq(e.samples.map(s=>s.samplePoint)).join(', ');
    const evCount=e.evidence?.length||0;
    return `<tr><td>${escapeHtml(e.date)}</td><td>${escapeHtml(e.eventId)}</td><td>${escapeHtml(e.locationNormalised)}</td><td>${escapeHtml(findings)}</td><td>${escapeHtml(points)}</td><td><span class="status-pill">${String(e.year) === PROVISIONAL_YEAR ? 'Provisional' : 'Positive'}</span></td><td>${evCount?`<button class="evidence-btn" data-evidence="${escapeHtml(e.eventId)}">Lihat Bukti (${evCount})</button>`:`<button class="evidence-btn disabled">Tiada Lampiran</button>`}</td><td><button class="detail-btn" data-detail="${escapeHtml(e.eventId)}">Event Detail</button></td></tr>`
  }).join('');
  eventsTable.querySelectorAll('[data-evidence]').forEach(b=>b.onclick=()=>openEvidence(b.dataset.evidence));
  eventsTable.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>openEvent(b.dataset.detail));

  const mobile=document.getElementById('mobileEvents');
  if(mobile){
    mobile.innerHTML=selected.map(e=>{
      const findings=uniq(e.samples.map(finding)).join(', ');
      const points=uniq(e.samples.map(s=>s.samplePoint)).join(', ');
      const evCount=e.evidence?.length||0;
      return `<article class="mobile-event-card">
        <div class="mobile-event-head">
          <div>
            <span class="mobile-date">${escapeHtml(e.date)}</span>
            <strong>${escapeHtml(e.locationNormalised)}</strong>
          </div>
          <span class="status-pill">${String(e.year) === PROVISIONAL_YEAR ? 'Provisional' : 'Positive'}</span>
        </div>
        <div class="mobile-event-id">${escapeHtml(e.eventId)}</div>
        <div class="mobile-event-grid">
          <div><span>Patogen / Organisma</span><b>${escapeHtml(findings)}</b></div>
          <div><span>Sample Point</span><b>${escapeHtml(points)}</b></div>
        </div>
        <div class="mobile-event-actions">
          ${evCount?`<button class="evidence-btn" data-mobile-evidence="${escapeHtml(e.eventId)}">Lihat Bukti (${evCount})</button>`:`<button class="evidence-btn disabled">Tiada Lampiran</button>`}
          <button class="detail-btn" data-mobile-detail="${escapeHtml(e.eventId)}">Event Detail</button>
        </div>
      </article>`;
    }).join('');
    mobile.querySelectorAll('[data-mobile-evidence]').forEach(b=>b.onclick=()=>openEvidence(b.dataset.mobileEvidence));
    mobile.querySelectorAll('[data-mobile-detail]').forEach(b=>b.onclick=()=>openEvent(b.dataset.mobileDetail));
  }
}
function openEvidence(id){
  const e=APP.data.events.find(x=>x.eventId===id);if(!e)return;
  evidenceModalTitle.textContent='Bukti Makmal · '+e.labRef;
  evidenceModalMeta.textContent = `${e.date} · ${e.locationNormalised} · ${String(e.year) === PROVISIONAL_YEAR ? 'Provisional' : e.evidenceStatus}`;
  evidenceLinks.innerHTML=(e.evidence||[]).map(d=>`<a class="evidence-link" href="${escapeHtml(d.url)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(d.label)}</span><span>Buka ↗</span></a>`).join('')||'<p class="muted">Tiada lampiran evidence ditemui.</p>';
  evidenceModal.classList.add('open');
}
function openEvent(id){
  const e=APP.data.events.find(x=>x.eventId===id);if(!e)return;
  eventModalTitle.textContent=e.labRef+' · '+e.locationNormalised;
  eventModalMeta.innerHTML=[e.date,e.eventType,String(e.year) === PROVISIONAL_YEAR ? 'Provisional' : e.evidenceStatus,e.parentEventId?('Parent: '+e.parentEventId):''].filter(Boolean).map(x=>`<span class="meta-chip">${escapeHtml(String(x).replaceAll('_',' '))}</span>`).join('');
  eventModalBody.innerHTML=`<div class="detail-block"><h4>Finding</h4><p>${e.samples.map(s=>`${escapeHtml(s.samplePoint)} — ${escapeHtml(finding(s))}`).join('<br>')}</p></div><div class="detail-block"><h4>Audit Note</h4><p>${escapeHtml(e.auditNote||'Tiada audit note.')}</p></div><div class="detail-block"><h4>Source Rows</h4><p>${escapeHtml((e.sourceRows||[]).join(', '))}</p></div>`;
  eventModal.classList.add('open');
}
function closeEvent(){eventModal.classList.remove('open')}function closeEvidence(){evidenceModal.classList.remove('open')}
filterPathogen.onchange=e=>{APP.pathogen=e.target.value;renderAll()};
filterLocation.onchange=e=>{APP.location=e.target.value;renderAll()};
resetFilters.onclick = () => {
  APP.pathogen = APP.location = 'ALL';
  APP.selectedYears = new Set(AUDITED_YEARS);
  syncYearButtons();
  populateFilters();
  renderAll();
};
refreshData.onclick=()=>loadLive(true);
showAllEvents.onclick=()=>{APP.showAll=!APP.showAll;showAllEvents.textContent=APP.showAll?'Ringkaskan':'Lihat Semua';renderTable(filteredEvents())};
aiExecutiveSummary.onclick=()=>setAIResponse(buildExecutiveSummary());
aiExplainView.onclick=()=>setAIResponse(buildCurrentViewExplanation());
aiRiskSignals.onclick=()=>setAIResponse(buildRiskSignals());
aiQuestionForm.onsubmit=e=>{
  e.preventDefault();
  setAIResponse(answerDeterministicQuestion(aiQuestion.value));
};
document.querySelectorAll('[data-close-event]').forEach(x=>x.onclick=closeEvent);
document.querySelectorAll('[data-close-evidence]').forEach(x=>x.onclick=closeEvidence);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeEvent();closeEvidence()}});
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.warn))}
initYears();loadLive(false);

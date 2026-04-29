// Brand Gap Analyzer — Google Apps Script Backend
// 구글 시트를 데이터베이스로 활용하는 백엔드

const SHEET_ID = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
const SBIZ_KEY = PropertiesService.getScriptProperties().getProperty('SBIZ_KEY');
const MOIS_KEY = PropertiesService.getScriptProperties().getProperty('MOIS_KEY');
const MOJ_KEY = PropertiesService.getScriptProperties().getProperty('MOJ_KEY');
const CLAUDE_KEY = PropertiesService.getScriptProperties().getProperty('CLAUDE_KEY');

const TTL = { market: 7, population: 30, insight: 7 };

// ─── 라우터 ───────────────────────────────────────────────────────────────────

function doGet(e) {
  const params = e.parameter;
  const action = params.action;
  let result;

  try {
    if (action === 'getStoreList')       result = getStoreList();
    else if (action === 'getPopulation') result = getPopulation(params.storeId);
    else if (action === 'getMarketData') result = getMarketData(params.storeId, params.radius || '1km');
    else if (action === 'getGapScore')   result = getGapScore(params.storeId);
    else if (action === 'getInsight')    result = getInsight(params.storeId);
    else result = { error: 'Unknown action: ' + action };
  } catch (err) {
    result = { error: err.message };
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  let result;

  try {
    if (body.action === 'importBrands') result = importBrands(body.csvData);
    else result = { error: 'Unknown action' };
  } catch (err) {
    result = { error: err.message };
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ─── 지점 목록 ────────────────────────────────────────────────────────────────

function getStoreList() {
  const sheet = getSheet('stores');
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0];
  const stores = rows.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => obj[h] = row[i]);
    return obj;
  });
  return { stores };
}

// ─── 인구 분석 ────────────────────────────────────────────────────────────────

function getPopulation(storeId) {
  const cached = getCache(storeId, 'population');
  if (cached) return cached;

  const store = getStoreById(storeId);
  const dongCodes = store.dong_codes.split(',').map(c => c.trim());

  let totalPop = 0, male = 0, female = 0;
  const ageMap = { under10: 0, age20_30: 0, age40_50: 0, over60: 0 };

  dongCodes.forEach(code => {
    const url = `https://jumin.mois.go.kr/ageStatInfo.do?searchYearCd=2024&searchMonth=12&dongCode=${code}&apiKey=${MOIS_KEY}`;
    const res = UrlFetchApp.fetch(url);
    const data = JSON.parse(res.getContentText());
    if (data.result) {
      data.result.forEach(r => {
        totalPop += (parseInt(r.totCnt) || 0);
        male += (parseInt(r.manCnt) || 0);
        female += (parseInt(r.womanCnt) || 0);
        const age = parseInt(r.ageName);
        if (age < 10) ageMap.under10 += parseInt(r.totCnt) || 0;
        else if (age < 40) ageMap.age20_30 += parseInt(r.totCnt) || 0;
        else if (age < 60) ageMap.age40_50 += parseInt(r.totCnt) || 0;
        else ageMap.over60 += parseInt(r.totCnt) || 0;
      });
    }
  });

  const toPercent = (n) => totalPop > 0 ? Math.round(n / totalPop * 1000) / 10 : 0;

  const foreignerData = getForeignerData(store);
  const result = {
    store_id: storeId,
    total_population: totalPop,
    age_distribution: {
      under10: toPercent(ageMap.under10),
      age20_30: toPercent(ageMap.age20_30),
      age40_50: toPercent(ageMap.age40_50),
      over60: toPercent(ageMap.over60),
    },
    male_ratio: toPercent(male),
    female_ratio: toPercent(female),
    foreigner_ratio: foreignerData.ratio,
    foreigner_top5: foreignerData.top5,
  };

  setCache(storeId, 'population', result, TTL.population);
  return result;
}

function getForeignerData(store) {
  try {
    const url = `http://www.immigration.go.kr/openapi/statistics/...?serviceKey=${MOJ_KEY}`;
    const res = UrlFetchApp.fetch(url);
    const data = JSON.parse(res.getContentText());
    return { ratio: data.ratio || 0, top5: data.top5 || [] };
  } catch (e) {
    return { ratio: 0, top5: [] };
  }
}

// ─── 상권 분석 ────────────────────────────────────────────────────────────────

function getMarketData(storeId, radius) {
  const cached = getCache(storeId, 'market_' + radius);
  if (cached) return cached;

  const store = getStoreById(storeId);
  const radiusM = radius === '500m' ? 500 : 1000;

  const ep1 = callSbizEP1(store.lat, store.lng, radiusM);
  const ep2 = callSbizEP2(store.lat, store.lng, radiusM);

  const result = { store_id: storeId, radius, ep1, ep2 };
  setCache(storeId, 'market_' + radius, result, TTL.market);
  return result;
}

function callSbizEP1(lat, lng, radiusM) {
  const url = `https://sg.sbiz.or.kr/godo/openapi/trdarAnalsisCategory.json?serviceKey=${SBIZ_KEY}&lat=${lat}&lon=${lng}&radius=${radiusM}`;
  try {
    const res = UrlFetchApp.fetch(url);
    return JSON.parse(res.getContentText());
  } catch (e) { return null; }
}

function callSbizEP2(lat, lng, radiusM) {
  const url = `https://sg.sbiz.or.kr/godo/openapi/trdarAnalsisSelngTrend.json?serviceKey=${SBIZ_KEY}&lat=${lat}&lon=${lng}&radius=${radiusM}`;
  try {
    const res = UrlFetchApp.fetch(url);
    return JSON.parse(res.getContentText());
  } catch (e) { return null; }
}

// ─── Gap 스코어 ───────────────────────────────────────────────────────────────

function getGapScore(storeId) {
  const marketData = getMarketData(storeId, '1km');
  const brands = getStoreBrands(storeId);

  const categories = ['여성패션', '남성패션', '스포츠', '아동', '잡화', '뷰티', '리빙', '식음료', '기타'];
  const gap_scores = categories.map(cat => {
    const supply = brands.filter(b => b.category === cat).length;
    const supplyIdx = Math.min(supply * 10, 100);
    const demandIdx = 50; // EP1/EP2 데이터 기반 실제 계산 필요

    const gapScore = demandIdx * 0.7 - supplyIdx * 0.3;
    return {
      category: cat,
      demand_index: demandIdx,
      supply_index: supplyIdx,
      gap_score: Math.round(gapScore * 10) / 10,
      grade: gapScore >= 70 ? 'high' : gapScore >= 40 ? 'medium' : 'low',
    };
  });

  const result = { store_id: storeId, gap_scores: gap_scores.sort((a, b) => b.gap_score - a.gap_score) };
  saveGapAnalysis(storeId, gap_scores);
  return result;
}

// ─── Claude 인사이트 ──────────────────────────────────────────────────────────

function getInsight(storeId) {
  const cached = getCache(storeId, 'insight');
  if (cached) return cached;

  const population = getPopulation(storeId);
  const { gap_scores } = getGapScore(storeId);
  const brands = getStoreBrands(storeId).map(b => b.brand_name);
  const store = getStoreById(storeId);

  const payload = JSON.stringify({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: '당신은 이랜드리테일 MD 전문가입니다. 지점 상권 데이터를 분석하여 입점 전략 인사이트를 JSON으로만 제공합니다.',
    messages: [{
      role: 'user',
      content: `지점: ${store.name}\n인구: ${JSON.stringify(population)}\nGap: ${JSON.stringify(gap_scores)}\n브랜드: ${brands.join(', ')}\n\nJSON으로만 응답: {"insight": "...", "top3": [...], "caution": [...]}`,
    }],
  });

  const res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post',
    headers: { 'x-api-key': CLAUDE_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    payload,
  });

  const data = JSON.parse(res.getContentText());
  const text = data.content[0].text;
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  const insight = jsonMatch ? JSON.parse(jsonMatch[0]) : { insight: text, top3: [], caution: [] };

  const result = { store_id: storeId, analyzed_at: new Date().toISOString().slice(0, 10), ...insight, version: 1 };
  setCache(storeId, 'insight', result, TTL.insight);
  return result;
}

// ─── CSV Import ───────────────────────────────────────────────────────────────

function importBrands(csvData) {
  const lines = csvData.split('\n').filter(l => l.trim());
  const headers = lines[0].split(',').map(h => h.trim());
  const brands = lines.slice(1).map(line => {
    const cols = line.split(',').map(c => c.trim().replace(/"/g, ''));
    const obj = {};
    headers.forEach((h, i) => obj[h] = cols[i]);
    return { store_id: obj['지점명'] || obj['store_id'], floor: obj['층'] || obj['floor'], brand_name: obj['브랜드명'] || obj['brand_name'] };
  }).filter(b => b.brand_name);

  const BATCH = 30;
  let added = 0, updated = 0, errors = 0;

  for (let i = 0; i < brands.length; i += BATCH) {
    const batch = brands.slice(i, i + BATCH);
    const names = batch.map(b => b.brand_name);

    let classifications = [];
    try {
      classifications = classifyBrandsWithClaude(names);
    } catch (e) {
      classifications = names.map(() => ({ category: '기타', confidence: 'low', reason: 'API 오류' }));
      errors += batch.length;
    }

    batch.forEach((brand, idx) => {
      const cls = classifications[idx] || { category: '기타', confidence: 'low', reason: '' };
      const result = upsertStoreBrand({ ...brand, ...cls, imported_at: new Date().toISOString() });
      if (result === 'added') added++;
      else updated++;
    });
  }

  return { success: true, added, updated, errors };
}

function classifyBrandsWithClaude(names) {
  const payload = JSON.stringify({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    messages: [{
      role: 'user',
      content: `브랜드를 카테고리로 분류하세요(여성패션/남성패션/스포츠/아동/잡화/뷰티/리빙/식음료/기타).\n${names.map((n, i) => `${i+1}. ${n}`).join('\n')}\nJSON 배열만: [{"index":1,"category":"...","confidence":"high|medium|low","reason":"..."}]`,
    }],
  });

  const res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post',
    headers: { 'x-api-key': CLAUDE_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    payload,
  });

  const data = JSON.parse(res.getContentText());
  const text = data.content[0].text;
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
}

// ─── 헬퍼 함수 ───────────────────────────────────────────────────────────────

function getSheet(name) {
  return SpreadsheetApp.openById(SHEET_ID).getSheetByName(name);
}

function getStoreById(storeId) {
  const { stores } = getStoreList();
  const store = stores.find(s => s.store_id === storeId);
  if (!store) throw new Error('지점을 찾을 수 없습니다: ' + storeId);
  return store;
}

function getStoreBrands(storeId) {
  const sheet = getSheet('store_brands');
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0];
  return rows.slice(1)
    .map(row => { const obj = {}; headers.forEach((h, i) => obj[h] = row[i]); return obj; })
    .filter(b => b.store_id === storeId);
}

function upsertStoreBrand(brand) {
  const sheet = getSheet('store_brands');
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0];
  const idx = rows.findIndex((r, i) => i > 0 && r[headers.indexOf('store_id')] === brand.store_id && r[headers.indexOf('brand_name')] === brand.brand_name);

  const newRow = headers.map(h => brand[h] ?? '');
  if (idx >= 0) {
    sheet.getRange(idx + 1, 1, 1, newRow.length).setValues([newRow]);
    return 'updated';
  } else {
    sheet.appendRow(newRow);
    return 'added';
  }
}

function getCache(storeId, dataType) {
  const lock = LockService.getScriptLock();
  lock.tryLock(5000);
  try {
    const sheet = getSheet('cache');
    const rows = sheet.getDataRange().getValues();
    const headers = rows[0];
    const keyIdx = headers.indexOf('cache_key');
    const expiresIdx = headers.indexOf('expires_at');
    const dataIdx = headers.indexOf('json_data');
    const cacheKey = storeId + '_' + dataType;

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][keyIdx] === cacheKey) {
        const expires = new Date(rows[i][expiresIdx]);
        if (expires > new Date()) return JSON.parse(rows[i][dataIdx]);
        break;
      }
    }
    return null;
  } finally { lock.releaseLock(); }
}

function setCache(storeId, dataType, data, ttlDays) {
  const lock = LockService.getScriptLock();
  lock.tryLock(5000);
  try {
    const sheet = getSheet('cache');
    const rows = sheet.getDataRange().getValues();
    const headers = rows[0];
    const keyIdx = headers.indexOf('cache_key');
    const cacheKey = storeId + '_' + dataType;
    const now = new Date();
    const expires = new Date(now.getTime() + ttlDays * 24 * 3600 * 1000);
    const newRow = [cacheKey, dataType, now.toISOString(), expires.toISOString(), JSON.stringify(data)];

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][keyIdx] === cacheKey) {
        sheet.getRange(i + 1, 1, 1, newRow.length).setValues([newRow]);
        return;
      }
    }
    sheet.appendRow(newRow);
  } finally { lock.releaseLock(); }
}

function saveGapAnalysis(storeId, gapScores) {
  const sheet = getSheet('gap_analyses');
  const now = new Date().toISOString().slice(0, 10);

  const rows = sheet.getDataRange().getValues();
  rows.slice(1).forEach((row, i) => {
    if (row[0] === storeId) sheet.getRange(i + 2, 8).setValue(false);
  });

  sheet.appendRow([storeId, now, JSON.stringify(gapScores), '', '', '', rows.length, true]);
}

// ─── 주간 자동 재분석 (Vercel Cron 트리거) ───────────────────────────────────

function weeklyUpdate() {
  const { stores } = getStoreList();
  stores.forEach(store => {
    try {
      getGapScore(store.store_id);
      Utilities.sleep(500);
    } catch (e) {
      Logger.log('Error updating ' + store.store_id + ': ' + e.message);
    }
  });
}

import { INDUSTRIES } from '../data/industryData';

export async function analyzeWithAI({ apiKey, meta, manualData }) {
  const { industry, biztype, period, name, bizname, bizno } = meta;
  const { totalSales, totalCost, rent, cardRatio } = manualData;
  const vatRate = biztype === '일반과세자' ? 0.1 : biztype === '간이과세자' ? 0.04 : 0;
  const info = INDUSTRIES[industry] || INDUSTRIES['기타(직접입력)'];
  const itemsStr = info.items.join(', ');

  const prompt = `당신은 개인회생 사건 전문 세무사입니다. 아래 정보를 바탕으로 12개월(${period}) 월별 매입매출장 데이터를 JSON 형식으로 생성해주세요.

[기본정보]
- 채무자: ${name || '미입력'}, 업종: ${industry} (${biztype}), 산출기간: ${period}
- 상호: ${bizname || '미입력'}, 사업자번호: ${bizno || '미입력'}
${totalSales ? `- 연간 총 매출(부가세포함): ${parseInt(totalSales).toLocaleString()}원` : ''}
${totalCost ? `- 연간 총 매입/경비: ${parseInt(totalCost).toLocaleString()}원` : ''}
${rent ? `- 월 임대료: ${parseInt(rent).toLocaleString()}원` : ''}
- 카드매출 비중: ${cardRatio || 70}%, 부가세율: ${vatRate * 100}%

[매입/경비 항목] ${itemsStr}

[요청] 업종 특성·계절성·표준경비율(${info.rate * 100}%)을 반영한 현실적 12개월 데이터.
아래 JSON만 출력 (다른 텍스트 없이):
{
  "sales": { "card": [숫자×12], "cashReceipt": [숫자×12], "taxInvoice": [숫자×12], "other": [숫자×12] },
  "costs": { "항목명": [숫자×12], ... },
  "vatRate": ${vatRate},
  "cardFeeRate": 0.022,
  "summary": "분석 요약 한 줄(한국어)"
}
모든 금액은 원(부가세 포함) 단위 정수.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1800,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API 오류 (${response.status})`);
  }

  const data = await response.json();
  const raw = data.content.map(c => c.text || '').join('');
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('JSON 파싱 실패');
  return JSON.parse(raw.slice(start, end + 1));
}

export function buildFallback({ meta, manualData }) {
  const { industry, biztype } = meta;
  const { totalSales, totalCost, rent, cardRatio } = manualData;
  const vatRate = biztype === '일반과세자' ? 0.1 : biztype === '간이과세자' ? 0.04 : 0;
  const info = INDUSTRIES[industry] || INDUSTRIES['기타(직접입력)'];
  const annual = parseInt(totalSales) || 60_000_000;
  const annualCost = parseInt(totalCost) || Math.round(annual * info.rate);
  const base = Math.round(annual / 12);
  const baseCost = Math.round(annualCost / 12);
  const cr = (parseInt(cardRatio) || 70) / 100;
  const s = info.seasonality;
  const card = s.map(x => Math.round(base * x * cr));
  const cashReceipt = s.map(x => Math.round(base * x * 0.15));
  const taxInvoice = s.map(x => Math.round(base * x * Math.max(0, 1 - cr - 0.15)));
  const other = Array(12).fill(0);
  const costs = {};
  const rentVal = parseInt(rent) || Math.round(baseCost * 0.15);
  info.items.forEach((item, idx) => {
    if (item.includes('임대료')) {
      costs[item] = Array(12).fill(rentVal);
    } else {
      const shares = [0.20,0.15,0.08,0.07,0.06,0.05,0.05,0.04,0.03,0.03,0.02,0.02,0.02,0.02,0.02,0.02];
      const share = shares[idx] || 0.02;
      costs[item] = s.map(x => Math.round(baseCost * share * x));
    }
  });
  return { sales: { card, cashReceipt, taxInvoice, other }, costs, vatRate, cardFeeRate: 0.022, summary: '수동 입력 기반 추정 데이터' };
}

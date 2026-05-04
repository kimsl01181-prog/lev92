import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { MONTHS } from '../data/industryData';
import { calcNetSales, calcNetCosts, buildSummary } from './calculations';

export function exportToExcel(result) {
  const { sales, costs, vatRate, cardFeeRate, meta } = result;
  const netSales = calcNetSales(sales, vatRate, cardFeeRate);
  const netCosts = calcNetCosts(costs, vatRate);
  const { netIncome, totalSales, totalCosts, totalIncome, avgMonthly } = buildSummary(netSales, netCosts);
  const costNames = Object.keys(costs);
  const wb = XLSX.utils.book_new();

  // ── Sheet 1: 월별 매입매출장 ──────────────────────────────────────
  const ledgerRows = [];
  const header = ['구분', '항목', ...MONTHS, '연합계', '월평균'];
  ledgerRows.push(header);
  ledgerRows.push(['매출', '신용카드/체크카드', ...sales.card, sales.card.reduce((a,b)=>a+b,0), Math.round(sales.card.reduce((a,b)=>a+b,0)/12)]);
  ledgerRows.push(['', '현금영수증', ...sales.cashReceipt, sales.cashReceipt.reduce((a,b)=>a+b,0), Math.round(sales.cashReceipt.reduce((a,b)=>a+b,0)/12)]);
  ledgerRows.push(['', '세금계산서', ...sales.taxInvoice, sales.taxInvoice.reduce((a,b)=>a+b,0), Math.round(sales.taxInvoice.reduce((a,b)=>a+b,0)/12)]);
  ledgerRows.push(['', '기타매출', ...sales.other, sales.other.reduce((a,b)=>a+b,0), Math.round(sales.other.reduce((a,b)=>a+b,0)/12)]);
  ledgerRows.push(['◆ 순매출', '(공급가액)', ...netSales, totalSales, Math.round(totalSales/12)]);
  ledgerRows.push([]);
  costNames.forEach(k => {
    const arr = costs[k];
    const sum = arr.reduce((a,b)=>a+b,0);
    ledgerRows.push(['경비', k, ...arr, sum, Math.round(sum/12)]);
  });
  ledgerRows.push(['◆ 순매입/경비', '합계', ...netCosts, totalCosts, Math.round(totalCosts/12)]);
  ledgerRows.push([]);
  ledgerRows.push(['★ 월 순소득', '', ...netIncome, totalIncome, avgMonthly]);

  const ws1 = XLSX.utils.aoa_to_sheet(ledgerRows);
  ws1['!cols'] = [{ wch: 14 }, { wch: 22 }, ...Array(14).fill({ wch: 11 })];
  XLSX.utils.book_append_sheet(wb, ws1, '월별매입매출장');

  // ── Sheet 2: 소득산출서 ──────────────────────────────────────────
  const incomeRows = [
    ['소 득 산 출 서'],
    ['(개인사업자 월평균 순소득)'],
    [],
    ['채무자', meta.name || '', '', '주민번호', meta.ssn || ''],
    ['상호', meta.bizname || '', '', '사업자번호', meta.bizno || ''],
    ['업종', meta.industry || '', '', '산출기간', meta.period || ''],
    [],
    ['No', '월', '매출(공급가액)', '매입/경비', '월 순소득', '비고'],
    ...MONTHS.map((m, i) => [i+1, m, netSales[i], netCosts[i], netIncome[i], '']),
    ['연 합 계', '', totalSales, totalCosts, totalIncome, ''],
    ['★ 월 평 균', '', Math.round(totalSales/12), Math.round(totalCosts/12), avgMonthly, '법원 제출 기준'],
    [],
    [`위와 같이 채무자의 월평균 순소득은 ${avgMonthly.toLocaleString()}원임을 산출함.`],
    [],
    ['작성일 : 20   .   .   .'],
    ['작성자 :                (인)'],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(incomeRows);
  ws2['!cols'] = [{ wch: 10 }, { wch: 8 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, ws2, '소득산출서');

  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), `매입매출장_${meta.name || '채무자'}_${meta.period || ''}.xlsx`);
}

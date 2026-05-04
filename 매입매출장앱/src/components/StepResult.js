import React, { useMemo, useState } from 'react';
import s from './Step.module.css';
import { MONTHS } from '../data/industryData';
import { calcNetSales, calcNetCosts, buildSummary, fmt } from '../utils/calculations';
import { exportToExcel } from '../utils/excelExport';

export default function StepResult({ result, meta, onBack, onReset }) {
  const [activeTab, setActiveTab] = useState('ledger');
  const { sales, costs, vatRate, cardFeeRate } = result;
  const netSales = useMemo(() => calcNetSales(sales, vatRate, cardFeeRate), [sales, vatRate, cardFeeRate]);
  const netCosts = useMemo(() => calcNetCosts(costs, vatRate), [costs, vatRate]);
  const { netIncome, totalSales, totalCosts, totalIncome, avgMonthly } = useMemo(() => buildSummary(netSales, netCosts), [netSales, netCosts]);
  const costNames = Object.keys(costs);

  function handleExport() {
    exportToExcel({ sales, costs, vatRate, cardFeeRate, meta });
  }

  return (
    <div className={s.step}>
      <div className={s.stepHeader}>
        <h2 className={s.stepTitle}>결과 확인 — {meta.industry || '전체 업종'}</h2>
        <p className={s.stepDesc}>{meta.name || '채무자'} | {meta.period}</p>
      </div>

      {/* Summary cards */}
      <div className={s.metricsRow}>
        <MetricCard label="월평균 순매출" value={`${fmt(Math.round(totalSales/12))}원`} />
        <MetricCard label="월평균 매입/경비" value={`${fmt(Math.round(totalCosts/12))}원`} color="amber" />
        <MetricCard label="★ 월평균 순소득 (법원 제출 기준)" value={`${fmt(avgMonthly)}원`} color={avgMonthly >= 0 ? 'green' : 'red'} highlight />
      </div>

      {/* Tabs */}
      <div className={s.tabRow}>
        {[['ledger','월별 매입매출장'],['monthly','월별 순소득'],['income','소득산출서']].map(([id,label]) => (
          <button key={id} className={`${s.tab} ${activeTab === id ? s.tabActive : ''}`} onClick={() => setActiveTab(id)}>{label}</button>
        ))}
      </div>

      {activeTab === 'ledger' && (
        <div className={s.card} style={{ padding: 0 }}>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th className={s.thFixed}>구분</th>
                  <th className={s.thFixed2}>항목</th>
                  {MONTHS.map(m => <th key={m}>{m}</th>)}
                  <th>연합계</th>
                  <th>월평균</th>
                </tr>
              </thead>
              <tbody>
                <SectionHeader span={16} label="【 매출 】" />
                <DataRow label="매출" item="신용카드/체크카드" arr={sales.card} />
                <DataRow label="" item="현금영수증" arr={sales.cashReceipt} />
                <DataRow label="" item="세금계산서" arr={sales.taxInvoice} />
                <DataRow label="" item="기타매출" arr={sales.other} />
                <TotalRow label="◆ 순매출(공급가액)" arr={netSales} color="blue" />
                <SectionHeader span={16} label="【 매입/경비 】" />
                {costNames.map(k => <DataRow key={k} label="경비" item={k} arr={costs[k]} />)}
                <TotalRow label="◆ 순매입/경비 합계" arr={netCosts} color="amber" />
                <SectionHeader span={16} label="【 월 순소득 】" color="green" />
                <tr className={s.trGrand}>
                  <td className={s.tdFixed}>★ 월 순소득</td>
                  <td className={s.tdFixed2}></td>
                  {netIncome.map((v, i) => <td key={i} className={v >= 0 ? s.pos : s.neg}>{fmt(v)}</td>)}
                  <td className={netIncome.reduce((a,b)=>a+b,0) >= 0 ? s.pos : s.neg}>{fmt(totalIncome)}</td>
                  <td className={`${avgMonthly >= 0 ? s.pos : s.neg} ${s.avgBig}`}>{fmt(avgMonthly)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'monthly' && (
        <div className={s.monthGrid}>
          {MONTHS.map((m, i) => (
            <div key={m} className={s.monthCard}>
              <div className={s.monthLabel}>{m}</div>
              <div className={s.monthSales}>{fmt(netSales[i])}</div>
              <div className={s.monthCost} style={{ fontSize: 11, color: 'var(--text3)' }}>경비 {fmt(netCosts[i])}</div>
              <div className={`${s.monthNet} ${netIncome[i] >= 0 ? s.pos : s.neg}`}>
                {netIncome[i] >= 0 ? '+' : ''}{fmt(netIncome[i])}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'income' && (
        <div className={s.card}>
          <div className={s.incomeDoc}>
            <h3 className={s.incomeTitle}>소 득 산 출 서</h3>
            <p className={s.incomeSub}>(개인사업자 월평균 순소득)</p>
            <div className={s.incomeMeta}>
              <div><span>채무자</span><strong>{meta.name || '—'}</strong></div>
              <div><span>주민번호</span><strong>{meta.ssn || '—'}</strong></div>
              <div><span>상호</span><strong>{meta.bizname || '—'}</strong></div>
              <div><span>사업자번호</span><strong>{meta.bizno || '—'}</strong></div>
              <div><span>업종</span><strong>{meta.industry || '—'}</strong></div>
              <div><span>산출기간</span><strong>{meta.period || '—'}</strong></div>
            </div>
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr><th>No</th><th>월</th><th>매출(공급가액)</th><th>매입/경비</th><th>월 순소득</th></tr>
                </thead>
                <tbody>
                  {MONTHS.map((m, i) => (
                    <tr key={m}>
                      <td style={{ textAlign: 'center' }}>{i + 1}</td>
                      <td>{m}</td>
                      <td>{fmt(netSales[i])}</td>
                      <td>{fmt(netCosts[i])}</td>
                      <td className={netIncome[i] >= 0 ? s.pos : s.neg}>{fmt(netIncome[i])}</td>
                    </tr>
                  ))}
                  <tr className={s.trTotal}>
                    <td colSpan={2} style={{ textAlign: 'center' }}>연 합 계</td>
                    <td>{fmt(totalSales)}</td>
                    <td>{fmt(totalCosts)}</td>
                    <td>{fmt(totalIncome)}</td>
                  </tr>
                  <tr className={s.trGrand}>
                    <td colSpan={2} style={{ textAlign: 'center' }}>★ 월 평 균</td>
                    <td>{fmt(Math.round(totalSales / 12))}</td>
                    <td>{fmt(Math.round(totalCosts / 12))}</td>
                    <td className={s.avgBig}>{fmt(avgMonthly)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className={s.incomeConclusion}>
              위와 같이 채무자의 월평균 순소득은 <strong>{fmt(avgMonthly)}원</strong>임을 산출함.
            </p>
            <div className={s.incomeSig}>
              <div>작 성 일 : 20&nbsp;&nbsp;&nbsp;.&nbsp;&nbsp;&nbsp;.&nbsp;&nbsp;&nbsp;.</div>
              <div>작 성 자 :&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;(인)</div>
            </div>
          </div>
        </div>
      )}

      <div className={s.btnRow}>
        <button className={s.btnSecondary} onClick={onBack}>← 이전</button>
        <button className={s.btnSecondary} onClick={onReset}>처음부터</button>
        <button className={s.btnSuccess} onClick={handleExport}>📥 엑셀 다운로드</button>
      </div>
    </div>
  );
}

function MetricCard({ label, value, color, highlight }) {
  const colorMap = { green: 'var(--green)', red: 'var(--red)', amber: 'var(--amber)', blue: 'var(--accent)' };
  return (
    <div className={`${s.metric} ${highlight ? s.metricHighlight : ''}`}>
      <div className={s.metricLabel}>{label}</div>
      <div className={s.metricValue} style={{ color: colorMap[color] || 'var(--text)' }}>{value}</div>
    </div>
  );
}

function SectionHeader({ span, label, color }) {
  const bg = color === 'green' ? 'var(--green-bg)' : 'var(--bg3)';
  const col = color === 'green' ? 'var(--green)' : 'var(--text2)';
  return (
    <tr><td colSpan={span} style={{ padding: '6px 10px', fontSize: 11, fontWeight: 600, background: bg, color: col }}>{label}</td></tr>
  );
}

function DataRow({ label, item, arr }) {
  const sum = arr.reduce((a, b) => a + b, 0);
  return (
    <tr className={s.trSub}>
      <td className={s.tdFixed}>{label}</td>
      <td className={s.tdFixed2}>{item}</td>
      {arr.map((v, i) => <td key={i}>{fmt(v)}</td>)}
      <td>{fmt(sum)}</td>
      <td>{fmt(Math.round(sum / 12))}</td>
    </tr>
  );
}

function TotalRow({ label, arr, color }) {
  const sum = arr.reduce((a, b) => a + b, 0);
  const colorMap = { blue: 'var(--accent)', amber: 'var(--amber)', green: 'var(--green)' };
  const c = colorMap[color] || 'var(--text)';
  return (
    <tr className={s.trTotal}>
      <td colSpan={2} style={{ color: c }}>{label}</td>
      {arr.map((v, i) => <td key={i} style={{ color: c }}>{fmt(v)}</td>)}
      <td style={{ color: c }}>{fmt(sum)}</td>
      <td style={{ color: c }}>{fmt(Math.round(sum / 12))}</td>
    </tr>
  );
}

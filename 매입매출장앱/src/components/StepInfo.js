import React from 'react';
import s from './Step.module.css';
import { INDUSTRIES } from '../data/industryData';

export default function StepInfo({ meta, setMeta, onNext }) {
  const up = (k, v) => setMeta(p => ({ ...p, [k]: v }));

  return (
    <div className={s.step}>
      <div className={s.stepHeader}>
        <h2 className={s.stepTitle}>채무자(사업자) 기본정보</h2>
        <p className={s.stepDesc}>개인회생 신청인의 사업자 정보를 입력하세요.</p>
      </div>

      <div className={s.card}>
        <div className={s.cardTitle}>인적사항</div>
        <div className={s.grid2}>
          <Field label="채무자 성명" value={meta.name} onChange={v => up('name', v)} placeholder="예: 홍길동" />
          <Field label="주민등록번호" value={meta.ssn} onChange={v => up('ssn', v)} placeholder="000000-0000000" />
          <Field label="사업자등록번호" value={meta.bizno} onChange={v => up('bizno', v)} placeholder="000-00-00000" />
          <Field label="상호" value={meta.bizname} onChange={v => up('bizname', v)} placeholder="상호명" />
        </div>
        <div className={s.grid1}>
          <Field label="사업장 주소" value={meta.address} onChange={v => up('address', v)} placeholder="사업장 주소" />
        </div>
      </div>

      <div className={s.card}>
        <div className={s.cardTitle}>산출 기준</div>
        <div className={s.grid3}>
          <div className={s.formGroup}>
            <label className={s.label}>업종 선택 ★</label>
            <select className={s.select} value={meta.industry} onChange={e => up('industry', e.target.value)}>
              <option value="">-- 선택 --</option>
              {Object.keys(INDUSTRIES).map(k => <option key={k}>{k}</option>)}
            </select>
          </div>
          <div className={s.formGroup}>
            <label className={s.label}>사업자 유형</label>
            <select className={s.select} value={meta.biztype} onChange={e => up('biztype', e.target.value)}>
              <option>일반과세자</option>
              <option>간이과세자</option>
              <option>면세사업자</option>
            </select>
          </div>
          <Field label="산출기간" value={meta.period} onChange={v => up('period', v)} placeholder="2024-01 ~ 2024-12" />
        </div>
        {meta.industry && (
          <div className={s.infoBox}>
            <span className={s.infoTag}>표준경비율</span>
            {(INDUSTRIES[meta.industry].rate * 100).toFixed(0)}% &nbsp;|&nbsp;
            <span className={s.infoTag}>적용 경비항목 {INDUSTRIES[meta.industry].items.length}개</span>
            {INDUSTRIES[meta.industry].items.slice(0, 5).join(' · ')} 외
          </div>
        )}
      </div>

      <div className={s.btnRow}>
        <button className={s.btnPrimary} onClick={onNext}>
          다음: 자료 첨부 →
        </button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 12px', fontSize: 13, color: 'var(--text)', outline: 'none', fontFamily: 'inherit' }}
        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
        onBlur={e => e.target.style.borderColor = 'var(--border)'}
      />
    </div>
  );
}

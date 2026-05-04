import React, { useRef } from 'react';
import s from './Step.module.css';

export default function StepUpload({ files, setFiles, manualData, setManualData, onBack, onNext }) {
  const inputRef = useRef(null);
  const upM = (k, v) => setManualData(p => ({ ...p, [k]: v }));

  const handleFiles = fs => {
    const arr = Array.from(fs);
    setFiles(prev => {
      const names = new Set(prev.map(f => f.name));
      return [...prev, ...arr.filter(f => !names.has(f.name))];
    });
  };

  return (
    <div className={s.step}>
      <div className={s.stepHeader}>
        <h2 className={s.stepTitle}>국세청 신고자료 업로드</h2>
        <p className={s.stepDesc}>홈택스에서 내려받은 엑셀/PDF 파일을 첨부하거나 주요 수치를 직접 입력하세요.</p>
      </div>

      <div className={s.card}>
        <div className={s.cardTitle}>파일 업로드 <span className={s.badge}>선택사항</span></div>
        <div
          className={s.dropzone}
          onClick={() => inputRef.current.click()}
          onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add(s.dropzoneOver); }}
          onDragLeave={e => e.currentTarget.classList.remove(s.dropzoneOver)}
          onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove(s.dropzoneOver); handleFiles(e.dataTransfer.files); }}
        >
          <div className={s.dropIcon}>📂</div>
          <div className={s.dropText}><strong>클릭하거나 드래그하여 업로드</strong></div>
          <div className={s.dropHint}>지원 형식: .xlsx · .xls · .csv · .pdf</div>
        </div>
        <input ref={inputRef} type="file" multiple accept=".xlsx,.xls,.csv,.pdf" style={{ display: 'none' }} onChange={e => handleFiles(e.target.files)} />
        {files.length > 0 && (
          <div className={s.fileList}>
            {files.map((f, i) => {
              const ext = f.name.split('.').pop().toLowerCase();
              return (
                <div key={i} className={s.fileItem}>
                  <span className={s.fileExt}>{ext.toUpperCase()}</span>
                  <div className={s.fileName}>{f.name}</div>
                  <div className={s.fileSize}>{(f.size / 1024).toFixed(0)} KB</div>
                  <button className={s.fileRemove} onClick={() => setFiles(p => p.filter((_, j) => j !== i))}>✕</button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className={s.card}>
        <div className={s.cardTitle}>주요 수치 수동 입력</div>
        <div className={s.notice}>파일 없이 아래 수치만 입력해도 AI가 업종별 데이터를 추정 생성합니다.</div>
        <div className={s.grid2}>
          <NumField label="연간 총 매출(부가세 포함, 원)" value={manualData.totalSales} onChange={v => upM('totalSales', v)} placeholder="예: 120000000" />
          <NumField label="카드매출 비중 (%)" value={manualData.cardRatio} onChange={v => upM('cardRatio', v)} placeholder="70" />
          <NumField label="연간 총 매입/경비(원)" value={manualData.totalCost} onChange={v => upM('totalCost', v)} placeholder="예: 90000000" />
          <NumField label="월 임대료(원)" value={manualData.rent} onChange={v => upM('rent', v)} placeholder="예: 1500000" />
        </div>
      </div>

      <div className={s.btnRow}>
        <button className={s.btnSecondary} onClick={onBack}>← 이전</button>
        <button className={s.btnPrimary} onClick={onNext}>AI 분석 시작 →</button>
      </div>
    </div>
  );
}

function NumField({ label, value, onChange, placeholder }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</label>
      <input
        type="number"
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

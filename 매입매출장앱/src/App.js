import React, { useState, useCallback } from 'react';
import styles from './App.module.css';
import StepInfo from './components/StepInfo';
import StepUpload from './components/StepUpload';
import StepAnalysis from './components/StepAnalysis';
import StepResult from './components/StepResult';

const STEPS = ['기본정보','자료 첨부','AI 분석','결과 확인'];

export default function App() {
  const [step, setStep] = useState(0);
  const [meta, setMeta] = useState({ name:'', ssn:'', bizno:'', bizname:'', address:'', industry:'', biztype:'일반과세자', period:'2024-01 ~ 2024-12' });
  const [manualData, setManualData] = useState({ totalSales:'', totalCost:'', rent:'', cardRatio:'70' });
  const [files, setFiles] = useState([]);
  const [apiKey, setApiKey] = useState('');
  const [result, setResult] = useState(null);

  const goTo = useCallback((s) => setStep(s), []);

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>⚖</span>
            <div>
              <div className={styles.logoTitle}>개인회생 매입매출장 자동생성기</div>
              <div className={styles.logoSub}>국세청 신고자료 기반 · AI 분석 · 법원 제출용</div>
            </div>
          </div>
          <div className={styles.apiKeyWrap}>
            <label className={styles.apiLabel}>Anthropic API Key</label>
            <input
              type="password"
              className={styles.apiInput}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="sk-ant-..."
              autoComplete="off"
            />
          </div>
        </div>
      </header>

      <div className={styles.stepper}>
        {STEPS.map((s, i) => (
          <button
            key={s}
            className={`${styles.stepBtn} ${i === step ? styles.stepActive : ''} ${i < step ? styles.stepDone : ''}`}
            onClick={() => i < step && goTo(i)}
            disabled={i > step}
          >
            <span className={styles.stepNum}>{i < step ? '✓' : i + 1}</span>
            <span className={styles.stepLabel}>{s}</span>
          </button>
        ))}
      </div>

      <main className={styles.main}>
        {step === 0 && <StepInfo meta={meta} setMeta={setMeta} onNext={() => goTo(1)} />}
        {step === 1 && <StepUpload files={files} setFiles={setFiles} manualData={manualData} setManualData={setManualData} onBack={() => goTo(0)} onNext={() => goTo(2)} />}
        {step === 2 && <StepAnalysis meta={meta} manualData={manualData} apiKey={apiKey} onBack={() => goTo(1)} onDone={r => { setResult(r); goTo(3); }} />}
        {step === 3 && result && <StepResult result={result} meta={meta} onBack={() => goTo(2)} onReset={() => { setResult(null); setStep(0); }} />}
      </main>

      <footer className={styles.footer}>
        <p>본 도구는 실무 보조용이며, 최종 소득산출은 담당 사무장/변호사가 검토 후 확정해야 합니다.</p>
      </footer>
    </div>
  );
}

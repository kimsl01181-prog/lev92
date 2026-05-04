import React, { useState, useEffect, useRef } from 'react';
import s from './Step.module.css';
import { analyzeWithAI, buildFallback } from '../utils/aiAnalysis';

const LOGS = [
  '업종 특성 분석 중...',
  '계절성 패턴 적용 중...',
  '표준경비율 계산 중...',
  '월별 매출 데이터 생성 중...',
  '매입/경비 항목 배분 중...',
  '부가세 및 수수료 차감 처리...',
  '순소득 산출 완료.',
];

export default function StepAnalysis({ meta, manualData, apiKey, onBack, onDone }) {
  const [status, setStatus] = useState('idle'); // idle | running | done | error
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    run();
  });

  async function run() {
    setStatus('running');
    setLogs([]);
    // stream fake logs
    for (let i = 0; i < LOGS.length - 1; i++) {
      await delay(400 + Math.random() * 300);
      setLogs(p => [...p, LOGS[i]]);
    }
    try {
      let result;
      if (apiKey.trim()) {
        result = await analyzeWithAI({ apiKey: apiKey.trim(), meta, manualData });
      } else {
        await delay(600);
        result = buildFallback({ meta, manualData });
        result.summary = (result.summary || '') + ' (API Key 미입력 — 추정 데이터)';
      }
      setLogs(p => [...p, LOGS[LOGS.length - 1]]);
      setSummary(result.summary || '분석 완료');
      setStatus('done');
      setTimeout(() => onDone({ ...result, meta }), 800);
    } catch (e) {
      setErrMsg(e.message);
      setStatus('error');
      // fallback
      const fb = buildFallback({ meta, manualData });
      fb.summary = '추정 데이터 (API 오류)';
      setLogs(p => [...p, '⚠ API 오류 — 추정 데이터로 대체합니다.']);
      setSummary(fb.summary);
      setTimeout(() => onDone({ ...fb, meta }), 1500);
    }
  }

  return (
    <div className={s.step}>
      <div className={s.stepHeader}>
        <h2 className={s.stepTitle}>AI 분석</h2>
        <p className={s.stepDesc}>업종별 특성과 계절성을 반영하여 12개월 매입매출 데이터를 생성합니다.</p>
      </div>

      <div className={s.card}>
        <div className={s.cardTitle}>분석 진행 상황</div>
        <div className={s.logBox}>
          {logs.map((l, i) => (
            <div key={i} className={s.logLine}>
              <span className={s.logDot} />
              {l}
            </div>
          ))}
          {status === 'running' && (
            <div className={s.logLine}>
              <span className={s.spinner} />
              <span className={s.logLoading}>처리 중...</span>
            </div>
          )}
        </div>
        {status === 'done' && (
          <div className={s.successBox}>
            <span>✓</span> {summary}
          </div>
        )}
        {status === 'error' && (
          <div className={s.warnBox}>
            <span>⚠</span> {errMsg} — 추정 데이터로 진행합니다.
          </div>
        )}
      </div>

      <div className={s.btnRow}>
        <button className={s.btnSecondary} onClick={onBack}>← 이전</button>
      </div>
    </div>
  );
}

const delay = ms => new Promise(r => setTimeout(r, ms));

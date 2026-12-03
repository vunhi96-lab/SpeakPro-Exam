import React, { useEffect, useRef, useState } from 'react';
import { CandidateInfo, drawRandomTopic, pickRandomExamTopic } from '../utils/examRules';
import { ExamTopic } from '../data/examTopics';
import { Dices, Play, Clock, FileText } from 'lucide-react';

interface LotteryStageProps {
  candidate: CandidateInfo;
  topics: ExamTopic[];
  selectedTopic: ExamTopic | null;
  onTopicSelected: (topicId: number) => void;
  onEnterExam: () => void;
  maxTopics?: number;
}

export const LotteryStage: React.FC<LotteryStageProps> = ({
  candidate,
  topics,
  selectedTopic,
  onTopicSelected,
  onEnterExam,
  maxTopics = 10,
}) => {
  const [topicNumber, setTopicNumber] = useState<number>(candidate.topicId || 0);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [hasDrawn, setHasDrawn] = useState<boolean>(candidate.topicId !== null);
  const [autoEnterCountdown, setAutoEnterCountdown] = useState<number>(60);

  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasAutoEnteredRef = useRef<boolean>(false);

  const activeTopic: ExamTopic | null =
    selectedTopic ||
    (topicNumber > 0
      ? topics.find((t) => t.id === topicNumber) || topics[topicNumber - 1] || null
      : null);

  // Run 60s countdown once topic is drawn
  useEffect(() => {
    if (!hasDrawn || topicNumber <= 0) return;

    hasAutoEnteredRef.current = false;
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);

    countdownTimerRef.current = setInterval(() => {
      setAutoEnterCountdown((prev) => {
        if (prev <= 1) {
          if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [hasDrawn, topicNumber]);

  // Automatically transition to 5-minute preparation stage when 60s ends
  useEffect(() => {
    if (hasDrawn && autoEnterCountdown === 0 && !hasAutoEnteredRef.current) {
      hasAutoEnteredRef.current = true;
      onEnterExam();
    }
  }, [hasDrawn, autoEnterCountdown, onEnterExam]);

  const handleRollTopic = () => {
    if (isRolling) return;
    setIsRolling(true);

    let rollCount = 0;
    const maxRolls = 18;
    const interval = setInterval(() => {
      rollCount++;
      const rollingTopic = pickRandomExamTopic(topics);
      const tempNumber = rollingTopic ? rollingTopic.id : drawRandomTopic(1, maxTopics);
      setTopicNumber(tempNumber);

      if (rollCount >= maxRolls) {
        clearInterval(interval);
        const chosenTopic = pickRandomExamTopic(topics);
        const finalTopicId = chosenTopic ? chosenTopic.id : drawRandomTopic(1, maxTopics);
        setTopicNumber(finalTopicId);
        setIsRolling(false);
        setHasDrawn(true);
        setAutoEnterCountdown(60);
        onTopicSelected(finalTopicId);
      }
    }, 70);
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-6 px-4 font-sans select-none">
      {/* Brown/Maroon Container matching Fig 04 & Fig 05 */}
      <div className="bg-[#66281e] border-2 border-[#4d1d15] rounded-sm shadow-2xl overflow-hidden text-white">
        <div className="p-6 md:p-10 flex flex-col items-center justify-center text-center">
          {/* Top Section: Topic Number + Countdown / Roll Action */}
          <div className="flex flex-col items-center">
            <h2 className="text-lg md:text-xl font-black uppercase tracking-widest text-amber-200 mb-2">
              ĐỀ SỐ
            </h2>

            <div className="w-36 h-24 my-2 bg-[#421710] border-2 border-amber-500/60 rounded-xs flex items-center justify-center shadow-inner">
              <span
                className={`text-5xl md:text-6xl font-mono font-black tracking-tight ${
                  isRolling
                    ? 'text-amber-400 animate-pulse'
                    : hasDrawn
                    ? 'text-white'
                    : 'text-amber-100/70'
                }`}
              >
                {topicNumber}
              </span>
            </div>
          </div>

          {!hasDrawn ? (
            <div className="mt-4 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleRollTopic}
                disabled={isRolling}
                className="px-8 py-2.5 bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-900 font-extrabold text-sm uppercase tracking-wider rounded-none border border-slate-300 shadow-lg active:translate-y-0.5 transition flex items-center gap-2 cursor-pointer"
              >
                <Dices className={`w-4 h-4 text-red-600 ${isRolling ? 'animate-spin' : ''}`} />
                <span>{isRolling ? 'ĐANG BỐC THĂM...' : 'BỐC THĂM ĐỀ THI'}</span>
              </button>

              <p className="text-xs text-amber-200/80 max-w-md leading-relaxed mt-2">
                Hệ thống sẽ tự động chọn ngẫu nhiên 1 mã số trong {topics.length > 0 ? topics.length : maxTopics} đề thi theo đúng quy chế thi của Cục QLCL.
              </p>
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center gap-4 w-full max-w-2xl">
              {/* Immediate Topic Content Panel (NO hints/bullets) */}
              <div className="w-full bg-[#421710] border border-amber-500/50 rounded p-5 text-left shadow-inner">
                <div className="flex items-center justify-between border-b border-amber-500/30 pb-2 mb-3">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-amber-300" />
                    <span>NỘI DUNG ĐỀ THI (ĐỀ SỐ {topicNumber})</span>
                  </span>
                  <span className="text-[11px] font-mono bg-[#66281e] text-amber-200 px-2 py-0.5 rounded border border-amber-500/30">
                    Mã đề: {String(topicNumber).padStart(2, '0')}
                  </span>
                </div>

                {activeTopic ? (
                  <div className="space-y-2.5">
                    <h3 className="text-sm md:text-base font-extrabold uppercase tracking-wide text-amber-100">
                      {activeTopic.title}
                    </h3>
                    <p className="text-sm md:text-base font-medium text-white leading-relaxed bg-black/25 p-3.5 rounded border border-amber-400/20">
                      {activeTopic.question}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-amber-200/80 italic">
                    Đang tải nội dung đề thi số {topicNumber}...
                  </p>
                )}
              </div>

              {/* 60s Countdown & VÀO THI Button */}
              <div className="flex flex-col items-center gap-2.5 w-full pt-1">
                <div className="flex items-center gap-2 px-4 py-1.5 bg-black/35 border border-amber-400/40 rounded text-xs md:text-sm font-bold text-amber-300 tracking-wide">
                  <Clock className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>
                    CHUYỂN SANG MÀN HÌNH CHUẨN BỊ 5 PHÚT SAU:{' '}
                    <strong className="font-mono text-white text-base">{autoEnterCountdown}s</strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onEnterExam}
                  className="px-10 py-2.5 bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-900 font-black text-sm md:text-base uppercase tracking-wider rounded-none border border-slate-300 shadow-xl active:translate-y-0.5 transition flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current text-emerald-600" />
                  <span>VÀO CHUẨN BỊ NGAY</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { formatExamTimer, isUrgentWarningTime, calculateSpeakingProgress } from '../utils/examRules';
import { audioEngine } from '../utils/audioEngine';
import { ExamTopic } from '../data/examTopics';
import { Mic, AlertTriangle, Radio, Clock, Square, Edit3 } from 'lucide-react';

interface RecordingStageProps {
  topic: ExamTopic | null;
  onFinishRecording: (audioResult: { blob: Blob; url: string; sizeBytes: number }) => void;
  scratchNotes?: string;
}

export const RecordingStage: React.FC<RecordingStageProps> = ({
  topic,
  onFinishRecording,
  scratchNotes,
}) => {
  // 5 minutes = 300 seconds
  const totalDuration = 300;
  const [secondsRemaining, setSecondsRemaining] = useState<number>(totalDuration);
  const [micLevel, setMicLevel] = useState<number>(35);
  const [hasWarned15s, setHasWarned15s] = useState<boolean>(false);
  const [isFinishing, setIsFinishing] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize microphone first, then start real MediaRecorder capture
  useEffect(() => {
    let active = true;

    const beginCapture = async () => {
      await audioEngine.initMicrophone((level) => {
        if (active) {
          setMicLevel(level);
        }
      });
      if (active) {
        audioEngine.startRecording();
      }
    };

    beginCapture();

    return () => {
      active = false;
    };
  }, []);

  // Countdown timer (real-time 1s ticks)
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleStopAndFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // 15-second warning alert chime
  useEffect(() => {
    if (isUrgentWarningTime(secondsRemaining) && !hasWarned15s) {
      setHasWarned15s(true);
      audioEngine.playWarningChime();
    }
  }, [secondsRemaining, hasWarned15s]);

  const handleStopAndFinish = async () => {
    if (isFinishing) return;
    setIsFinishing(true);
    if (timerRef.current) clearInterval(timerRef.current);
    const result = await audioEngine.stopRecording();
    onFinishRecording(result);
  };

  const isUrgent = isUrgentWarningTime(secondsRemaining);
  const progress = calculateSpeakingProgress(secondsRemaining, totalDuration);

  // Elapsed MM:SS formatting
  const elapsedMinutes = Math.floor(progress.elapsedSeconds / 60);
  const elapsedSecs = progress.elapsedSeconds % 60;
  const elapsedFormatted = `${String(elapsedMinutes).padStart(2, '0')}:${String(elapsedSecs).padStart(2, '0')}`;

  // Remaining MM:SS formatting
  const remainingMinutes = Math.floor(secondsRemaining / 60);
  const remainingSecs = secondsRemaining % 60;
  const remainingFormatted = `${String(remainingMinutes).padStart(2, '0')}:${String(remainingSecs).padStart(2, '0')}`;

  return (
    <div className="w-full max-w-4xl mx-auto my-6 px-4 font-sans select-none">
      {/* Container matching Fig 08 & Fig 09 */}
      <div
        className={`border-2 rounded-sm shadow-2xl overflow-hidden text-white transition-colors duration-300 ${
          isUrgent
            ? 'bg-[#5f132e] border-rose-500 shadow-rose-950/60 animate-pulse'
            : 'bg-[#502b8d] border-[#3f1f72]'
        }`}
      >
        <div className="p-6 md:p-8 flex flex-col items-center justify-center text-center">
          {/* Main Large Recording Timer Display matching Fig 08 */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-3 md:gap-6">
            <span className="text-xl md:text-2xl font-black uppercase tracking-wider text-sky-200">
              THỜI GIAN GHI ÂM BÀI THI:
            </span>
            <span
              className={`text-4xl md:text-5xl font-mono font-black tracking-widest px-4 py-1.5 rounded-none shadow-inner border ${
                isUrgent
                  ? 'text-red-400 bg-red-950/80 border-red-500 animate-bounce'
                  : 'text-white bg-black/40 border-purple-400/40'
              }`}
            >
              {formatExamTimer(secondsRemaining, true)}
            </span>
          </div>

          {/* Subtitle Status matching Fig 08: ĐANG THU ÂM... */}
          <div className="mt-4 flex items-center justify-center gap-3">
            <span className="relative flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-rose-600" />
            </span>
            <p className="text-lg md:text-2xl font-black tracking-widest uppercase text-rose-300 drop-shadow-xs animate-pulse">
              ĐANG THU ÂM...
            </p>
          </div>

          {/* Visual Progress Indicator & Countdown Gauge */}
          <div className="mt-4 w-full max-w-xl bg-black/45 p-3.5 rounded-sm border border-purple-400/35 shadow-inner">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <div className="flex items-center gap-1.5 text-sky-300">
                <Clock className="w-3.5 h-3.5" />
                <span>ĐÃ NÓI:</span>
                <span className="font-mono text-white text-sm">{elapsedFormatted}</span>
                <span className="text-purple-300 font-normal">({progress.percentage}%)</span>
              </div>

              <div className="flex items-center gap-1.5 text-amber-300">
                <span>CÒN LẠI:</span>
                <span className="font-mono text-white text-sm font-extrabold">{remainingFormatted}</span>
                <span className="text-purple-300 font-normal">/ 05:00</span>
              </div>
            </div>

            {/* Visual Progress Bar Track */}
            <div
              role="progressbar"
              aria-label="Tiến trình thời gian nói"
              aria-valuenow={progress.elapsedSeconds}
              aria-valuemin={0}
              aria-valuemax={totalDuration}
              className="relative w-full h-3.5 bg-slate-900/90 rounded-full overflow-hidden border border-purple-400/50 p-0.5 shadow-inner"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  progress.phaseColor === 'rose'
                    ? 'bg-linear-to-r from-amber-500 via-rose-500 to-red-600 animate-pulse'
                    : progress.phaseColor === 'amber'
                    ? 'bg-linear-to-r from-teal-400 via-amber-400 to-orange-500'
                    : 'bg-linear-to-r from-emerald-500 via-teal-400 to-sky-400'
                }`}
                style={{ width: `${Math.min(100, Math.max(2, progress.percentage))}%` }}
              />
            </div>
          </div>

          {/* Live Microphone Visualizer */}
          <div className="mt-3 w-full max-w-xl bg-black/50 p-2 rounded border border-purple-400/40">
            <div className="flex items-center justify-between text-[11px] text-purple-200 mb-1 font-bold uppercase">
              <span className="flex items-center gap-1">
                <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                Tín hiệu Microphone trực tiếp:
              </span>
              <span className="font-mono text-amber-300">{micLevel}%</span>
            </div>
            <div className="h-4 flex items-center gap-1">
              {Array.from({ length: 32 }).map((_, i) => {
                const threshold = (i / 32) * 100;
                const isLit = micLevel > threshold;
                return (
                  <div
                    key={i}
                    className={`flex-1 h-full transition-all duration-75 rounded-xs ${
                      isLit
                        ? i > 25
                          ? 'bg-rose-500'
                          : i > 18
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                        : 'bg-slate-700/40'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* 15-second Warning Banner matching Fig 09 */}
          {isUrgent ? (
            <div className="mt-3 px-4 py-2 bg-rose-600/90 text-white font-extrabold text-sm uppercase rounded shadow-lg flex items-center gap-2 border border-rose-300 animate-pulse">
              <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
              <span>
                CẢNH BÁO: CHỈ CÒN {secondsRemaining} GIÂY CUỐI! HÃY TỔNG KẾT BÀI NÓI VÀ CHUẨN BỊ KẾT THÚC.
              </span>
            </div>
          ) : null}
        </div>

        {/* Topic Reference & Scratchpad while speaking */}
        <div className="bg-[#3b1d69] border-t border-purple-400/30 p-4 md:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Left: Topic Title & Statement */}
            <div className="bg-purple-950/70 p-3.5 rounded border border-purple-400/30 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-purple-400/20">
                  <span className="font-bold text-amber-300 uppercase">
                    Đề bài đang thuyết trình:
                  </span>
                  <span className="text-[11px] bg-purple-900 text-purple-200 px-2 py-0.5 rounded font-mono">
                    Mã đề: {topic?.id || 1}
                  </span>
                </div>
                {topic && (
                  <div className="space-y-2 mt-2">
                    <p className="font-bold text-white text-sm text-amber-200">{topic.title}</p>
                    <p className="text-xs text-white leading-relaxed bg-black/30 p-2.5 rounded border border-purple-500/20">
                      {topic.question}
                    </p>
                  </div>
                )}
              </div>

              {/* Stop & Finish Button */}
              <div className="mt-4 pt-3 border-t border-purple-400/20 flex justify-end">
                <button
                  type="button"
                  onClick={handleStopAndFinish}
                  disabled={isFinishing}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-black uppercase rounded text-xs transition flex items-center gap-1.5 shadow-md active:translate-y-0.5 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Hoàn thành & Dừng thu</span>
                </button>
              </div>
            </div>

            {/* Right: Giấy nháp điện tử đã ghi từ bước chuẩn bị */}
            <div className="bg-purple-950/70 p-3.5 rounded border border-purple-400/30 flex flex-col">
              <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-purple-400/20">
                <span className="font-bold text-sky-200 uppercase flex items-center gap-1">
                  <Edit3 className="w-3.5 h-3.5" />
                  Dàn ý giấy nháp đã chuẩn bị:
                </span>
                <span className="text-[10px] text-purple-300">Nhìn vào nháp để nói</span>
              </div>
              <div className="flex-1 p-3 bg-slate-900/90 text-slate-100 font-mono text-xs rounded border border-purple-500/40 overflow-y-auto max-h-48 whitespace-pre-wrap leading-relaxed shadow-inner">
                {scratchNotes && scratchNotes.trim() ? (
                  scratchNotes
                ) : (
                  <span className="text-slate-500 italic">Thí sinh chưa ghi chú dàn ý ở bước chuẩn bị.</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

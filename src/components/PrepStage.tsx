import React, { useEffect, useRef, useState } from 'react';
import { formatExamTimer, isUrgentWarningTime } from '../utils/examRules';
import { audioEngine } from '../utils/audioEngine';
import { ExamTopic } from '../data/examTopics';
import { AlertTriangle, Edit3, Play } from 'lucide-react';

interface PrepStageProps {
  topic: ExamTopic | null;
  onFinishPrep: () => void;
  scratchNotes: string;
  onUpdateScratchNotes: (notes: string) => void;
}

export const PrepStage: React.FC<PrepStageProps> = ({
  topic,
  onFinishPrep,
  scratchNotes,
  onUpdateScratchNotes,
}) => {
  // 5 minutes = 300 seconds
  const [secondsRemaining, setSecondsRemaining] = useState<number>(300);
  const [hasWarned15s, setHasWarned15s] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          onFinishPrep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [onFinishPrep]);

  // Trigger 15-second warning chime
  useEffect(() => {
    if (isUrgentWarningTime(secondsRemaining) && !hasWarned15s) {
      setHasWarned15s(true);
      audioEngine.playWarningChime();
    }
  }, [secondsRemaining, hasWarned15s]);

  const isUrgent = isUrgentWarningTime(secondsRemaining);

  return (
    <div className="w-full max-w-4xl mx-auto my-6 px-4 font-sans select-none">
      {/* Purple Container matching Fig 06 and Fig 07 */}
      <div
        className={`border-2 rounded-sm shadow-2xl overflow-hidden text-white transition-colors duration-300 ${
          isUrgent
            ? 'bg-[#5b1935] border-red-500 shadow-red-950/50 animate-pulse'
            : 'bg-[#59329c] border-[#44237d]'
        }`}
      >
        <div className="p-6 md:p-10 flex flex-col items-center justify-center text-center">
          {/* Main Large Timer Display matching Fig 06 & Fig 07 */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-3 md:gap-6">
            <span className="text-xl md:text-2xl font-black uppercase tracking-wider text-sky-200">
              THỜI GIAN CHUẨN BỊ:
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

          {/* Subtitle Status matching Fig 06: CHUẨN BỊ THU ÂM */}
          <p className="mt-4 text-lg md:text-xl font-bold tracking-widest uppercase text-purple-200 drop-shadow-xs">
            CHUẨN BỊ THU ÂM
          </p>

          {/* 15-second Warning Banner matching Fig 07 */}
          {isUrgent ? (
            <div className="mt-4 px-4 py-2 bg-red-600/90 text-white font-extrabold text-sm uppercase rounded shadow-lg flex items-center gap-2 border border-red-300 animate-pulse">
              <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
              <span>
                CẢNH BÁO: CHỈ CÒN {secondsRemaining} GIÂY CHUẨN BỊ! HỆ THỐNG SẮP TỰ ĐỘNG BẬT THU ÂM.
              </span>
            </div>
          ) : (
            <div className="mt-2 text-xs text-purple-200/80 max-w-lg leading-relaxed">
              Thí sinh có 05 phút chuẩn bị bài. Hãy phác thảo dàn ý ra giấy nháp và chuẩn bị tinh thần bước vào bài nói.
            </div>
          )}
        </div>

        {/* Topic Reference & Digital Scratchpad Section (NO hints/bullets) */}
        <div className="bg-[#422277] border-t border-purple-400/30 p-4 md:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Left Column: Official Topic Prompt (No bullets / hints) */}
            <div className="bg-purple-950/70 p-4 rounded border border-purple-400/30 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-purple-400/20">
                  <span className="font-bold text-amber-300 uppercase tracking-wide">
                    Đề bài (Đề số {topic?.id || 1}):
                  </span>
                  <span className="text-[11px] bg-purple-900 text-purple-200 px-2 py-0.5 rounded font-mono">
                    Mã đề: {topic?.id || 1}
                  </span>
                </div>

                {topic ? (
                  <div className="space-y-3 text-slate-100 mt-2">
                    <p className="font-bold text-sm text-white uppercase tracking-wide text-amber-200">
                      {topic.title}
                    </p>
                    <p className="text-sm font-medium text-white leading-relaxed bg-black/30 p-3 rounded border border-purple-500/20">
                      {topic.question}
                    </p>
                  </div>
                ) : (
                  <p className="text-purple-300 italic">Đang tải nội dung đề thi...</p>
                )}
              </div>

              {/* Ready button if student finishes prep early */}
              <div className="mt-4 pt-3 border-t border-purple-400/20 flex justify-end">
                <button
                  type="button"
                  onClick={onFinishPrep}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-xs transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                  title="Sẵn sàng thi sớm hơn thời gian đếm ngược"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Sẵn sàng thi nói ngay</span>
                </button>
              </div>
            </div>

            {/* Right Column: Digital Scratchpad */}
            <div className="bg-purple-950/70 p-4 rounded border border-purple-400/30 flex flex-col">
              <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-purple-400/20">
                <span className="font-bold text-sky-200 uppercase flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5" />
                  Giấy nháp điện tử (Lập dàn ý):
                </span>
                <span className="text-[10px] text-purple-300">Tự động lưu nháp</span>
              </div>
              <textarea
                value={scratchNotes}
                onChange={(e) => onUpdateScratchNotes(e.target.value)}
                placeholder="Ghi chú dàn ý bài nói tại đây (dàn ý sẽ được giữ nguyên khi bước vào phòng thu âm):&#10;1. Giới thiệu: Họ tên, Số báo danh, Mã đề thi&#10;2. Luận điểm 1&#10;3. Luận điểm 2&#10;4. Kết luận..."
                rows={7}
                className="w-full flex-1 p-3 bg-slate-900/90 text-slate-100 font-mono text-xs rounded border border-purple-500/40 focus:outline-hidden focus:ring-1 focus:ring-amber-400 resize-none shadow-inner"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

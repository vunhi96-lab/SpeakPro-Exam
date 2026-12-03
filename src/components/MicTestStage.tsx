import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../utils/audioEngine';
import { Mic, Play, Square, CheckCircle, Volume2 } from 'lucide-react';

interface MicTestStageProps {
  onCompleteMicTest: () => void;
  onLogout?: () => void;
  isPracticeMode?: boolean;
}

export const MicTestStage: React.FC<MicTestStageProps> = ({
  onCompleteMicTest,
}) => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(12);
  const [hasRecorded, setHasRecorded] = useState<boolean>(false);
  const [isPlayingBack, setIsPlayingBack] = useState<boolean>(false);
  const [micLevel, setMicLevel] = useState<number>(0);
  const [testAudioUrl, setTestAudioUrl] = useState<string | null>(null);
  const [micStatusText, setMicStatusText] = useState<string>(
    'Nhấn nút "THU ÂM THỬ" và nói vào Micro trong 12 giây để kiểm tra thiết bị.'
  );

  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize microphone listener on mount
  useEffect(() => {
    let active = true;
    audioEngine.initMicrophone((level) => {
      if (active) {
        setMicLevel(level);
      }
    });

    return () => {
      active = false;
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
    };
  }, []);

  const start12sTest = async () => {
    if (isPlayingBack && audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      setIsPlayingBack(false);
    }

    if (!audioEngine.hasLiveMicrophone()) {
      await audioEngine.initMicrophone((level) => {
        setMicLevel(level);
      });
    }

    setIsRecording(true);
    setSecondsRemaining(12);
    setHasRecorded(false);
    setMicStatusText(
      audioEngine.hasLiveMicrophone()
        ? 'Đang thu âm trực tiếp từ Micro... Hãy đọc to: "1, 2, 3, 4 - Kiểm tra microphone thi nói HSG Quốc gia"'
        : 'Không tìm thấy Micro hoặc chưa cấp quyền trình duyệt — đang chạy thử với âm thanh mẫu 12 giây...'
    );

    audioEngine.startRecording();

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          stop12sTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stop12sTest = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    const result = await audioEngine.stopRecording();
    setTestAudioUrl(result.url);
    setHasRecorded(true);
    setMicStatusText(
      audioEngine.hasLiveMicrophone()
        ? 'Đã thu âm giọng nói thật từ Micro! Hãy nhấn "NGHE LẠI" để kiểm tra chất lượng âm thanh.'
        : 'Đã tạo bản thu âm thanh mẫu (do chưa cấp quyền Micro hoặc thiết bị không có Micro). Hãy cấp quyền Micro trên trình duyệt để thu giọng nói thật.'
    );
  };

  const togglePlayback = () => {
    if (!testAudioUrl) return;

    if (!audioPlayerRef.current) {
      audioPlayerRef.current = new Audio(testAudioUrl);
      audioPlayerRef.current.onended = () => setIsPlayingBack(false);
    } else {
      audioPlayerRef.current.src = testAudioUrl;
    }

    if (isPlayingBack) {
      audioPlayerRef.current.pause();
      setIsPlayingBack(false);
    } else {
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current.play();
      setIsPlayingBack(true);
    }
  };

  // Format 00:00:SS as in Fig 03 (e.g. 00:00:09)
  const format12sTimer = (secs: number) => {
    const s = String(secs).padStart(2, '0');
    return `00:00:${s}`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-6 px-4 font-sans select-none">
      {/* Orange/Amber Container matching Fig 02 & Fig 03 */}
      <div className="bg-[#f08519] border-2 border-[#d96800] rounded-sm shadow-xl overflow-hidden">
        {/* Banner Header */}
        <div className="px-6 py-3 flex items-center justify-between bg-[#e07508] border-b border-amber-600/60 text-white">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-white animate-pulse" />
            <h2 className="text-base md:text-lg font-black tracking-wider uppercase drop-shadow-xs">
              KIỂM TRA MICROPHONE TRƯỚC KHI THI
            </h2>
          </div>

          {/* Button "HOÀN THÀNH" top right as in Fig 03 */}
          <button
            onClick={onCompleteMicTest}
            className="px-4 py-1.5 text-xs font-black uppercase rounded shadow-sm transition flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white border border-emerald-400 cursor-pointer"
          >
            <CheckCircle className="w-4 h-4" />
            <span>HOÀN THÀNH KIỂM TRA MIC</span>
          </button>
        </div>

        {/* Action Controls Row matching Fig 03 */}
        <div className="p-6 bg-[#eb780e]">
          <div className="bg-[#df6e07] p-4 rounded-sm border border-amber-600 shadow-inner flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Buttons: THU ÂM THỬ | NGHE LẠI | TIMER */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={start12sTest}
                disabled={isRecording}
                className={`px-5 py-2.5 text-xs font-black uppercase tracking-wider rounded-none shadow-md transition flex items-center gap-2 ${
                  isRecording
                    ? 'bg-red-700 text-white border border-red-500 animate-pulse'
                    : 'bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 active:translate-y-0.5'
                }`}
              >
                <Mic className="w-4 h-4 text-red-600" />
                <span>{isRecording ? 'ĐANG THU ÂM (12S)...' : 'THU ÂM THỬ'}</span>
              </button>

              <button
                type="button"
                onClick={togglePlayback}
                disabled={!hasRecorded || isRecording}
                className={`px-5 py-2.5 text-xs font-black uppercase tracking-wider rounded-none shadow-md transition flex items-center gap-2 ${
                  hasRecorded && !isRecording
                    ? isPlayingBack
                      ? 'bg-emerald-700 text-white border border-emerald-500'
                      : 'bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 active:translate-y-0.5'
                    : 'bg-amber-900/30 text-amber-200/50 border border-amber-800/40 cursor-not-allowed'
                }`}
              >
                {isPlayingBack ? (
                  <>
                    <Square className="w-4 h-4 fill-current text-amber-300" />
                    <span>DỪNG NGHE</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current text-emerald-600" />
                    <span>NGHE LẠI</span>
                  </>
                )}
              </button>

              {/* Countdown Display matching Fig 03: 00:00:9 */}
              <div className="px-3 py-1.5 bg-black/60 border border-amber-500/80 rounded-none font-mono text-amber-300 font-bold text-sm tracking-widest shadow-inner min-w-[95px] text-center">
                {isRecording ? format12sTimer(secondsRemaining) : hasRecorded ? '00:00:12' : '00:00:00'}
              </div>
            </div>

            {/* VU Meter / Waveform Graphic matching Fig 03 (Red/orange striped volume meter) */}
            <div className="w-full md:w-72 flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-white uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5" />
                  Cường độ tín hiệu Mic:
                </span>
                <span className="font-mono text-amber-200">{micLevel}%</span>
              </div>

              {/* Segmented VU meter bars matching Fig 03 */}
              <div className="h-6 bg-black/70 border border-amber-400/60 p-0.5 flex gap-0.5 rounded-none shadow-inner">
                {Array.from({ length: 24 }).map((_, i) => {
                  const threshold = (i / 24) * 100;
                  const isActive = micLevel > threshold;
                  let colorClass = 'bg-emerald-500';
                  if (i > 15) colorClass = 'bg-amber-400';
                  if (i > 20) colorClass = 'bg-rose-500';

                  return (
                    <div
                      key={i}
                      className={`flex-1 h-full transition-all duration-75 ${
                        isActive ? `${colorClass} shadow-xs` : 'bg-slate-800/50'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Status Message & Regulation Guidance */}
          <div className="mt-4 p-3 bg-amber-950/40 border border-amber-500/40 rounded text-xs text-white leading-relaxed flex items-start gap-2.5">
            <Volume2 className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-200 mb-1">{micStatusText}</p>
              <p className="text-[11px] text-amber-100/90">
                <strong>Quy chế Công văn 206:</strong> Sau khi nghe lại thấy chất lượng tốt, TS nhấn nút{' '}
                <strong>&quot;HOÀN THÀNH KIỂM TRA MIC&quot;</strong> để chuyển sang bước bốc thăm đề thi. Nếu thiết bị không thu âm được hoặc thu âm chất lượng kém, TS đề nghị Giám thị kiểm tra thiết bị.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

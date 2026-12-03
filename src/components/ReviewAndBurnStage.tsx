import React, { useEffect, useRef, useState } from 'react';
import {
  CandidateInfo,
  formatAudioFileName,
  formatDriveAudioFileName,
  DEFAULT_TEACHER_DRIVE_URL,
} from '../utils/examRules';
import { audioEngine } from '../utils/audioEngine';
import {
  initDriveAuth,
  googleSignIn,
  getDriveAccessToken,
  uploadAudioToDriveFolder,
  DriveAuthRequiredError,
} from '../utils/googleDrive';
import { GoogleSignInButton } from './GoogleSignInButton';
import {
  Play,
  Square,
  UploadCloud,
  Disc,
  Check,
  Download,
  FileAudio,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReviewAndBurnStageProps {
  candidate: CandidateInfo;
  audioResult: { blob: Blob; url: string; sizeBytes: number };
  onReturnToLogin: () => void;
  teacherDriveUrl?: string;
}

export const ReviewAndBurnStage: React.FC<ReviewAndBurnStageProps> = ({
  candidate,
  audioResult,
  onReturnToLogin,
  teacherDriveUrl = DEFAULT_TEACHER_DRIVE_URL,
}) => {
  const [subStage, setSubStage] = useState<'SAVED' | 'UPLOADED_SERVER' | 'BURNED_CD'>('SAVED');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackProgress, setPlaybackProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string>('');
  const [needsAuth, setNeedsAuth] = useState<boolean>(() => !getDriveAccessToken());
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [uploadedDriveFileName, setUploadedDriveFileName] = useState<string>('');
  const [isBurning, setIsBurning] = useState<boolean>(false);
  const [burnProgress, setBurnProgress] = useState<number>(0);
  const [burnStatusText, setBurnStatusText] = useState<string>('');
  const [showCompletionPopup, setShowCompletionPopup] = useState<boolean>(false);

  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Local CD-burn official filename: [SBD][NămThi]_[MãĐề].mp3
  const officialFileName = formatAudioFileName(
    candidate.candidateNumber,
    candidate.examYear,
    candidate.topicId,
    'mp3'
  );

  // Google Drive filename: Họ và tên thí sinh_Mã đề_Số báo danh.<ext>
  const driveFileName = formatDriveAudioFileName(
    candidate.fullName,
    candidate.topicId,
    candidate.candidateNumber,
    audioResult.blob.type || 'audio/webm'
  );

  const topicPadded = candidate.topicId ? String(candidate.topicId).padStart(2, '0') : '01';
  const subfolderName = `De_${topicPadded}`;
  const fileSizeMb = (audioResult.sizeBytes / (1024 * 1024)).toFixed(2);

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      () => setNeedsAuth(false),
      () => setNeedsAuth(!getDriveAccessToken())
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!audioResult.url) {
      audioPlayerRef.current = null;
      return;
    }

    const audio = new Audio(audioResult.url);
    audioPlayerRef.current = audio;

    audio.ontimeupdate = () => {
      if (audio.duration) {
        setPlaybackProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    audio.onended = () => {
      setIsPlaying(false);
      setPlaybackProgress(0);
    };

    return () => {
      audio.pause();
    };
  }, [audioResult.url]);

  const handlePlay = () => {
    if (!audioPlayerRef.current) return;
    audioPlayerRef.current.play();
    setIsPlaying(true);
  };

  const handleStop = () => {
    if (!audioPlayerRef.current) return;
    audioPlayerRef.current.pause();
    audioPlayerRef.current.currentTime = 0;
    setIsPlaying(false);
    setPlaybackProgress(0);
  };

  const executeDriveUpload = async () => {
    setIsUploading(true);
    setUploadError('');

    try {
      const result = await uploadAudioToDriveFolder({
        blob: audioResult.blob,
        fileName: driveFileName,
        topicSubfolderName: subfolderName,
        driveFolderUrl: teacherDriveUrl || DEFAULT_TEACHER_DRIVE_URL,
      });

      setUploadedDriveFileName(result.fileName);
      setNeedsAuth(false);
      setSubStage('UPLOADED_SERVER');
    } catch (err) {
      if (err instanceof DriveAuthRequiredError) {
        setNeedsAuth(true);
        setUploadError(err.message);
      } else {
        const message =
          err instanceof Error
            ? err.message
            : 'Không thể tải bài thi lên Google Drive. Vui lòng thử lại.';
        setUploadError(message);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleUploadServer = async () => {
    if (isUploading) return;
    if (!getDriveAccessToken()) {
      setNeedsAuth(true);
      setUploadError(
        'Máy thi chưa được giáo viên đăng nhập Google Drive. Vui lòng đăng nhập Google bên dưới để tải bài lên thư mục đề thi.'
      );
      return;
    }
    await executeDriveUpload();
  };

  const handleGoogleLoginAndUpload = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    setUploadError('');
    try {
      await googleSignIn();
      setNeedsAuth(false);
      await executeDriveUpload();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Đăng nhập Google thất bại. Vui lòng thử lại.';
      setUploadError(message);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleBurnCD = () => {
    if (isBurning) return;
    setIsBurning(true);
    setBurnProgress(15);
    setBurnStatusText('Đang khởi tạo phiên ghi đĩa CD-R...');
    audioEngine.playCdBurnSound();

    setTimeout(() => {
      setBurnProgress(45);
      setBurnStatusText(`Đang ghi tệp âm thanh ${officialFileName}...`);
    }, 600);

    setTimeout(() => {
      setBurnProgress(80);
      setBurnStatusText('Đang kiểm tra tính toàn vẹn (Verifying data)...');
    }, 1200);

    setTimeout(() => {
      setBurnProgress(100);
      setBurnStatusText('Ghi đĩa thành công!');
      setIsBurning(false);
      setSubStage('BURNED_CD');

      downloadOfficialMp3();

      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
    }, 1800);
  };

  const downloadOfficialMp3 = () => {
    if (!audioResult.url) return;
    const a = document.createElement('a');
    a.href = audioResult.url;
    a.download = officialFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-6 px-4 font-sans select-none">
      {/* Authentic Windows Final Modal */}
      {showCompletionPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-2xs p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-white border-2 border-[#005a9e] shadow-2xl rounded-none text-slate-900 font-sans">
            <div className="bg-gradient-to-r from-[#005a9e] to-[#0078d7] text-white px-4 py-2 flex items-center justify-between text-xs font-bold">
              <span>HỆ THỐNG THI NÓI - HOÀN THÀNH BÀI THI</span>
            </div>

            <div className="p-6 flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-100 border-2 border-emerald-500 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              </div>

              <h3 className="text-base font-extrabold uppercase tracking-wide text-slate-900 mb-2">
                BÀI THI NÓI ĐÃ ĐƯỢC LƯU VÀ GHI ĐĨA THÀNH CÔNG
              </h3>

              <div className="w-full bg-slate-50 border border-slate-200 p-3 rounded my-3 text-left text-xs font-mono space-y-1.5 text-slate-700">
                <div>
                  <span className="text-slate-500">Thí sinh:</span> <strong>{candidate.fullName}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Số báo danh:</span> <strong>{candidate.candidateNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Mã đề thi:</span> <strong>ĐỀ SỐ {candidate.topicId || 1}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Tên file trên Drive:</span>{' '}
                  <strong className="text-sky-700">{uploadedDriveFileName || driveFileName}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Thư mục Drive:</span>{' '}
                  <strong className="text-sky-700">/{subfolderName}/</strong>
                </div>
                <div>
                  <span className="text-slate-500">Tệp đã tải về máy:</span>{' '}
                  <strong className="text-emerald-700">{officialFileName}</strong>
                </div>
              </div>

              <p className="text-xs text-slate-600 mb-5">
                Bài thi của thí sinh đã hoàn tất. Nhấn nút bên dưới để trở lại màn hình đăng nhập cho thí sinh tiếp theo.
              </p>

              <button
                type="button"
                onClick={onReturnToLogin}
                className="w-full py-2.5 bg-[#005a9e] hover:bg-[#004880] text-white font-extrabold text-xs uppercase tracking-wider rounded-none shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>TRỞ LẠI MÀN HÌNH ĐĂNG NHẬP</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Purple Container */}
      <div className="bg-[#59329c] border-2 border-[#44237d] rounded-sm shadow-2xl overflow-hidden text-white">
        <div className="p-6 md:p-8 flex flex-col items-center justify-center text-center">
          {/* Timer Display 00 00 00 and Audio Review Buttons */}
          <div className="w-full max-w-xl flex flex-wrap items-center justify-between gap-4 bg-black/40 p-4 rounded-none border border-purple-400/30">
            <div className="font-mono text-3xl md:text-4xl font-black tracking-widest text-white">
              00 00 00
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePlay}
                disabled={isPlaying || !audioResult.url}
                className={`px-4 py-2 text-xs font-bold uppercase rounded-none border transition flex items-center gap-1.5 ${
                  isPlaying || !audioResult.url
                    ? 'bg-slate-700 text-slate-400 border-slate-600 cursor-not-allowed'
                    : 'bg-white hover:bg-slate-100 text-slate-900 border-slate-300 active:translate-y-0.5 cursor-pointer shadow-md'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current text-emerald-600" />
                <span>NGHE LẠI</span>
              </button>

              <button
                type="button"
                onClick={handleStop}
                disabled={!isPlaying}
                className={`px-4 py-2 text-xs font-bold uppercase rounded-none border transition flex items-center gap-1.5 ${
                  !isPlaying
                    ? 'bg-slate-700 text-slate-400 border-slate-600 cursor-not-allowed'
                    : 'bg-white hover:bg-slate-100 text-slate-900 border-slate-300 active:translate-y-0.5 cursor-pointer shadow-md'
                }`}
              >
                <Square className="w-3.5 h-3.5 fill-current text-rose-600" />
                <span>DỪNG NGHE</span>
              </button>
            </div>
          </div>

          {/* Audio progress bar */}
          <div className="w-full max-w-xl mt-2 h-1.5 bg-black/60 rounded-full overflow-hidden">
            <div
              className="bg-emerald-400 h-full transition-all duration-100"
              style={{ width: `${playbackProgress}%` }}
            />
          </div>

          {/* SubStage 1: Ready to Upload to Google Drive */}
          {subStage === 'SAVED' && (
            <div className="w-full max-w-xl mt-6 flex flex-col items-center space-y-3">
              <div className="w-full flex justify-end">
                <button
                  type="button"
                  onClick={handleUploadServer}
                  disabled={isUploading || isSigningIn}
                  className="px-8 py-3 bg-[#e65100] hover:bg-[#f57c00] active:bg-[#ef6c00] text-white font-black text-sm uppercase tracking-wider rounded-none border border-amber-300 shadow-xl transition flex items-center gap-2 cursor-pointer active:translate-y-0.5 disabled:opacity-60"
                >
                  <UploadCloud className={`w-4 h-4 text-amber-200 ${isUploading ? 'animate-bounce' : ''}`} />
                  <span>{isUploading ? 'ĐANG TẢI LÊN DRIVE...' : 'CHUYỂN BÀI LÊN SERVER'}</span>
                </button>
              </div>

              {isUploading && (
                <p className="text-xs text-amber-300 font-semibold animate-pulse">
                  Đang tải tệp &quot;{driveFileName}&quot; vào thư mục Google Drive /{subfolderName}/...
                </p>
              )}

              {uploadError && (
                <div className="w-full p-3 bg-rose-950/90 border border-rose-400/70 rounded text-left text-xs text-rose-100 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                  <span>{uploadError}</span>
                </div>
              )}

              {needsAuth && (
                <div className="w-full p-4 bg-purple-950/90 border border-amber-300/50 rounded flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
                  <div className="text-xs text-purple-100 space-y-1">
                    <p className="font-bold text-amber-300 uppercase">
                      Cần giáo viên xác thực Google Drive
                    </p>
                    <p className="text-[11px] text-purple-200">
                      Nhấn nút bên cạnh để đăng nhập Google của giáo viên và tải thẳng bài thi vào thư mục /{subfolderName}/.
                    </p>
                  </div>
                  <GoogleSignInButton
                    onClick={handleGoogleLoginAndUpload}
                    isLoading={isSigningIn}
                    className="shrink-0"
                  />
                </div>
              )}
            </div>
          )}

          {/* SubStage 2: Uploaded to Google Drive, Ready to Burn CD */}
          {subStage === 'UPLOADED_SERVER' && (
            <div className="w-full max-w-xl mt-6 flex flex-col items-center">
              <div className="w-full py-3 px-4 bg-emerald-700/90 text-white font-black text-sm md:text-base uppercase tracking-wider text-center border border-emerald-400 shadow-md mb-2 flex items-center justify-center gap-2">
                <Check className="w-5 h-5 text-emerald-300 shrink-0" />
                <span>ĐÃ LƯU LÊN GOOGLE DRIVE (/{subfolderName}/)</span>
              </div>
              <p className="text-xs text-emerald-200 font-mono mb-6">
                Tệp đã lưu: <strong>{uploadedDriveFileName || driveFileName}</strong>
              </p>

              <div className="w-full flex justify-end">
                <button
                  type="button"
                  onClick={handleBurnCD}
                  disabled={isBurning}
                  className="px-8 py-2.5 bg-[#e65100] hover:bg-[#f57c00] active:bg-[#ef6c00] text-white font-black text-xs md:text-sm uppercase tracking-wider rounded-none border border-amber-300 shadow-xl transition flex items-center gap-2 cursor-pointer active:translate-y-0.5"
                >
                  <Disc className={`w-4 h-4 text-amber-200 ${isBurning ? 'animate-spin' : ''}`} />
                  <span>{isBurning ? `ĐANG GHI ĐĨA (${burnProgress}%)...` : 'GHI FILE RA ĐĨA'}</span>
                </button>
              </div>

              {isBurning && (
                <div className="w-full mt-4 p-3 bg-slate-900/80 rounded border border-amber-500/40 text-xs">
                  <div className="flex justify-between text-amber-300 font-bold mb-1">
                    <span>{burnStatusText}</span>
                    <span>{burnProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-400 h-full transition-all duration-300"
                      style={{ width: `${burnProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SubStage 3: Burned CD successfully */}
          {subStage === 'BURNED_CD' && (
            <div className="w-full max-w-xl mt-6 flex flex-col items-center">
              <div className="w-full py-4 px-6 bg-emerald-700 text-white font-black text-lg md:text-xl uppercase tracking-widest text-center border-2 border-emerald-300 shadow-xl mb-3 animate-pulse">
                GHI ĐĨA THÀNH CÔNG
              </div>
              <p className="text-xs text-emerald-200 mb-6 font-semibold">
                ✓ Tệp âm thanh <strong>{officialFileName}</strong> đã được tự động tải về máy tính.
              </p>

              <div className="w-full flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowCompletionPopup(true)}
                  className="px-8 py-3 bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-900 font-black text-sm uppercase tracking-wider rounded-none border border-slate-300 shadow-xl transition flex items-center gap-2 cursor-pointer active:translate-y-0.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>HOÀN THÀNH & NỘP BÀI</span>
                </button>
              </div>
            </div>
          )}

          {/* Official File Details Box */}
          <div className="w-full max-w-xl mt-6 p-4 bg-purple-950/80 rounded border border-purple-400/30 text-left text-xs">
            <div className="flex items-center justify-between border-b border-purple-700/50 pb-2 mb-2">
              <span className="font-bold text-amber-300 uppercase flex items-center gap-1.5">
                <FileAudio className="w-4 h-4" />
                Thông số tệp bài thi:
              </span>
              <button
                type="button"
                onClick={downloadOfficialMp3}
                disabled={!audioResult.url}
                className="text-sky-300 hover:text-white underline flex items-center gap-1 cursor-pointer disabled:opacity-50"
                title="Tải lại tệp âm thanh nếu cần"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải tệp .mp3</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-200 font-mono text-[11px]">
              <div>
                <span className="text-purple-300">Tên file Drive: </span>
                <span className="font-bold text-amber-300">{driveFileName}</span>
              </div>
              <div>
                <span className="text-purple-300">Thư mục Drive: </span>
                <span className="text-sky-300 font-bold">/{subfolderName}/</span>
              </div>
              <div>
                <span className="text-purple-300">Tên file ghi đĩa: </span>
                <span className="font-bold text-emerald-300">{officialFileName}</span>
              </div>
              <div>
                <span className="text-purple-300">Dung lượng: </span>
                <span className="text-slate-200">{fileSizeMb} MB</span>
              </div>
            </div>

            {/* Destination Drive Status (Students have no direct Drive link access) */}
            {teacherDriveUrl && (
              <div className="mt-3 pt-2 border-t border-purple-800/60 flex items-center justify-between text-[11px]">
                <span className="text-purple-200 truncate">
                  Lưu trực tiếp vào Drive Giáo viên: <strong className="text-sky-300">/{subfolderName}/</strong>
                </span>
                <span className="text-emerald-300 font-semibold shrink-0 ml-2">
                  {subStage === 'SAVED' ? 'Chờ chuyển lên Drive' : 'Đã tải lên Google Drive'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import { CandidateInfo, ExamStep, SUBJECT_LABELS } from '../utils/examRules';

interface CandidateHeaderProps {
  candidate: CandidateInfo;
  currentStep: ExamStep;
  onLogout: () => void;
  onOpenSoundSettings?: () => void;
  isPracticeMode?: boolean;
}

export const CandidateHeader: React.FC<CandidateHeaderProps> = ({
  candidate,
  currentStep,
  onLogout,
  onOpenSoundSettings,
  isPracticeMode,
}) => {
  if (currentStep === 'LOGIN') return null;

  return (
    <header className="w-full bg-linear-to-b from-[#0b4d75] to-[#125885] text-white border-b-2 border-[#083652] shadow-md select-none font-sans">
      {/* Top Banner Row */}
      <div className="relative px-6 py-2 flex items-center justify-center border-b border-sky-400/30">
        <h1 className="text-base font-bold tracking-wider text-white uppercase text-center drop-shadow-xs">
          THÔNG TIN THÍ SINH
        </h1>
      </div>

      {/* Candidate Profile Details Grid matching Fig 02 - Fig 13 */}
      <div className="px-6 py-2.5 grid grid-cols-2 md:grid-cols-2 gap-x-12 gap-y-1 text-sm bg-[#0e527d]">
        <div className="flex items-baseline justify-between border-b border-sky-600/30 pb-0.5">
          <span className="text-sky-200 text-xs font-semibold uppercase">HỌ TÊN:</span>
          <span className="font-bold text-white text-base tracking-wide">{candidate.fullName}</span>
        </div>

        <div className="flex items-baseline justify-between border-b border-sky-600/30 pb-0.5">
          <span className="text-sky-200 text-xs font-semibold uppercase">MÃ ĐỀ:</span>
          <span className="font-extrabold text-amber-300 text-base">
            {candidate.topicId !== null ? `ĐỀ SỐ ${candidate.topicId}` : '--- Chưa bốc thăm ---'}
          </span>
        </div>

        <div className="flex items-baseline justify-between border-b border-sky-600/30 pb-0.5">
          <span className="text-sky-200 text-xs font-semibold uppercase">NGÀY SINH:</span>
          <span className="font-medium text-white">{candidate.dob}</span>
        </div>

        <div className="flex items-baseline justify-between border-b border-sky-600/30 pb-0.5">
          <span className="text-sky-200 text-xs font-semibold uppercase">TÊN ĐĂNG NHẬP:</span>
          <span className="font-mono font-bold text-sky-100">{candidate.username}</span>
        </div>

        <div className="flex items-baseline justify-between">
          <span className="text-sky-200 text-xs font-semibold uppercase">SỐ BÁO DANH:</span>
          <span className="font-mono font-black text-white text-base tracking-wider">{candidate.candidateNumber}</span>
        </div>

        <div className="flex items-baseline justify-between">
          <span className="text-sky-200 text-xs font-semibold uppercase">ĐƠN VỊ:</span>
          <span className="font-bold text-white uppercase">{candidate.unit}</span>
        </div>
      </div>

      {/* Sub-banner specifying Exam Subject and Rules */}
      <div className="bg-[#093c5c] px-4 py-1.5 text-center text-xs font-bold text-sky-100 uppercase tracking-wider border-t border-[#062c44] flex items-center justify-center gap-3">
        <span>{SUBJECT_LABELS[candidate.subject]}</span>
        <span className="text-sky-400">|</span>
        <span>THỜI GIAN: CHUẨN BỊ 5 PHÚT, GHI ÂM BÀI THI 5 PHÚT</span>
      </div>
    </header>
  );
};

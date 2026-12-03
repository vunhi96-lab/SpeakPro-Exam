import React, { useState } from 'react';
import {
  CandidateInfo,
  validateLoginCredentials,
  getCurrentExamYear,
  StudentRecord,
} from '../utils/examRules';
import {
  AlertCircle,
  ChevronRight,
} from 'lucide-react';

interface LoginScreenProps {
  onLogin: (candidate: CandidateInfo) => void;
  onOpenSoundSettings: () => void;
  onOpenGuide: () => void;
  onOpenHistory: () => void;
  students: StudentRecord[];
  onOpenRosterModal: () => void;
  onSelectStudent: (student: StudentRecord) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLogin,
  students,
}) => {
  const currentExamYear = getCurrentExamYear();

  // Active candidate credentials (student enters their assigned username & password)
  const [candidate, setCandidate] = useState<CandidateInfo>({
    fullName: '',
    dob: '01/01/2007',
    candidateNumber: '',
    examYear: currentExamYear,
    unit: 'TP HỒ CHÍ MINH',
    subject: 'TIENG_PHAP',
    username: '',
    topicId: null,
    driveFolderUrl: '',
  });

  const [password, setPassword] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const findStudentByInput = (value: string) => {
    const cleanUpper = value.trim().toUpperCase();
    if (!cleanUpper) return undefined;
    return students.find(
      (s) =>
        `${s.candidateNumber}${currentExamYear}`.toUpperCase() === cleanUpper ||
        s.candidateNumber.toUpperCase() === cleanUpper
    );
  };

  const handleUsernameChange = (value: string) => {
    const cleanUpper = value.trim().toUpperCase();
    const found = findStudentByInput(value);

    if (found) {
      setCandidate({
        fullName: found.fullName,
        dob: found.dob,
        candidateNumber: found.candidateNumber,
        examYear: currentExamYear,
        unit: found.unit,
        subject: found.subject,
        username: value,
        topicId: null,
        driveFolderUrl: found.driveFolderUrl || '',
      });
      setErrorMessage('');
    } else {
      let inferredSbd = cleanUpper;
      if (cleanUpper.endsWith(String(currentExamYear))) {
        inferredSbd = cleanUpper.slice(0, -String(currentExamYear).length);
      }
      setCandidate((prev) => ({
        ...prev,
        username: value,
        candidateNumber: inferredSbd,
        fullName: inferredSbd ? `Thí sinh ${inferredSbd}` : '',
      }));
      setErrorMessage('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateLoginCredentials(candidate.username, password);
    if (!validation.isValid) {
      setErrorMessage(validation.error || 'Thông tin đăng nhập không hợp lệ');
      return;
    }

    const found = findStudentByInput(candidate.username);
    if (students.length > 0) {
      if (!found) {
        setErrorMessage('Tên truy cập không có trong danh sách thí sinh dự thi. Vui lòng kiểm tra lại.');
        return;
      }
      if (found.password && password.trim() !== found.password.trim()) {
        setErrorMessage('Mật khẩu không chính xác. Vui lòng kiểm tra lại mật khẩu được cấp phát.');
        return;
      }
      onLogin({
        fullName: found.fullName,
        dob: found.dob,
        candidateNumber: found.candidateNumber,
        examYear: currentExamYear,
        unit: found.unit,
        subject: found.subject,
        username: `${found.candidateNumber}${currentExamYear}`,
        topicId: null,
        driveFolderUrl: found.driveFolderUrl || '',
      });
      return;
    }

    onLogin(candidate);
  };

  return (
    <div className="w-full min-h-[calc(100vh-45px)] bg-[#0288d1] flex flex-col items-center justify-between p-4 relative font-sans text-slate-800">
      {/* Main Container */}
      <div className="w-full max-w-2xl flex flex-col items-center my-auto py-4">
        {/* National Emblem & Official Title Section */}
        <div className="flex flex-col items-center text-center text-white mb-6">
          {/* Vietnam National Emblem SVG */}
          <div className="w-20 h-20 mb-3 drop-shadow-md">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {/* Circular red background with gold border */}
              <circle cx="50" cy="50" r="48" fill="#d32f2f" stroke="#ffeb3b" strokeWidth="2.5" />
              {/* Golden Gear wheel at bottom */}
              <circle cx="50" cy="72" r="14" fill="#ffb300" stroke="#b71c1c" strokeWidth="1" />
              <circle cx="50" cy="72" r="6" fill="#d32f2f" />
              {/* Golden Star in center */}
              <polygon
                points="50,22 55,37 70,37 58,47 62,62 50,52 38,62 42,47 30,37 45,37"
                fill="#ffeb3b"
                stroke="#f57f17"
                strokeWidth="1"
              />
              {/* Rice ears (Bông lúa) curved left & right */}
              <path
                d="M 22 70 C 18 50, 24 35, 42 22 C 34 32, 28 48, 30 70 Z"
                fill="#ffd54f"
                opacity="0.9"
              />
              <path
                d="M 78 70 C 82 50, 76 35, 58 22 C 66 32, 72 48, 70 70 Z"
                fill="#ffd54f"
                opacity="0.9"
              />
              {/* Ribbon banner */}
              <rect x="25" y="78" width="50" height="9" rx="2" fill="#b71c1c" stroke="#ffeb3b" strokeWidth="0.8" />
              <text x="50" y="85" textAnchor="middle" fill="#ffeb3b" fontSize="6.5" fontWeight="bold" fontFamily="sans-serif">
                VIỆT NAM
              </text>
            </svg>
          </div>

          <h2 className="text-xl md:text-2xl font-bold tracking-wider uppercase drop-shadow-sm">
            BỘ GIÁO DỤC VÀ ĐÀO TẠO
          </h2>

          {/* Clean title without border box, year dynamically updated in real time */}
          <h1 className="mt-2 text-lg md:text-xl font-extrabold tracking-wide uppercase text-white drop-shadow-md">
            KỲ THI CHỌN HỌC SINH GIỎI QUỐC GIA NĂM {currentExamYear}
          </h1>

          <p className="mt-2 text-sm md:text-base font-bold text-sky-100 uppercase tracking-wider">
            PHẦN THI NÓI TIẾNG PHÁP
          </p>
        </div>

        {/* Authentic Login Card matching Ministry Illustration Fig 01 */}
        <div className="w-full max-w-lg bg-[#0d4f7c] border border-sky-300/40 rounded-sm shadow-2xl p-6 text-white relative">
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-2 bg-rose-500/20 border border-rose-400 text-rose-200 text-xs rounded flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Field 1: TÊN TRUY CẬP */}
            <div className="flex items-center gap-4">
              <label
                htmlFor="username-input"
                className="w-32 text-right text-xs md:text-sm font-bold tracking-wider uppercase text-white shrink-0"
              >
                TÊN TRUY CẬP
              </label>
              <input
                id="username-input"
                type="text"
                value={candidate.username}
                onChange={(e) => handleUsernameChange(e.target.value)}
                placeholder={`Ví dụ: HCM001${currentExamYear}`}
                className="flex-1 px-3 py-2 bg-white text-slate-950 font-mono font-bold text-sm rounded-none border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-sky-400 shadow-inner"
              />
            </div>

            {/* Field 2: MẬT KHẨU */}
            <div className="flex items-center gap-4">
              <label
                htmlFor="password-input"
                className="w-32 text-right text-xs md:text-sm font-bold tracking-wider uppercase text-white shrink-0"
              >
                MẬT KHẨU
              </label>
              <input
                id="password-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="10 chữ số cấp phát"
                className="flex-1 px-3 py-2 bg-white text-slate-950 font-mono text-sm rounded-none border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-sky-400 shadow-inner"
              />
            </div>

            {/* Buttons matching Fig 01: ĐĂNG NHẬP | THOÁT */}
            <div className="pt-4 flex items-center justify-center gap-4">
              <button
                type="submit"
                className="px-8 py-2 bg-slate-100 hover:bg-white active:bg-slate-200 text-slate-900 font-bold text-sm tracking-wide uppercase rounded-none border border-slate-400 shadow-md active:translate-y-0.5 transition flex items-center gap-1 cursor-pointer"
              >
                <span>ĐĂNG NHẬP</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (confirm('Bạn có chắc chắn muốn thoát phòng thi nói?')) {
                    window.location.reload();
                  }
                }}
                className="px-8 py-2 bg-slate-100 hover:bg-white active:bg-slate-200 text-slate-900 font-bold text-sm tracking-wide uppercase rounded-none border border-slate-400 shadow-md active:translate-y-0.5 transition cursor-pointer"
              >
                THOÁT
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Footer Info */}
      <footer className="w-full text-center text-xs text-white/80 py-2">
        Hệ thống phòng thi nói theo chuẩn Cục Quản lý chất lượng - Bộ Giáo dục và Đào tạo.
      </footer>
    </div>
  );
};

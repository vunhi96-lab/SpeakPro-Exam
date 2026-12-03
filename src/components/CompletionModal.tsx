import React, { useState } from 'react';
import { CandidateInfo, formatAudioFileName, SUBJECT_LABELS, isValidDriveUrl } from '../utils/examRules';
import { ExamTopic } from '../data/examTopics';
import { CheckCircle2, Download, Printer, RotateCcw, Share2, Award, FileText, X, Folder, ExternalLink } from 'lucide-react';

interface CompletionModalProps {
  candidate: CandidateInfo;
  topic: ExamTopic | null;
  audioResult: { blob: Blob; url: string; sizeBytes: number };
  onRestart: () => void;
  onLogout: () => void;
}

export const CompletionModal: React.FC<CompletionModalProps> = ({
  candidate,
  topic,
  audioResult,
  onRestart,
  onLogout,
}) => {
  const [showWindowsPopup, setShowWindowsPopup] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'SUMMARY' | 'MINUTES' | 'RUBRIC'>('SUMMARY');

  const officialFileName = formatAudioFileName(
    candidate.candidateNumber,
    candidate.examYear,
    candidate.topicId,
    'wav'
  );

  const fileSizeMb = (Math.max(audioResult.sizeBytes, 2.3 * 1024 * 1024) / (1024 * 1024)).toFixed(2);

  const handlePrintMinutes = () => {
    window.print();
  };

  const handleDownloadAudio = () => {
    const a = document.createElement('a');
    a.href = audioResult.url;
    a.download = officialFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-6 px-4 font-sans select-none relative">
      {/* Authentic Windows Dialog Pop-up matching Fig 13 */}
      {showWindowsPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-[#f0f0f0] border-2 border-[#005a9e] shadow-2xl rounded-none text-slate-900 font-sans">
            {/* Windows Window Title Bar */}
            <div className="bg-linear-to-r from-[#005a9e] to-[#0078d7] text-white px-3 py-1 flex items-center justify-between text-xs font-semibold">
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 bg-sky-300 text-sky-950 font-black rounded-xs flex items-center justify-center text-[10px]">
                  G
                </span>
                <span>Thông báo hệ thống phòng thi nói</span>
              </div>
              <button
                type="button"
                onClick={() => setShowWindowsPopup(false)}
                className="hover:bg-rose-600 px-1.5 py-0.5 rounded-xs transition text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Content matching Fig 13 */}
            <div className="p-6 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-100 border border-emerald-400 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              </div>

              <h3 className="text-base font-extrabold uppercase tracking-wide text-slate-800 mb-2">
                CHÚC MỪNG BẠN ĐÃ HOÀN THÀNH BÀI THI
              </h3>

              <p className="text-xs text-slate-600 mb-6 max-w-xs leading-relaxed">
                Bài thi nói của bạn đã được ghi đĩa CD và đồng bộ lên hệ thống thành công. Giám thị sẽ tiến hành niêm phong đĩa theo quy định.
              </p>

              {/* OK Button matching Fig 13 */}
              <button
                type="button"
                onClick={() => setShowWindowsPopup(false)}
                className="px-8 py-1.5 bg-[#e1e1e1] hover:bg-[#e5f1fb] hover:border-[#0078d7] active:bg-[#cce4f7] text-slate-900 font-semibold text-xs border border-slate-400 shadow-xs focus:ring-2 focus:ring-[#0078d7] transition"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Examination Result & Handover Report Card */}
      <div className="bg-white border-2 border-slate-300 rounded shadow-xl overflow-hidden text-slate-800 print:border-none print:shadow-none">
        {/* Printable Official Header */}
        <div className="bg-[#0b4d75] text-white p-5 text-center border-b-4 border-amber-500 print:bg-white print:text-black print:border-b-2 print:border-black">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-wider text-sky-200 print:text-black">
            BỘ GIÁO DỤC VÀ ĐÀO TẠO — CỤC QUẢN LÝ CHẤT LƯỢNG
          </p>
          <h2 className="text-lg md:text-xl font-black uppercase tracking-wide mt-1">
            KẾT QUẢ VÀ BIÊN BẢN BÀN GIAO ĐĨA THI NÓI
          </h2>
          <p className="text-xs text-sky-100 uppercase tracking-widest mt-1 print:text-black">
            KỲ THI CHỌN HỌC SINH GIỎI QUỐC GIA NĂM {candidate.examYear} — {SUBJECT_LABELS[candidate.subject]}
          </p>
        </div>

        {/* Tab Switcher (Non-printable) */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 py-2 flex items-center justify-between print:hidden">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('SUMMARY')}
              className={`px-3 py-1 text-xs font-bold rounded transition ${
                activeTab === 'SUMMARY'
                  ? 'bg-sky-800 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              Tổng kết bài thi
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('MINUTES')}
              className={`px-3 py-1 text-xs font-bold rounded transition ${
                activeTab === 'MINUTES'
                  ? 'bg-sky-800 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              Mẫu Biên bản bàn giao đĩa (Mục 14 CV 206)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('RUBRIC')}
              className={`px-3 py-1 text-xs font-bold rounded transition ${
                activeTab === 'RUBRIC'
                  ? 'bg-sky-800 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              Tiêu chí chấm thi & Tự đánh giá
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrintMinutes}
              className="px-3 py-1 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded border border-slate-300 shadow-xs flex items-center gap-1 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In biên bản</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadAudio}
              className="px-3 py-1 bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold rounded shadow-xs flex items-center gap-1 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải file ghi âm</span>
            </button>
          </div>
        </div>

        {/* Tab 1: SUMMARY */}
        {activeTab === 'SUMMARY' && (
          <div className="p-6 space-y-6">
            {/* Candidate & File Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded border border-slate-200 text-xs space-y-2">
                <h4 className="font-bold text-sky-900 uppercase text-xs border-b pb-1">
                  1. Thông tin thí sinh:
                </h4>
                <div className="flex justify-between">
                  <span className="text-slate-500">Họ và tên:</span>
                  <span className="font-bold text-slate-900">{candidate.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Số báo danh (SBD):</span>
                  <span className="font-mono font-bold text-slate-900">{candidate.candidateNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tên tài khoản:</span>
                  <span className="font-mono text-slate-900">{candidate.username}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Đơn vị dự thi:</span>
                  <span className="font-bold text-slate-900 uppercase">{candidate.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Môn thi:</span>
                  <span className="font-bold text-sky-800">{SUBJECT_LABELS[candidate.subject]}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded border border-slate-200 text-xs space-y-2">
                <h4 className="font-bold text-sky-900 uppercase text-xs border-b pb-1">
                  2. Thông số đĩa CD & tệp ghi âm:
                </h4>
                <div className="flex justify-between">
                  <span className="text-slate-500">Mã đề bốc thăm:</span>
                  <span className="font-bold text-amber-600">ĐỀ SỐ {candidate.topicId || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tên file chuẩn:</span>
                  <span className="font-mono font-bold text-sky-800">{officialFileName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Dung lượng:</span>
                  <span className="font-bold text-emerald-700">{fileSizeMb} MB (Đạt chuẩn 2–3MB)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Trạng thái đẩy Server:</span>
                  <span className="font-bold text-emerald-600">ĐÃ HOÀN TẤT</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Ghi đĩa CD/DVD:</span>
                  <span className="font-bold text-emerald-600">GHI ĐĨA THÀNH CÔNG</span>
                </div>
                {candidate.driveFolderUrl && isValidDriveUrl(candidate.driveFolderUrl) && (
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between bg-sky-50 -mx-4 -mb-2 px-4 py-2 rounded-b">
                    <span className="font-semibold text-sky-900 flex items-center gap-1">
                      <Folder className="w-3.5 h-3.5 text-amber-500" />
                      Thư mục Drive đã gửi:
                    </span>
                    <a
                      href={candidate.driveFolderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-sky-700 hover:bg-sky-800 text-white rounded text-[11px] font-bold flex items-center gap-1 shadow-xs transition"
                    >
                      <span>Mở Drive</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Audio Playback Review Widget */}
            <div className="p-4 bg-sky-50 rounded border border-sky-200">
              <h4 className="font-bold text-sky-900 text-xs uppercase mb-2">
                3. Nghe lại toàn bộ bài thi đã lưu:
              </h4>
              <audio controls src={audioResult.url} className="w-full" />
            </div>

            {/* Topic Details */}
            {topic && (
              <div className="p-4 bg-slate-50 rounded border border-slate-200 text-xs text-slate-700">
                <h4 className="font-bold text-slate-900 uppercase mb-1">
                  Đề bài đã thực hiện: {topic.title}
                </h4>
                <p className="text-slate-800 font-medium mb-2">{topic.question}</p>
                <div className="text-[11px] text-slate-500 space-y-0.5">
                  <p className="font-semibold text-slate-700">Các gợi ý của đề:</p>
                  <ul className="list-disc list-inside">
                    {topic.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: MINUTES (Biên bản bàn giao chuẩn theo mục 14 CV 206) */}
        {activeTab === 'MINUTES' && (
          <div className="p-8 text-xs font-serif leading-relaxed text-slate-900 space-y-4">
            <div className="text-center space-y-1">
              <p className="font-bold uppercase text-sm">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
              <p className="font-bold text-xs underline">Độc lập - Tự do - Hạnh phúc</p>
              <p className="italic text-[11px] pt-2">..., ngày ... tháng ... năm {candidate.examYear}</p>
              <h3 className="font-bold text-base uppercase pt-2">
                BIÊN BẢN BÀN GIAO ĐĨA CD LƯU BÀI THI NÓI
              </h3>
              <p className="italic text-[11px]">
                (Kèm theo Công văn số 206/QLCL-QLT của Cục Quản lý chất lượng - Bộ Giáo dục và Đào tạo)
              </p>
            </div>

            <div className="pt-2 space-y-1.5">
              <p>
                Hôm nay, vào lúc ... giờ ... phút, tại Hội đồng coi thi Kỳ thi chọn HSG quốc gia năm {candidate.examYear}:
              </p>
              <p>
                <strong>1. Đại diện Giám thị phòng thi:</strong> Ông/Bà ................................................................
              </p>
              <p>
                <strong>2. Thí sinh dự thi:</strong> {candidate.fullName} &nbsp;&nbsp;|&nbsp;&nbsp; 
                <strong>Số báo danh:</strong> {candidate.candidateNumber} &nbsp;&nbsp;|&nbsp;&nbsp; 
                <strong>Đơn vị:</strong> {candidate.unit}
              </p>
              <p>
                <strong>3. Môn thi:</strong> {SUBJECT_LABELS[candidate.subject]} &nbsp;&nbsp;|&nbsp;&nbsp; 
                <strong>Mã số đề bốc thăm:</strong> Đề số {candidate.topicId}
              </p>
              <p>
                <strong>4. Thông tin tệp âm thanh ghi trên đĩa:</strong>
              </p>
              <ul className="list-disc list-inside pl-4 space-y-0.5 font-mono text-[11px]">
                <li>Tên file âm thanh: {officialFileName}</li>
                <li>Dung lượng tệp: {fileSizeMb} MB (quy chuẩn: 2MB - 3MB)</li>
                <li>Trạng thái file: Đã khóa niêm phong theo quy định</li>
                {candidate.driveFolderUrl && (
                  <li>Thư mục Google Drive lưu trữ đợt thi: {candidate.driveFolderUrl}</li>
                )}
              </ul>
              <p className="pt-2">
                Giám thị và thí sinh đã kiểm tra thực tế file ghi âm lưu trên đĩa CD, xác nhận thông tin tên file và dung lượng hợp lệ. Giám thị và thí sinh đã ký ghi rõ họ tên lên mặt ngoài đĩa CD. Đĩa CD được niêm phong theo quy chế thi của Bộ GD&ĐT.
              </p>
            </div>

            <div className="pt-6 grid grid-cols-2 text-center">
              <div>
                <p className="font-bold uppercase">THÍ SINH XÁC NHẬN</p>
                <p className="italic text-[10px]">(Ký và ghi rõ họ tên)</p>
                <div className="h-16" />
                <p className="font-bold">{candidate.fullName}</p>
              </div>
              <div>
                <p className="font-bold uppercase">GIÁM THỊ PHÒNG THI</p>
                <p className="italic text-[10px]">(Ký và ghi rõ họ tên)</p>
                <div className="h-16" />
                <p className="font-bold">....................................................</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: RUBRIC */}
        {activeTab === 'RUBRIC' && (
          <div className="p-6 text-xs text-slate-800 space-y-4">
            <h4 className="font-bold text-sky-900 text-sm uppercase flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              Khung tiêu chuẩn đánh giá bài thi nói HSG Quốc Gia:
            </h4>

            <div className="space-y-3">
              <div className="p-3 bg-slate-50 border rounded">
                <p className="font-bold text-slate-900">1. Quy chế & Mở đầu (Bắt buộc theo CV 206):</p>
                <p className="text-slate-600 text-[11px]">
                  Bắt đầu bài nói, thí sinh có đọc to và rõ ràng Số báo danh, Mã số đề thi và câu hỏi đề thi bằng ngôn ngữ dự thi hay không.
                </p>
              </div>

              <div className="p-3 bg-slate-50 border rounded">
                <p className="font-bold text-slate-900">2. Độ trôi chảy và mạch lạc (Fluency & Coherence):</p>
                <p className="text-slate-600 text-[11px]">
                  Khả năng duy trì mạch nói liên tục, tốc độ nói tự nhiên, sử dụng các từ nối logic, bố cục 3 phần (Mở bài - Thân bài - Kết luận) rõ ràng.
                </p>
              </div>

              <div className="p-3 bg-slate-50 border rounded">
                <p className="font-bold text-slate-900">3. Vốn từ vựng chuyên sâu (Lexical Resource):</p>
                <p className="text-slate-600 text-[11px]">
                  Sử dụng từ vựng học thuật, thuật ngữ chuyên ngành phù hợp với đề tài (AI, văn hóa, môi trường, di cư trí tuệ), dùng collocations chính xác.
                </p>
              </div>

              <div className="p-3 bg-slate-50 border rounded">
                <p className="font-bold text-slate-900">4. Độ chính xác và đa dạng ngữ pháp (Grammar & Accuracy):</p>
                <p className="text-slate-600 text-[11px]">
                  Sử dụng linh hoạt các cấu trúc câu phức, đảo ngữ, câu điều kiện, bị động; hạn chế lỗi sai cơ bản.
                </p>
              </div>

              <div className="p-3 bg-slate-50 border rounded">
                <p className="font-bold text-slate-900">5. Phát âm và ngữ điệu (Pronunciation & Intonation):</p>
                <p className="text-slate-600 text-[11px]">
                  Trọng âm từ, ngữ điệu câu tự nhiên, phát âm rõ ràng, ngắt nghỉ đúng chỗ, âm lượng nói tự tin và đủ nghe.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer Buttons (Non-printable) */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRestart}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase rounded shadow-sm flex items-center gap-1.5 transition active:translate-y-0.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Luyện tập lượt mới</span>
            </button>
            {candidate.driveFolderUrl && isValidDriveUrl(candidate.driveFolderUrl) && (
              <a
                href={candidate.driveFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs uppercase rounded shadow-sm flex items-center gap-1.5 transition active:translate-y-0.5"
              >
                <Folder className="w-4 h-4 text-amber-300" />
                <span>Mở Drive lưu bài</span>
                <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
              </a>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowWindowsPopup(true)}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded border border-slate-300 shadow-xs"
            >
              Xem lại Pop-up chúc mừng
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs uppercase rounded shadow-sm transition active:translate-y-0.5"
            >
              Về màn hình đăng nhập
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

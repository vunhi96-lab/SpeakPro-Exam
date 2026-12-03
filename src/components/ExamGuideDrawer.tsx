import React from 'react';
import { BookOpen, X, AlertTriangle, CheckCircle, ShieldCheck, HelpCircle } from 'lucide-react';

interface ExamGuideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExamGuideDrawer: React.FC<ExamGuideDrawerProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-fadeIn font-sans">
      <div className="w-full max-w-3xl max-h-[90vh] bg-white rounded shadow-2xl overflow-hidden flex flex-col text-slate-800">
        {/* Header */}
        <div className="bg-[#0b4d75] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-300" />
            <h3 className="font-bold text-base uppercase">
              Cẩm nang Quy chế Thi Nói HSG Quốc Gia (Công văn 206/QLCL-QLT)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white hover:text-amber-200 p-1 rounded transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs leading-relaxed">
          {/* Key Checklist for Candidates */}
          <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded">
            <h4 className="font-bold text-amber-900 text-sm uppercase flex items-center gap-1.5 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              6 Nguyên tắc sống còn thí sinh cần nhớ trong phòng thi
            </h4>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-800 font-medium">
              <li>
                <strong>Đọc mã số đề thi và câu hỏi đầu tiên:</strong> Khi bắt đầu ghi âm, TS <strong>bắt buộc phải đọc mã số đề thi và câu hỏi đề thi bằng ngôn ngữ dự thi</strong> trước khi trình bày phần trả lời.
              </li>
              <li>
                <strong>Thời gian chuẩn bị (05 phút):</strong> Dùng giấy nháp do giám thị phát để ghi từ khóa. Khi còn 15 giây cuối, hệ thống sẽ cảnh báo âm thanh và nhấp nháy đỏ.
              </li>
              <li>
                <strong>Thời gian ghi âm (05 phút):</strong> Hệ thống sẽ tự động bắt đầu thu âm ngay khi hết 5 phút chuẩn bị và tự động ngắt khi hết 5 phút ghi âm.
              </li>
              <li>
                <strong>Kiểm tra Mic 12s cẩn thận:</strong> Phải nhấn &quot;NGHE LẠI&quot; để nghe rõ giọng mình. Nếu mic rè hoặc không nghe được tiếng, nhấn &quot;ĐĂNG XUẤT&quot; báo Giám thị đổi máy vi tính ngay.
              </li>
              <li>
                <strong>Thao tác nộp bài chuẩn 3 bước:</strong>
                <span className="block pl-4 mt-0.5 text-slate-700">
                  Bước 1: Nhấn &quot;CHUYỂN BÀI LÊN SERVER&quot; &rarr; Bước 2: Nhấn &quot;GHI FILE RA ĐĨA CD&quot; &rarr; Bước 3: Nhấn &quot;NỘP BÀI&quot;.
                </span>
              </li>
              <li>
                <strong>Ký xác nhận đĩa CD:</strong> Kiểm tra tên file ghi âm trên đĩa dạng <code>SốbáodanhNămthi_Mãsốđềthi</code>, dung lượng 2–3MB, sau đó ký xác nhận ghi rõ SBD và Họ tên lên mặt đĩa.
              </li>
            </ol>
          </div>

          {/* Official 14-Step Procedure from Phụ lục 3 */}
          <div>
            <h4 className="font-bold text-sky-950 text-sm uppercase border-b-2 border-sky-800 pb-1 mb-3">
              Quy trình 14 bước thực hiện phần thi nói (Phụ lục 3)
            </h4>

            <div className="border border-slate-200 rounded overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-sky-900 text-white text-[11px] uppercase">
                    <th className="p-2 border border-sky-800 w-10 text-center">TT</th>
                    <th className="p-2 border border-sky-800 w-1/2">Đối với Giám thị</th>
                    <th className="p-2 border border-sky-800 w-1/2">Đối với Thí sinh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-[11px]">
                  <tr className="bg-white">
                    <td className="p-2 text-center font-bold">1</td>
                    <td className="p-2">Gọi TS vào phòng thi, phát giấy nháp, đĩa CD mới cho TS</td>
                    <td className="p-2 font-medium">Vào phòng thi, nhận giấy nháp, đĩa CD mới từ giám thị</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2 text-center font-bold">2</td>
                    <td className="p-2">Cung cấp tài khoản, mật khẩu; hướng dẫn TS cho đĩa CD vào ổ</td>
                    <td className="p-2 font-medium">Nhận tài khoản, mật khẩu và cho đĩa CD vào ổ ghi</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2 text-center font-bold">3</td>
                    <td className="p-2">Hướng dẫn TS đăng nhập</td>
                    <td className="p-2 font-medium">Đăng nhập vào hệ thống phần mềm</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2 text-center font-bold">4</td>
                    <td className="p-2">Hướng dẫn TS ghi âm thử MIC</td>
                    <td className="p-2 font-medium">Kiểm tra thông tin cá nhân và thu âm thử 12 giây, nghe lại âm thanh</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2 text-center font-bold">5</td>
                    <td className="p-2">Quan sát màn hình TS bắt thăm đề thi</td>
                    <td className="p-2 font-medium">Nhấn nút &quot;BẮT THĂM ĐỀ THI&quot; (ngẫu nhiên 1 trong 10 mã đề)</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2 text-center font-bold">6</td>
                    <td className="p-2">Phát đề thi giấy theo mã đề bốc thăm được, yêu cầu TS nhấn &quot;VÀO THI&quot;</td>
                    <td className="p-2 font-medium">Nhận đề thi và ngay lập tức nhấn &quot;VÀO THI&quot; (tối đa sau 60s tự chuyển)</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2 text-center font-bold">7</td>
                    <td className="p-2">Nhắc TS khi chuẩn bị còn 1 phút, khi còn 15 giây</td>
                    <td className="p-2 font-medium">Có 05 phút chuẩn bị bài</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2 text-center font-bold">8-9</td>
                    <td className="p-2">Quan sát TS và màn hình TS</td>
                    <td className="p-2 font-medium">Có 05 phút ghi âm câu trả lời. Bắt đầu, đọc mã đề và câu hỏi bằng ngôn ngữ thi</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2 text-center font-bold">10</td>
                    <td className="p-2">Quan sát TS và màn hình TS</td>
                    <td className="p-2 font-medium">Hệ thống tự dừng ghi âm. TS nhấn &quot;NGHE LẠI&quot; để kiểm tra rồi &quot;DỪNG NGHE&quot;</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2 text-center font-bold">11</td>
                    <td className="p-2">Quan sát TS và màn hình TS</td>
                    <td className="p-2 font-medium">Nhấn &quot;CHUYỂN BÀI LÊN SERVER&quot; &rarr; thông báo hoàn tất</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2 text-center font-bold">12</td>
                    <td className="p-2">Hướng dẫn TS ghi file ra đĩa CD</td>
                    <td className="p-2 font-medium">Nhấn &quot;GHI FILE RA ĐĨA CD&quot; &rarr; thông báo &quot;GHI ĐĨA THÀNH CÔNG&quot;</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2 text-center font-bold">13</td>
                    <td className="p-2">Hướng dẫn TS nộp bài</td>
                    <td className="p-2 font-medium">Nhấn &quot;NỘP BÀI&quot; và xác nhận thông báo chúc mừng hoàn thành</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2 text-center font-bold">14</td>
                    <td className="p-2">Kiểm tra đĩa CD: file dung lượng 2-3MB, tên SốbáodanhNămthi_Mãsốđềthi</td>
                    <td className="p-2 font-medium">Ký xác nhận, ghi rõ họ tên và SBD lên mặt đĩa CD trước khi niêm phong</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 p-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-sky-800 hover:bg-sky-900 text-white font-bold rounded text-xs transition"
          >
            Đóng cẩm nang
          </button>
        </div>
      </div>
    </div>
  );
};

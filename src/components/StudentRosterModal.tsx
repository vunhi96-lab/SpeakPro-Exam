import React, { useState } from 'react';
import {
  StudentRecord,
  ExamSubject,
  SUBJECT_LABELS,
  getCurrentExamYear,
  getDefaultStudentRoster,
  CandidateInfo,
} from '../utils/examRules';
import {
  Users,
  UserPlus,
  FileSpreadsheet,
  Trash2,
  Edit2,
  Check,
  X,
  Search,
  Download,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Shield,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';

interface StudentRosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: StudentRecord[];
  onUpdateStudents: (students: StudentRecord[]) => void;
  onSelectStudentForExam: (student: StudentRecord) => void;
}

export const StudentRosterModal: React.FC<StudentRosterModalProps> = ({
  isOpen,
  onClose,
  students,
  onUpdateStudents,
  onSelectStudentForExam,
}) => {
  const [activeTab, setActiveTab] = useState<'LIST' | 'ADD' | 'IMPORT'>('LIST');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Single Add / Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formSbd, setFormSbd] = useState<string>('');
  const [formName, setFormName] = useState<string>('');
  const [formDob, setFormDob] = useState<string>('15/08/2007');
  const [formUnit, setFormUnit] = useState<string>('TP HỒ CHÍ MINH');
  const [formSubject, setFormSubject] = useState<ExamSubject>('TIENG_PHAP');
  const [formPassword, setFormPassword] = useState<string>('9823410528');
  const [formDriveUrl, setFormDriveUrl] = useState<string>('');
  const [formNotes, setFormNotes] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  // Bulk import state
  const [importText, setImportText] = useState<string>('');
  const [importMode, setImportMode] = useState<'APPEND' | 'REPLACE'>('APPEND');
  const [importFeedback, setImportFeedback] = useState<{ count: number; error?: string } | null>(null);

  if (!isOpen) return null;

  const currentYear = getCurrentExamYear();

  const handleGenerateRandomPassword = () => {
    const randomPass = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    setFormPassword(randomPass);
  };

  const startEdit = (student: StudentRecord) => {
    setEditingId(student.id);
    setFormSbd(student.candidateNumber);
    setFormName(student.fullName);
    setFormDob(student.dob);
    setFormUnit(student.unit);
    setFormSubject(student.subject);
    setFormPassword(student.password || '9823410528');
    setFormDriveUrl(student.driveFolderUrl || '');
    setFormNotes(student.notes || '');
    setFormError('');
    setActiveTab('ADD');
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSbd.trim()) {
      setFormError('Vui lòng nhập Số báo danh (SBD).');
      return;
    }
    if (!formName.trim()) {
      setFormError('Vui lòng nhập Họ và tên thí sinh.');
      return;
    }

    const cleanSbd = formSbd.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

    if (editingId) {
      // Update
      const updated = students.map((s) =>
        s.id === editingId
          ? {
              ...s,
              candidateNumber: cleanSbd,
              fullName: formName.trim(),
              dob: formDob.trim(),
              unit: formUnit.trim().toUpperCase(),
              subject: formSubject,
              password: formPassword.trim() || '9823410528',
              driveFolderUrl: formDriveUrl.trim() || undefined,
              notes: formNotes.trim() || undefined,
            }
          : s
      );
      onUpdateStudents(updated);
    } else {
      // Create new
      const newRecord: StudentRecord = {
        id: `stu-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        candidateNumber: cleanSbd,
        fullName: formName.trim(),
        dob: formDob.trim(),
        unit: formUnit.trim().toUpperCase(),
        subject: formSubject,
        password: formPassword.trim() || '9823410528',
        driveFolderUrl: formDriveUrl.trim() || undefined,
        notes: formNotes.trim() || undefined,
      };
      onUpdateStudents([newRecord, ...students]);
    }

    // Reset and go to list
    setEditingId(null);
    setFormSbd('');
    setFormName('');
    setFormError('');
    setActiveTab('LIST');
  };

  const handleDeleteStudent = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa học sinh này khỏi danh sách?')) {
      onUpdateStudents(students.filter((s) => s.id !== id));
    }
  };

  const handleResetToDefault = () => {
    if (confirm('Khôi phục danh sách học sinh mẫu theo minh họa của Bộ GD&ĐT? (Các thay đổi hiện tại sẽ được thay thế)')) {
      onUpdateStudents(getDefaultStudentRoster(currentYear));
      setActiveTab('LIST');
    }
  };

  const handleClearAll = () => {
    if (confirm('Bạn có chắc muốn xóa toàn bộ danh sách học sinh?')) {
      onUpdateStudents([]);
    }
  };

  const handleProcessBulkImport = () => {
    if (!importText.trim()) {
      setImportFeedback({ count: 0, error: 'Vui lòng dán dữ liệu danh sách học sinh vào ô văn bản.' });
      return;
    }

    const lines = importText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const parsedStudents: StudentRecord[] = [];

    lines.forEach((line, index) => {
      // Skip header lines if user pasted headers
      const lower = line.toLowerCase();
      if (index === 0 && (lower.includes('họ và tên') || lower.includes('số báo danh') || lower.includes('sbd'))) {
        return;
      }

      // Try splitting by Tab (\t), semicolon (;), comma (,), or pipe (|)
      let parts: string[] = [];
      if (line.includes('\t')) {
        parts = line.split('\t');
      } else if (line.includes('|')) {
        parts = line.split('|');
      } else if (line.includes(';')) {
        parts = line.split(';');
      } else {
        parts = line.split(',');
      }

      parts = parts.map((p) => p.trim());

      if (parts.length >= 2) {
        // Supported column structure variants:
        // Format 1: SBD | Họ tên | Ngày sinh | Đơn vị | Môn thi | Mật khẩu
        // Format 2: STT | SBD | Họ tên | Ngày sinh | Đơn vị | Môn thi
        let sbd = '';
        let name = '';
        let dob = '01/01/2007';
        let unit = 'HỌC SINH GIỎI';
        let subject: ExamSubject = 'TIENG_ANH';
        let password = '9823410528';

        if (isNaN(Number(parts[0])) || parts[0].length >= 4) {
          // starts with SBD
          sbd = parts[0];
          name = parts[1] || '';
          if (parts[2]) dob = parts[2];
          if (parts[3]) unit = parts[3];
          if (parts[4]) {
            const rawSub = parts[4].toLowerCase();
            if (rawSub.includes('pháp') || rawSub.includes('french')) subject = 'TIENG_PHAP';
            else if (rawSub.includes('trung') || rawSub.includes('chinese')) subject = 'TIENG_TRUNG';
            else if (rawSub.includes('nga') || rawSub.includes('russian')) subject = 'TIENG_NGA';
            else subject = 'TIENG_ANH';
          }
          if (parts[5]) password = parts[5];
        } else {
          // starts with numeric STT (1, 2, 3...)
          sbd = parts[1] || `SBD${parts[0]}`;
          name = parts[2] || '';
          if (parts[3]) dob = parts[3];
          if (parts[4]) unit = parts[4];
          if (parts[5]) {
            const rawSub = parts[5].toLowerCase();
            if (rawSub.includes('pháp') || rawSub.includes('french')) subject = 'TIENG_PHAP';
            else if (rawSub.includes('trung') || rawSub.includes('chinese')) subject = 'TIENG_TRUNG';
            else if (rawSub.includes('nga') || rawSub.includes('russian')) subject = 'TIENG_NGA';
            else subject = 'TIENG_ANH';
          }
          if (parts[6]) password = parts[6];
        }

        if (sbd && name) {
          parsedStudents.push({
            id: `stu-import-${Date.now()}-${index}`,
            candidateNumber: sbd.toUpperCase().replace(/[^A-Z0-9]/g, ''),
            fullName: name,
            dob: dob || '01/01/2007',
            unit: unit.toUpperCase() || 'HỌC SINH GIỎI',
            subject,
            password: password || '9823410528',
          });
        }
      }
    });

    if (parsedStudents.length === 0) {
      setImportFeedback({
        count: 0,
        error: 'Không nhận diện được học sinh nào. Vui lòng kiểm tra lại định dạng dữ liệu.',
      });
      return;
    }

    if (importMode === 'REPLACE') {
      onUpdateStudents(parsedStudents);
    } else {
      onUpdateStudents([...parsedStudents, ...students]);
    }

    setImportFeedback({ count: parsedStudents.length });
    setTimeout(() => {
      setImportText('');
      setImportFeedback(null);
      setActiveTab('LIST');
    }, 1200);
  };

  const handleExportCSV = () => {
    const headers = 'STT,SoBaoDanh,HoVaTen,NgaySinh,DonVi,MonThi,TenTruyCap,MatKhau\n';
    const rows = students
      .map(
        (s, i) =>
          `${i + 1},"${s.candidateNumber}","${s.fullName}","${s.dob}","${s.unit}","${SUBJECT_LABELS[s.subject]}","${s.candidateNumber}${currentYear}","${s.password || '9823410528'}"`
      )
      .join('\n');

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Danh_sach_thi_sinh_HSGQG_${currentYear}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredStudents = students.filter(
    (s) =>
      s.candidateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.unit.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 md:p-6 animate-fadeIn font-sans">
      <div className="w-full max-w-4xl max-h-[90vh] bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col text-slate-800 border-2 border-sky-600">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#005a9e] to-[#0078d7] text-white px-5 py-3.5 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <Users className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm md:text-base uppercase tracking-wide">
                Quản lý Danh sách Thí sinh Dự thi (Bộ GD&ĐT {currentYear})
              </h3>
              <p className="text-[11px] text-sky-100">
                Nhập danh sách học sinh, quản lý SBD, thông tin và phân quyền vào phòng thi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded-full transition text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-100 border-b border-slate-200 px-5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('LIST');
                setEditingId(null);
              }}
              className={`px-3 py-1.5 font-bold rounded flex items-center gap-1.5 transition ${
                activeTab === 'LIST'
                  ? 'bg-sky-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Danh sách ({students.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('ADD');
                if (!editingId) {
                  setFormSbd('');
                  setFormName('');
                  handleGenerateRandomPassword();
                }
              }}
              className={`px-3 py-1.5 font-bold rounded flex items-center gap-1.5 transition ${
                activeTab === 'ADD'
                  ? 'bg-sky-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{editingId ? 'Chỉnh sửa học sinh' : 'Thêm học sinh mới'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('IMPORT')}
              className={`px-3 py-1.5 font-bold rounded flex items-center gap-1.5 transition ${
                activeTab === 'IMPORT'
                  ? 'bg-sky-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Dán danh sách từ Excel</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={students.length === 0}
              className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded font-semibold text-[11px] flex items-center gap-1 transition disabled:opacity-50"
              title="Xuất file CSV"
            >
              <Download className="w-3 h-3 text-sky-600" />
              <span>Xuất CSV</span>
            </button>

            <button
              type="button"
              onClick={handleResetToDefault}
              className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded font-semibold text-[11px] flex items-center gap-1 transition"
              title="Khôi phục danh sách mẫu theo minh họa của Bộ GD&ĐT"
            >
              <RotateCcw className="w-3 h-3 text-amber-700" />
              <span>Mẫu Bộ GD&ĐT</span>
            </button>
          </div>
        </div>

        {/* Tab 1: LIST */}
        {activeTab === 'LIST' && (
          <div className="p-4 md:p-6 overflow-y-auto flex-1 flex flex-col space-y-3">
            {/* Search and stats bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm theo SBD (HCM001...), Họ tên, Đơn vị..."
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-xs focus:outline-hidden focus:ring-1 focus:ring-sky-500 focus:bg-white"
                />
              </div>

              <div className="text-xs text-slate-600 font-medium">
                Hiển thị: <strong>{filteredStudents.length}</strong> / {students.length} thí sinh
              </div>
            </div>

            {/* Students Table */}
            {filteredStudents.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500 space-y-2">
                <Users className="w-12 h-12 text-slate-300" />
                <p className="font-bold text-sm">Chưa có thí sinh nào trong danh sách.</p>
                <p className="text-xs max-w-sm">
                  Bạn có thể nhấn nút <strong>&quot;Thêm học sinh mới&quot;</strong>, dán danh sách từ Excel hoặc nhấn <strong>&quot;Mẫu Bộ GD&ĐT&quot;</strong> để nạp sẵn dữ liệu minh họa.
                </p>
                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={handleResetToDefault}
                    className="px-4 py-1.5 bg-sky-700 hover:bg-sky-800 text-white rounded font-bold text-xs"
                  >
                    Nạp danh sách mẫu minh họa
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ADD')}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold text-xs"
                  >
                    Thêm thí sinh đầu tiên
                  </button>
                </div>
              </div>
            ) : (
              <div className="border border-slate-200 rounded overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0b4d75] text-white text-[11px] uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3 font-semibold text-center w-12">STT</th>
                      <th className="py-2.5 px-3 font-semibold">Số báo danh (SBD)</th>
                      <th className="py-2.5 px-3 font-semibold">Họ và tên</th>
                      <th className="py-2.5 px-3 font-semibold">Ngày sinh</th>
                      <th className="py-2.5 px-3 font-semibold">Đơn vị dự thi</th>
                      <th className="py-2.5 px-3 font-semibold">Môn thi</th>
                      <th className="py-2.5 px-3 font-semibold">Tên truy cập</th>
                      <th className="py-2.5 px-3 font-semibold text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredStudents.map((s, idx) => (
                      <tr
                        key={s.id}
                        className="hover:bg-sky-50/70 transition group"
                      >
                        <td className="py-2.5 px-3 text-center text-slate-500 font-mono text-[11px]">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-sky-900">
                          <span className="px-1.5 py-0.5 bg-sky-100 text-sky-900 rounded border border-sky-200">
                            {s.candidateNumber}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">
                          {s.fullName}
                          {s.notes && (
                            <span className="block text-[10px] font-normal text-slate-500">
                              {s.notes}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 font-mono text-[11px]">
                          {s.dob}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800 uppercase text-[11px]">
                          {s.unit}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-sky-800 text-[11px]">
                          {SUBJECT_LABELS[s.subject]}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                          {s.candidateNumber}{currentYear}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Fast select to enter exam */}
                            <button
                              type="button"
                              onClick={() => {
                                onSelectStudentForExam(s);
                                onClose();
                              }}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[10px] uppercase flex items-center gap-1 shadow-xs transition"
                              title="Chọn thí sinh này để vào thi"
                            >
                              <span>Vào thi</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </button>

                            {/* Edit */}
                            <button
                              type="button"
                              onClick={() => startEdit(s)}
                              className="p-1 text-slate-600 hover:text-sky-700 rounded hover:bg-slate-100 transition"
                              title="Chỉnh sửa thông tin"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              onClick={() => handleDeleteStudent(s.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 transition"
                              title="Xóa học sinh này"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: ADD / EDIT */}
        {activeTab === 'ADD' && (
          <form onSubmit={handleSaveStudent} className="p-6 overflow-y-auto flex-1 space-y-4">
            <div className="bg-sky-50 border border-sky-200 p-3 rounded text-xs text-sky-900 flex items-center justify-between">
              <span className="font-bold uppercase flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-sky-700" />
                {editingId ? 'Chỉnh sửa thông tin thí sinh' : 'Nhập thông tin thí sinh theo chuẩn minh họa Bộ GD&ĐT'}
              </span>
              <span className="text-[11px] text-sky-700">
                Năm thi: <strong>{currentYear}</strong>
              </span>
            </div>

            {formError && (
              <div className="p-2.5 bg-rose-50 border border-rose-300 text-rose-700 text-xs rounded font-medium">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Field 1: SBD */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  1. Số báo danh (SBD) <span className="text-rose-600">*</span>:
                </label>
                <input
                  type="text"
                  value={formSbd}
                  onChange={(e) => setFormSbd(e.target.value)}
                  placeholder="Ví dụ: HCM001, HCM002..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono font-bold text-slate-900 uppercase focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                  required
                />
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Tên truy cập sẽ tự động là: <strong>{formSbd.trim().toUpperCase() || 'SBD'}{currentYear}</strong>
                </p>
              </div>

              {/* Field 2: Full Name */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  2. Họ và tên thí sinh <span className="text-rose-600">*</span>:
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Duy"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                  required
                />
              </div>

              {/* Field 3: DOB */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  3. Ngày sinh (DD/MM/YYYY):
                </label>
                <input
                  type="text"
                  value={formDob}
                  onChange={(e) => setFormDob(e.target.value)}
                  placeholder="05/10/2007"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono text-slate-900 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                />
              </div>

              {/* Field 4: Unit */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  4. Đơn vị dự thi (Tỉnh / Thành phố / Trường):
                </label>
                <input
                  type="text"
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  placeholder="Ví dụ: AN GIANG hoặc THPT CHUYÊN..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-semibold uppercase text-slate-900 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                />
              </div>

              {/* Field 5: Subject */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  5. Môn thi:
                </label>
                <select
                  value={formSubject}
                  onChange={(e) => setFormSubject(e.target.value as ExamSubject)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-bold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                >
                  <option value="TIENG_ANH">TIẾNG ANH</option>
                  <option value="TIENG_PHAP">TIẾNG PHÁP</option>
                  <option value="TIENG_TRUNG">TIẾNG TRUNG</option>
                  <option value="TIENG_NGA">TIẾNG NGA</option>
                </select>
              </div>

              {/* Field 6: Password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-700 font-bold">
                    6. Mật khẩu 10 chữ số cấp phát:
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateRandomPassword}
                    className="text-[11px] text-sky-700 hover:text-sky-900 font-semibold underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Tạo ngẫu nhiên</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="10 chữ số, ví dụ: 9823410528"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono font-bold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>

            {/* Field 7: Drive URL */}
            <div className="text-xs">
              <label className="block text-slate-700 font-bold mb-1">
                7. Link thư mục Google Drive riêng của thí sinh này (tùy chọn):
              </label>
              <input
                type="text"
                value={formDriveUrl}
                onChange={(e) => setFormDriveUrl(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono text-slate-900 text-xs focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-sky-500"
              />
            </div>

            {/* Field 8: Notes */}
            <div className="text-xs">
              <label className="block text-slate-700 font-bold mb-1">
                8. Ghi chú phòng thi / ca thi:
              </label>
              <input
                type="text"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                placeholder="Ví dụ: Phòng thi 02 - Máy 05 - Ca sáng"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded text-slate-900 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-sky-500"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setActiveTab('LIST');
                }}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded text-xs transition"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded text-xs transition shadow-sm flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{editingId ? 'Lưu thay đổi' : 'Thêm vào danh sách'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: BULK IMPORT */}
        {activeTab === 'IMPORT' && (
          <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs">
            <div className="p-3 bg-amber-50 border border-amber-300 rounded text-amber-900 space-y-1">
              <p className="font-bold uppercase flex items-center gap-1">
                <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                Hướng dẫn dán danh sách thí sinh từ Excel / Bảng tính:
              </p>
              <p className="text-[11px] leading-relaxed">
                Bạn có thể sao chép các hàng từ file Excel và dán trực tiếp vào ô bên dưới. Thứ tự các cột chuẩn:
              </p>
              <p className="font-mono bg-white/80 p-1.5 rounded border border-amber-200 text-[11px] font-bold text-slate-800">
                Số báo danh (SBD) [Tab hoặc Phẩy] Họ và tên [Tab] Ngày sinh [Tab] Đơn vị [Tab] Môn thi [Tab] Mật khẩu
              </p>
              <p className="text-[10px] text-amber-800 italic">
                * Hệ thống cũng hỗ trợ dán có cột STT ở đầu (STT | SBD | Họ tên...).
              </p>
            </div>

            {importFeedback && (
              <div
                className={`p-3 rounded font-medium ${
                  importFeedback.error
                    ? 'bg-rose-50 text-rose-700 border border-rose-300'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                }`}
              >
                {importFeedback.error
                  ? importFeedback.error
                  : `✓ Đã nạp thành công ${importFeedback.count} thí sinh vào danh sách!`}
              </div>
            )}

            <div>
              <label className="block text-slate-700 font-bold mb-1.5">
                Dán dữ liệu bảng tại đây:
              </label>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={9}
                placeholder={`HCM001\tLê Hoàng Nam\t15/08/2007\tTP HỒ CHÍ MINH\tTiếng Pháp\t3104928571\nHCM002\tTrần Nguyễn Minh Thư\t22/04/2007\tTP HỒ CHÍ MINH\tTiếng Pháp\t8291034657\nHCM003\tNguyễn Đặng Bảo Trân\t03/03/2007\tTP HỒ CHÍ MINH\tTiếng Pháp\t9823410528`}
                className="w-full p-3 bg-slate-50 border border-slate-300 rounded font-mono text-xs focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-sky-500 shadow-inner"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === 'APPEND'}
                    onChange={() => setImportMode('APPEND')}
                    className="text-sky-600 focus:ring-sky-400"
                  />
                  <span>Thêm nối tiếp vào danh sách hiện tại</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === 'REPLACE'}
                    onChange={() => setImportMode('REPLACE')}
                    className="text-sky-600 focus:ring-sky-400"
                  />
                  <span>Thay thế toàn bộ danh sách cũ</span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setImportText('')}
                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded"
                >
                  Xóa trắng
                </button>
                <button
                  type="button"
                  onClick={handleProcessBulkImport}
                  className="px-6 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded shadow-xs transition"
                >
                  Xác nhận Nhập danh sách
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="bg-slate-100 px-5 py-3 border-t border-slate-200 flex items-center justify-between text-xs">
          {students.length > 0 ? (
            <button
              type="button"
              onClick={handleClearAll}
              className="text-rose-600 hover:text-rose-800 font-semibold flex items-center gap-1 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa toàn bộ danh sách</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-1.5 bg-sky-800 hover:bg-sky-900 text-white font-bold rounded transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

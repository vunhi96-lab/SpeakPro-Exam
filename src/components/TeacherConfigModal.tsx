import React, { useEffect, useState } from 'react';
import { ExamTopic, getStoredTopics, saveStoredTopics, resetStoredTopics } from '../data/examTopics';
import {
  StudentRecord,
  ExamSubject,
  SUBJECT_LABELS,
  getDefaultStudentRoster,
  getCurrentExamYear,
} from '../utils/examRules';
import {
  X,
  BookOpen,
  Folder,
  Users,
  Plus,
  Trash2,
  Edit2,
  Check,
  RotateCcw,
  ExternalLink,
  Download,
  FileText,
  Save,
  UserPlus,
  FileSpreadsheet,
  Sparkles,
  Search,
  AlertCircle,
  LogOut,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  initDriveAuth,
  googleSignIn,
  googleSignOut,
  getDriveAccessToken,
  getCurrentDriveUser,
  verifyDriveFolderAccess,
  DriveFolderCheckResult,
} from '../utils/googleDrive';
import { GoogleSignInButton } from './GoogleSignInButton';

interface TeacherConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  topics: ExamTopic[];
  onUpdateTopics: (topics: ExamTopic[]) => void;
  teacherDriveUrl: string;
  onUpdateTeacherDriveUrl: (url: string) => void;
  students: StudentRecord[];
  onUpdateStudents: (students: StudentRecord[]) => void;
}

export const TeacherConfigModal: React.FC<TeacherConfigModalProps> = ({
  isOpen,
  onClose,
  topics,
  onUpdateTopics,
  teacherDriveUrl,
  onUpdateTeacherDriveUrl,
  students,
  onUpdateStudents,
}) => {
  const [activeTab, setActiveTab] = useState<'TOPICS' | 'DRIVE' | 'STUDENTS'>('TOPICS');

  // Edit / Add Topic State
  const [editingTopicId, setEditingTopicId] = useState<number | null>(null);
  const [formTopicId, setFormTopicId] = useState<number>(1);
  const [formTopicTitle, setFormTopicTitle] = useState<string>('');
  const [formTopicQuestion, setFormTopicQuestion] = useState<string>('');
  const [bulkTopicText, setBulkTopicText] = useState<string>('');
  const [showBulkTopicInput, setShowBulkTopicInput] = useState<boolean>(false);
  const [topicSaveSuccess, setTopicSaveSuccess] = useState<string>('');

  // Drive state
  const [tempDriveUrl, setTempDriveUrl] = useState<string>(teacherDriveUrl);
  const [driveSaveSuccess, setDriveSaveSuccess] = useState<boolean>(false);
  const [driveUser, setDriveUser] = useState<User | null>(() => getCurrentDriveUser());
  const [hasDriveToken, setHasDriveToken] = useState<boolean>(() => Boolean(getDriveAccessToken()));
  const [isConnectingDrive, setIsConnectingDrive] = useState<boolean>(false);
  const [isVerifyingFolder, setIsVerifyingFolder] = useState<boolean>(false);
  const [driveAuthError, setDriveAuthError] = useState<string>('');
  const [folderCheckResult, setFolderCheckResult] = useState<DriveFolderCheckResult | null>(null);

  useEffect(() => {
    setTempDriveUrl(teacherDriveUrl);
  }, [teacherDriveUrl, isOpen]);

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (user) => {
        setDriveUser(user);
        setHasDriveToken(true);
        setDriveAuthError('');
      },
      (user) => {
        setDriveUser(user);
        setHasDriveToken(Boolean(getDriveAccessToken()));
      }
    );
    return () => unsubscribe();
  }, []);

  // Student roster management state
  const [studentSearchTerm, setStudentSearchTerm] = useState<string>('');
  const [showStudentForm, setShowStudentForm] = useState<boolean>(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [stuSbd, setStuSbd] = useState<string>('');
  const [stuName, setStuName] = useState<string>('');
  const [stuDob, setStuDob] = useState<string>('01/01/2007');
  const [stuUnit, setStuUnit] = useState<string>('TP HỒ CHÍ MINH');
  const [stuSubject, setStuSubject] = useState<ExamSubject>('TIENG_PHAP');
  const [stuPassword, setStuPassword] = useState<string>('');
  const [stuNotes, setStuNotes] = useState<string>('');
  const [studentError, setStudentError] = useState<string>('');
  const [studentSaveSuccess, setStudentSaveSuccess] = useState<string>('');
  const [showBulkStudentInput, setShowBulkStudentInput] = useState<boolean>(false);
  const [bulkStudentText, setBulkStudentText] = useState<string>('');
  const [bulkStudentMode, setBulkStudentMode] = useState<'APPEND' | 'REPLACE'>('APPEND');

  if (!isOpen) return null;

  const currentYear = getCurrentExamYear();

  const generateRandomPassword = () =>
    Math.floor(1000000000 + Math.random() * 9000000000).toString();

  const notifyStudentSuccess = (msg: string) => {
    setStudentSaveSuccess(msg);
    setTimeout(() => setStudentSaveSuccess(''), 3000);
  };

  const handleStartNewStudent = () => {
    setEditingStudentId(null);
    setStuSbd('');
    setStuName('');
    setStuDob('01/01/2007');
    setStuUnit('TP HỒ CHÍ MINH');
    setStuSubject('TIENG_PHAP');
    setStuPassword(generateRandomPassword());
    setStuNotes('');
    setStudentError('');
    setShowBulkStudentInput(false);
    setShowStudentForm(true);
  };

  const handleStartEditStudent = (st: StudentRecord) => {
    setEditingStudentId(st.id);
    setStuSbd(st.candidateNumber);
    setStuName(st.fullName);
    setStuDob(st.dob);
    setStuUnit(st.unit);
    setStuSubject(st.subject);
    setStuPassword(st.password || generateRandomPassword());
    setStuNotes(st.notes || '');
    setStudentError('');
    setShowBulkStudentInput(false);
    setShowStudentForm(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSbd = stuSbd.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!cleanSbd) {
      setStudentError('Vui lòng nhập Số báo danh (SBD).');
      return;
    }
    if (!stuName.trim()) {
      setStudentError('Vui lòng nhập Họ và tên thí sinh.');
      return;
    }

    const passwordVal = stuPassword.trim() || generateRandomPassword();

    if (editingStudentId) {
      const updated = students.map((s) =>
        s.id === editingStudentId
          ? {
              ...s,
              candidateNumber: cleanSbd,
              fullName: stuName.trim(),
              dob: stuDob.trim() || '01/01/2007',
              unit: stuUnit.trim().toUpperCase() || 'TP HỒ CHÍ MINH',
              subject: stuSubject,
              password: passwordVal,
              notes: stuNotes.trim() || undefined,
            }
          : s
      );
      onUpdateStudents(updated);
      notifyStudentSuccess(`Đã cập nhật thông tin thí sinh ${cleanSbd} - ${stuName.trim()}!`);
    } else {
      const newRecord: StudentRecord = {
        id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        candidateNumber: cleanSbd,
        fullName: stuName.trim(),
        dob: stuDob.trim() || '01/01/2007',
        unit: stuUnit.trim().toUpperCase() || 'TP HỒ CHÍ MINH',
        subject: stuSubject,
        password: passwordVal,
        notes: stuNotes.trim() || undefined,
      };
      onUpdateStudents([...students, newRecord]);
      notifyStudentSuccess(`Đã thêm thí sinh ${cleanSbd} - ${stuName.trim()} vào danh sách!`);
    }

    setShowStudentForm(false);
    setEditingStudentId(null);
    setStudentError('');
  };

  const handleDeleteStudent = (st: StudentRecord) => {
    if (confirm(`Xóa thí sinh ${st.candidateNumber} - ${st.fullName} khỏi danh sách?`)) {
      onUpdateStudents(students.filter((s) => s.id !== st.id));
      notifyStudentSuccess(`Đã xóa thí sinh ${st.candidateNumber}.`);
    }
  };

  const handleClearAllStudents = () => {
    if (confirm('Bạn có chắc chắn muốn xóa toàn bộ danh sách thí sinh để tự nhập mới?')) {
      onUpdateStudents([]);
      setShowStudentForm(false);
      setEditingStudentId(null);
      notifyStudentSuccess('Đã xóa trống danh sách thí sinh.');
    }
  };

  const handleBulkImportStudents = () => {
    if (!bulkStudentText.trim()) {
      setStudentError('Vui lòng dán dữ liệu danh sách thí sinh từ Excel hoặc Word.');
      return;
    }

    const lines = bulkStudentText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const parsed: StudentRecord[] = [];

    lines.forEach((line, index) => {
      const lower = line.toLowerCase();
      if (index === 0 && (lower.includes('họ và tên') || lower.includes('số báo danh') || lower.includes('sbd'))) {
        return;
      }

      let parts: string[] = [];
      if (line.includes('\t')) parts = line.split('\t');
      else if (line.includes('|')) parts = line.split('|');
      else if (line.includes(';')) parts = line.split(';');
      else parts = line.split(',');

      parts = parts.map((p) => p.trim());
      if (parts.length < 2) return;

      const startsWithStt = !isNaN(Number(parts[0])) && parts[0].length <= 3;
      const offset = startsWithStt ? 1 : 0;

      const rawSbd = parts[offset] || '';
      const rawName = parts[offset + 1] || '';
      const rawDob = parts[offset + 2] || '01/01/2007';
      const rawUnit = parts[offset + 3] || 'TP HỒ CHÍ MINH';
      const col4 = parts[offset + 4] || '';
      const col5 = parts[offset + 5] || '';
      const col6 = parts[offset + 6] || '';

      let subject: ExamSubject = 'TIENG_PHAP';
      let password = '';
      let notes = '';

      const lowerCol4 = col4.toLowerCase();
      if (
        lowerCol4.includes('pháp') ||
        lowerCol4.includes('anh') ||
        lowerCol4.includes('trung') ||
        lowerCol4.includes('nga') ||
        lowerCol4.includes('french')
      ) {
        if (lowerCol4.includes('anh')) subject = 'TIENG_ANH';
        else if (lowerCol4.includes('trung')) subject = 'TIENG_TRUNG';
        else if (lowerCol4.includes('nga')) subject = 'TIENG_NGA';
        else subject = 'TIENG_PHAP';
        password = col5 || generateRandomPassword();
        notes = col6;
      } else {
        password = col4 || generateRandomPassword();
        notes = col5;
      }

      const cleanSbd = rawSbd.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (cleanSbd && rawName) {
        parsed.push({
          id: `stu-imp-${Date.now()}-${index}`,
          candidateNumber: cleanSbd,
          fullName: rawName,
          dob: rawDob || '01/01/2007',
          unit: rawUnit.toUpperCase() || 'TP HỒ CHÍ MINH',
          subject,
          password,
          notes: notes || undefined,
        });
      }
    });

    if (parsed.length === 0) {
      setStudentError('Không nhận diện được dòng thí sinh hợp lệ nào. Vui lòng kiểm tra lại định dạng.');
      return;
    }

    if (bulkStudentMode === 'REPLACE') {
      onUpdateStudents(parsed);
    } else {
      onUpdateStudents([...students, ...parsed]);
    }

    setStudentError('');
    setBulkStudentText('');
    setShowBulkStudentInput(false);
    notifyStudentSuccess(`Đã nhập thành công ${parsed.length} thí sinh vào danh sách!`);
  };

  // Handle Edit Topic
  const handleStartEditTopic = (t: ExamTopic) => {
    setEditingTopicId(t.id);
    setFormTopicId(t.id);
    setFormTopicTitle(t.title);
    setFormTopicQuestion(t.question);
    setShowBulkTopicInput(false);
  };

  const handleStartNewTopic = () => {
    const nextId = topics.length > 0 ? Math.max(...topics.map((t) => t.id)) + 1 : 1;
    setEditingTopicId(null);
    setFormTopicId(nextId);
    setFormTopicTitle(`Sujet ${String(nextId).padStart(2, '0')}: `);
    setFormTopicQuestion('');
    setShowBulkTopicInput(false);
  };

  const handleSaveTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTopicTitle.trim() || !formTopicQuestion.trim()) return;

    let updated: ExamTopic[];
    if (editingTopicId !== null) {
      updated = topics.map((t) =>
        t.id === editingTopicId
          ? {
              ...t,
              id: formTopicId,
              title: formTopicTitle.trim(),
              question: formTopicQuestion.trim(),
            }
          : t
      );
    } else {
      const newTopic: ExamTopic = {
        id: formTopicId,
        subject: 'TIENG_PHAP',
        title: formTopicTitle.trim(),
        question: formTopicQuestion.trim(),
        bullets: [],
        tipsVietnamese: '',
      };
      updated = [...topics, newTopic];
    }

    updated.sort((a, b) => a.id - b.id);
    onUpdateTopics(updated);
    saveStoredTopics('TIENG_PHAP', updated);
    setEditingTopicId(null);
    setTopicSaveSuccess('Đã lưu đề thi thành công!');
    setTimeout(() => setTopicSaveSuccess(''), 2500);
  };

  const handleDeleteTopic = (id: number) => {
    if (confirm(`Bạn có chắc chắn muốn xóa Đề số ${id}?`)) {
      const updated = topics.filter((t) => t.id !== id);
      onUpdateTopics(updated);
      saveStoredTopics('TIENG_PHAP', updated);
    }
  };

  const handleResetDefaultTopics = () => {
    if (confirm('Khôi phục lại 10 đề Tiếng Pháp chuẩn HSGQG của Bộ GD&ĐT?')) {
      const def = resetStoredTopics('TIENG_PHAP');
      onUpdateTopics(def);
      setEditingTopicId(null);
      setTopicSaveSuccess('Đã khôi phục 10 đề mẫu chuẩn!');
      setTimeout(() => setTopicSaveSuccess(''), 2500);
    }
  };

  // Bulk Import Topics from Text
  const handleBulkImportTopics = () => {
    if (!bulkTopicText.trim()) return;

    // Supports:
    // 1. Lines split by "---"
    // 2. Lines like: 1 | Tiêu đề | Nội dung
    const blocks = bulkTopicText.split(/---|\n\n+/).map((b) => b.trim()).filter(Boolean);
    const newTopics: ExamTopic[] = [];

    blocks.forEach((block, index) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length > 0) {
        let title = lines[0];
        let question = lines.slice(1).join('\n') || lines[0];

        // Check if line starts with e.g. "1 | "
        if (title.includes('|')) {
          const parts = title.split('|').map((p) => p.trim());
          if (parts.length >= 2) {
            title = parts[1];
            question = parts[2] || lines.slice(1).join('\n') || parts[1];
          }
        }

        newTopics.push({
          id: index + 1,
          subject: 'TIENG_PHAP',
          title: title.startsWith('Sujet') || title.startsWith('Đề') ? title : `Sujet ${String(index + 1).padStart(2, '0')}: ${title}`,
          question: question,
          bullets: [],
          tipsVietnamese: '',
        });
      }
    });

    if (newTopics.length > 0) {
      onUpdateTopics(newTopics);
      saveStoredTopics('TIENG_PHAP', newTopics);
      setShowBulkTopicInput(false);
      setBulkTopicText('');
      setTopicSaveSuccess(`Đã nạp thành công ${newTopics.length} đề thi mới!`);
      setTimeout(() => setTopicSaveSuccess(''), 2500);
    }
  };

  const handleSaveDriveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTeacherDriveUrl(tempDriveUrl.trim());
    try {
      localStorage.setItem('hsg_teacher_drive_url', tempDriveUrl.trim());
    } catch {
      // Storage
    }
    setFolderCheckResult(null);
    setDriveSaveSuccess(true);
    setTimeout(() => setDriveSaveSuccess(false), 2500);
  };

  const handleGoogleSignIn = async () => {
    setIsConnectingDrive(true);
    setDriveAuthError('');
    setFolderCheckResult(null);
    try {
      const { user } = await googleSignIn();
      setDriveUser(user);
      setHasDriveToken(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Đăng nhập Google thất bại.';
      setDriveAuthError(msg);
    } finally {
      setIsConnectingDrive(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await googleSignOut();
    setDriveUser(null);
    setHasDriveToken(false);
    setFolderCheckResult(null);
    setDriveAuthError('');
  };

  const handleVerifyDriveFolder = async () => {
    setIsVerifyingFolder(true);
    setDriveAuthError('');
    setFolderCheckResult(null);
    try {
      const result = await verifyDriveFolderAccess(tempDriveUrl.trim());
      setFolderCheckResult(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể kiểm tra thư mục Drive.';
      setDriveAuthError(msg);
      setHasDriveToken(Boolean(getDriveAccessToken()));
    } finally {
      setIsVerifyingFolder(false);
    }
  };

  // Student Export CSV
  const handleExportCSV = () => {
    const headers = 'STT,SoBaoDanh,HoVaTen,NgaySinh,DonVi,MonThi,TenTruyCap,MatKhau\n';
    const rows = students
      .map(
        (s, i) =>
          `${i + 1},"${s.candidateNumber}","${s.fullName}","${s.dob}","${s.unit}","Tiếng Pháp","${s.candidateNumber}${currentYear}","${s.password || '9823410528'}"`
      )
      .join('\n');

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Danh_sach_30_thi_sinh_TPHCM_${currentYear}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredStudents = students.filter(
    (s) =>
      s.candidateNumber.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
      s.fullName.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
      (s.notes && s.notes.toLowerCase().includes(studentSearchTerm.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 md:p-6 animate-fadeIn font-sans">
      <div className="w-full max-w-4xl max-h-[92vh] bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col text-slate-800 border-2 border-sky-700">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#005a9e] to-[#0078d7] text-white px-5 py-3.5 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm md:text-base uppercase tracking-wide">
                Bảng Cấu Hình Dành Cho Giáo Viên
              </h3>
              <p className="text-[11px] text-sky-100">
                Nhập đề thi Tiếng Pháp • Cài đặt Google Drive • Quản lý danh sách thí sinh
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded-full transition text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab navigation */}
        <div className="bg-slate-100 border-b border-slate-200 px-5 pt-2 flex items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('TOPICS')}
              className={`px-4 py-2 text-xs font-bold rounded-t transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'TOPICS'
                  ? 'bg-white text-sky-800 border-t-2 border-sky-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <FileText className="w-4 h-4 text-sky-600" />
              <span>Quản lý Đề thi ({topics.length} đề)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('DRIVE')}
              className={`px-4 py-2 text-xs font-bold rounded-t transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'DRIVE'
                  ? 'bg-white text-sky-800 border-t-2 border-sky-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <Folder className="w-4 h-4 text-amber-500" />
              <span>Google Drive Giáo viên</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('STUDENTS')}
              className={`px-4 py-2 text-xs font-bold rounded-t transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'STUDENTS'
                  ? 'bg-white text-sky-800 border-t-2 border-sky-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <Users className="w-4 h-4 text-emerald-600" />
              <span>Danh sách thí sinh ({students.length})</span>
            </button>
          </div>

          <div className="text-[11px] text-slate-500 pb-1">
            Năm thi: <strong>{currentYear}</strong>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* TAB 1: TOPIC MANAGEMENT */}
          {activeTab === 'TOPICS' && (
            <div className="space-y-4">
              {topicSaveSuccess && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded text-xs text-emerald-800 font-bold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>{topicSaveSuccess}</span>
                </div>
              )}

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleStartNewTopic}
                    className="px-3 py-1.5 bg-sky-700 hover:bg-sky-600 text-white rounded text-xs font-bold transition flex items-center gap-1 shadow-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm đề thi mới</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowBulkTopicInput(!showBulkTopicInput)}
                    className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-700" />
                    <span>{showBulkTopicInput ? 'Đóng ô dán đề' : 'Dán nhiều đề từ Word'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResetDefaultTopics}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                  title="Khôi phục lại 10 đề chuẩn của Bộ GD&ĐT"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                  <span>Khôi phục 10 đề mẫu Bộ GD&ĐT</span>
                </button>
              </div>

              {/* Bulk Input Drawer */}
              {showBulkTopicInput && (
                <div className="p-4 bg-sky-50 border border-sky-300 rounded text-xs space-y-2 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sky-900 uppercase">
                      Dán danh sách đề thi từ tài liệu:
                    </span>
                    <span className="text-[11px] text-sky-700">
                      Mỗi đề phân cách bằng dòng trống hoặc &quot;---&quot;
                    </span>
                  </div>
                  <textarea
                    value={bulkTopicText}
                    onChange={(e) => setBulkTopicText(e.target.value)}
                    rows={6}
                    placeholder={`Sujet 01: L'intelligence artificielle et l'avenir du travail\nPensez-vous que le développement rapide de l'IA représente une menace ou une opportunité ?\n---\nSujet 02: La sauvegarde du patrimoine culturel\nFace à la mondialisation, est-il essentiel de préserver les coutumes traditionnelles ?`}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded text-xs font-mono focus:outline-hidden focus:ring-1 focus:ring-sky-500 shadow-inner"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBulkTopicInput(false)}
                      className="px-3 py-1 text-xs text-slate-600 hover:text-slate-800"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={handleBulkImportTopics}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-xs transition flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Nạp đề vào hệ thống</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Edit Topic Form */}
              <form onSubmit={handleSaveTopic} className="p-4 bg-slate-50 border border-slate-300 rounded space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-bold text-xs uppercase text-slate-700 flex items-center gap-1">
                    <Edit2 className="w-3.5 h-3.5 text-sky-600" />
                    {editingTopicId !== null ? `Chỉnh sửa Đề số ${editingTopicId}` : 'Nhập đề thi mới'}
                  </span>
                  {editingTopicId !== null && (
                    <button
                      type="button"
                      onClick={() => setEditingTopicId(null)}
                      className="text-xs text-slate-500 hover:text-slate-700 underline"
                    >
                      Hủy chỉnh sửa
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Mã đề (Số nguyên):</label>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={formTopicId}
                      onChange={(e) => setFormTopicId(parseInt(e.target.value) || 1)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-bold font-mono text-center"
                      required
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-slate-700 font-bold mb-1">Tiêu đề đề thi (Title):</label>
                    <input
                      type="text"
                      value={formTopicTitle}
                      onChange={(e) => setFormTopicTitle(e.target.value)}
                      placeholder="Ví dụ: Sujet 01: L'intelligence artificielle et l'avenir du travail"
                      className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded font-semibold text-xs"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Nội dung đề bài chi tiết (Question / Enoncé):</label>
                  <textarea
                    value={formTopicQuestion}
                    onChange={(e) => setFormTopicQuestion(e.target.value)}
                    placeholder="Nhập câu hỏi hoặc chủ đề tranh luận bằng tiếng Pháp..."
                    rows={3}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded text-xs font-sans focus:outline-hidden focus:ring-1 focus:ring-sky-500 shadow-inner"
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Lưu đề thi này</span>
                  </button>
                </div>
              </form>

              {/* Topics Table List */}
              <div className="border border-slate-300 rounded overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#005a9e] text-white">
                    <tr>
                      <th className="py-2.5 px-3 w-16 text-center font-bold">Mã đề</th>
                      <th className="py-2.5 px-3 font-bold">Tiêu đề & Nội dung câu hỏi</th>
                      <th className="py-2.5 px-3 w-28 text-center font-bold">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {topics.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-3 text-center font-mono font-bold text-sky-800">
                          Đề {t.id}
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-bold text-slate-900">{t.title}</p>
                          <p className="text-slate-600 mt-1 line-clamp-2 text-[11px] leading-relaxed">
                            {t.question}
                          </p>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEditTopic(t)}
                              className="p-1 text-sky-700 hover:text-sky-900 hover:bg-sky-50 rounded"
                              title="Sửa đề thi"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTopic(t.id)}
                              className="p-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded"
                              title="Xóa đề thi"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: GOOGLE DRIVE SETTINGS */}
          {activeTab === 'DRIVE' && (
            <div className="space-y-4 max-w-2xl mx-auto py-2">
              {driveSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded text-xs text-emerald-800 font-bold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Đã cập nhật link Google Drive thành công!</span>
                </div>
              )}

              {driveAuthError && (
                <div className="p-3 bg-rose-50 border border-rose-300 rounded text-xs text-rose-700 font-semibold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{driveAuthError}</span>
                </div>
              )}

              {/* Google Account Connection Card */}
              <div className="p-4 bg-white border border-slate-300 rounded shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className={`w-5 h-5 ${hasDriveToken ? 'text-emerald-600' : 'text-amber-500'}`} />
                    <div>
                      <h4 className="text-xs font-extrabold uppercase text-slate-800">
                        Kết nối tài khoản Google Drive của Giáo viên
                      </h4>
                      <p className="text-[11px] text-slate-600">
                        Giáo viên đăng nhập Google 1 lần trên máy thi để cho phép tải file trực tiếp vào thư mục Drive.
                      </p>
                    </div>
                  </div>

                  {hasDriveToken && driveUser ? (
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded text-[11px] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Đã kết nối</span>
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 bg-amber-100 text-amber-800 border border-amber-300 rounded text-[11px] font-bold">
                      Chưa cấp quyền tải file
                    </span>
                  )}
                </div>

                {hasDriveToken && driveUser ? (
                  <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-800">
                      <p className="font-bold">{driveUser.displayName || 'Tài khoản Google Giáo viên'}</p>
                      <p className="text-[11px] text-slate-600 font-mono">{driveUser.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleVerifyDriveFolder}
                        disabled={isVerifyingFolder}
                        className="px-3 py-1.5 bg-sky-700 hover:bg-sky-600 text-white rounded text-xs font-bold transition cursor-pointer disabled:opacity-60"
                      >
                        {isVerifyingFolder ? 'Đang kiểm tra...' : 'Kiểm tra quyền thư mục'}
                      </button>
                      <button
                        type="button"
                        onClick={handleGoogleSignOut}
                        className="px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 rounded text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-700">
                      {driveUser
                        ? `Phiên của ${driveUser.email || 'giáo viên'} cần cấp lại quyền Drive để sẵn sàng tải file.`
                        : 'Chưa đăng nhập Google Drive. Vui lòng đăng nhập bằng tài khoản Google sở hữu thư mục.'}
                    </p>
                    <GoogleSignInButton
                      onClick={handleGoogleSignIn}
                      isLoading={isConnectingDrive}
                    />
                  </div>
                )}

                {folderCheckResult && (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded text-xs text-emerald-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Đã xác nhận quyền ghi vào thư mục: <strong>{folderCheckResult.name}</strong> (ID: <code className="font-mono">{folderCheckResult.id}</code>)
                    </span>
                  </div>
                )}
              </div>

              <div className="bg-sky-50 border border-sky-300 p-4 rounded text-xs text-sky-950 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sky-900 uppercase">
                  <Folder className="w-4 h-4 text-amber-500" />
                  <span>Cơ chế lưu trữ Google Drive của Giáo viên:</span>
                </div>
                <p className="leading-relaxed">
                  • Học sinh hoàn toàn không thấy link Drive và không có quyền truy cập, chỉnh sửa thư mục Drive của giáo viên.
                </p>
                <p className="leading-relaxed">
                  • Khi học sinh bấm <strong>&quot;Chuyển bài lên server&quot;</strong>, hệ thống tải tệp trực tiếp vào thư mục mã đề (ví dụ: <code className="bg-white px-1.5 py-0.5 rounded font-mono text-sky-800">/De_01</code>, <code className="bg-white px-1.5 py-0.5 rounded font-mono text-sky-800">/De_02</code>...) với tên tệp: <code className="bg-white px-1.5 py-0.5 rounded font-mono text-sky-800">Họ và tên thí sinh_Mã đề_Số báo danh</code>.
                </p>
              </div>

              <form onSubmit={handleSaveDriveUrl} className="space-y-4">
                <div>
                  <label className="block text-slate-800 font-bold mb-1.5 text-xs">
                    Link Thư mục Google Drive Master của bạn:
                  </label>
                  <input
                    type="url"
                    value={tempDriveUrl}
                    onChange={(e) => setTempDriveUrl(e.target.value)}
                    placeholder="https://drive.google.com/drive/folders/..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono text-xs focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-sky-500 shadow-inner"
                    required
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <a
                    href={tempDriveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded text-xs flex items-center gap-1.5 transition shadow-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Mở kiểm tra Google Drive</span>
                  </a>

                  <button
                    type="submit"
                    className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Lưu cấu hình Drive</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: OPEN STUDENT ROSTER MANAGEMENT */}
          {activeTab === 'STUDENTS' && (
            <div className="space-y-4">
              {studentSaveSuccess && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded text-xs text-emerald-800 font-bold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{studentSaveSuccess}</span>
                </div>
              )}

              {studentError && (
                <div className="p-2.5 bg-rose-50 border border-rose-300 rounded text-xs text-rose-700 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{studentError}</span>
                </div>
              )}

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleStartNewStudent}
                    className="px-3 py-1.5 bg-sky-700 hover:bg-sky-600 text-white rounded text-xs font-bold transition flex items-center gap-1 shadow-xs cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Thêm thí sinh mới</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowBulkStudentInput(!showBulkStudentInput);
                      setShowStudentForm(false);
                      setStudentError('');
                    }}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold transition flex items-center gap-1 shadow-xs cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>{showBulkStudentInput ? 'Đóng ô dán Excel' : 'Dán danh sách từ Excel'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportCSV}
                    disabled={students.length === 0}
                    className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded text-xs transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-700" />
                    <span>Xuất CSV</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {students.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAllStudents}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa toàn bộ</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Nạp lại danh sách 30 thí sinh mẫu TP.HCM?')) {
                        onUpdateStudents(getDefaultStudentRoster(currentYear));
                        notifyStudentSuccess('Đã nạp 30 thí sinh mẫu TP.HCM!');
                      }
                    }}
                    className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                    <span>Mẫu 30 bạn TP.HCM</span>
                  </button>
                </div>
              </div>

              {/* Bulk Paste Drawer */}
              {showBulkStudentInput && (
                <div className="p-4 bg-emerald-50 border border-emerald-300 rounded text-xs space-y-3 animate-fadeIn">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-emerald-950 uppercase flex items-center gap-1.5">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                      Dán danh sách thí sinh từ Excel / Google Sheets / Word:
                    </span>
                    <span className="text-[11px] text-emerald-800 font-mono bg-white px-2 py-0.5 rounded border border-emerald-200">
                      SBD | Họ tên | Ngày sinh | Đơn vị | Mật khẩu | Trường/Ghi chú
                    </span>
                  </div>

                  <textarea
                    value={bulkStudentText}
                    onChange={(e) => setBulkStudentText(e.target.value)}
                    rows={6}
                    placeholder={`HCM001\tLê Hoàng Nam\t15/08/2007\tTP HỒ CHÍ MINH\t3104928571\tTHPT Chuyên Lê Hồng Phong\nHCM002\tTrần Nguyễn Minh Thư\t22/04/2007\tTP HỒ CHÍ MINH\t7829103465\tTHPT Chuyên Trần Đại Nghĩa`}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded text-xs font-mono focus:outline-hidden focus:ring-1 focus:ring-emerald-500 shadow-inner"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4 text-slate-800">
                      <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                        <input
                          type="radio"
                          name="bulkStudentMode"
                          checked={bulkStudentMode === 'APPEND'}
                          onChange={() => setBulkStudentMode('APPEND')}
                        />
                        <span>Thêm nối tiếp vào danh sách</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                        <input
                          type="radio"
                          name="bulkStudentMode"
                          checked={bulkStudentMode === 'REPLACE'}
                          onChange={() => setBulkStudentMode('REPLACE')}
                        />
                        <span>Thay thế toàn bộ danh sách cũ</span>
                      </label>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowBulkStudentInput(false)}
                        className="px-3 py-1.5 text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkImportStudents}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Nạp danh sách</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Single Add / Edit Student Form */}
              {showStudentForm && (
                <form onSubmit={handleSaveStudent} className="p-4 bg-sky-50 border border-sky-300 rounded space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-sky-200 pb-2">
                    <span className="font-bold text-xs uppercase text-sky-900 flex items-center gap-1.5">
                      <Edit2 className="w-3.5 h-3.5 text-sky-700" />
                      {editingStudentId ? 'Chỉnh sửa thông tin thí sinh' : 'Nhập thí sinh mới'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowStudentForm(false);
                        setEditingStudentId(null);
                        setStudentError('');
                      }}
                      className="text-xs text-slate-600 hover:text-slate-900 underline cursor-pointer"
                    >
                      Đóng biểu mẫu
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-700 font-bold mb-1">
                        Số báo danh (SBD) <span className="text-rose-600">*</span>:
                      </label>
                      <input
                        type="text"
                        value={stuSbd}
                        onChange={(e) => setStuSbd(e.target.value)}
                        placeholder="Ví dụ: HCM001"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-mono font-bold uppercase"
                        required
                      />
                      <span className="text-[10px] text-sky-800 block mt-0.5">
                        Tên truy cập: <strong>{stuSbd.trim().toUpperCase() || 'SBD'}{currentYear}</strong>
                      </span>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">
                        Họ và tên <span className="text-rose-600">*</span>:
                      </label>
                      <input
                        type="text"
                        value={stuName}
                        onChange={(e) => setStuName(e.target.value)}
                        placeholder="Nguyễn Văn A"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-semibold"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Ngày sinh:</label>
                      <input
                        type="text"
                        value={stuDob}
                        onChange={(e) => setStuDob(e.target.value)}
                        placeholder="15/08/2007"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Đơn vị dự thi:</label>
                      <input
                        type="text"
                        value={stuUnit}
                        onChange={(e) => setStuUnit(e.target.value)}
                        placeholder="TP HỒ CHÍ MINH"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-semibold uppercase"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Môn thi:</label>
                      <select
                        value={stuSubject}
                        onChange={(e) => setStuSubject(e.target.value as ExamSubject)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-bold"
                      >
                        <option value="TIENG_PHAP">TIẾNG PHÁP</option>
                        <option value="TIENG_ANH">TIẾNG ANH</option>
                        <option value="TIENG_TRUNG">TIẾNG TRUNG</option>
                        <option value="TIENG_NGA">TIẾNG NGA</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-slate-700 font-bold">Mật khẩu:</label>
                        <button
                          type="button"
                          onClick={() => setStuPassword(generateRandomPassword())}
                          className="text-[10px] text-sky-700 hover:text-sky-900 underline font-semibold flex items-center gap-0.5 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          <span>Ngẫu nhiên</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={stuPassword}
                        onChange={(e) => setStuPassword(e.target.value)}
                        placeholder="10 chữ số"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end gap-3 text-xs">
                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-slate-700 font-bold mb-1">Trường / Phòng thi / Ghi chú (tùy chọn):</label>
                      <input
                        type="text"
                        value={stuNotes}
                        onChange={(e) => setStuNotes(e.target.value)}
                        placeholder="Ví dụ: THPT Chuyên Lê Hồng Phong - Phòng 01"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{editingStudentId ? 'Lưu thay đổi' : 'Thêm thí sinh'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Search Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={studentSearchTerm}
                    onChange={(e) => setStudentSearchTerm(e.target.value)}
                    placeholder="Tìm theo SBD, Họ tên, Trường..."
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-xs focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                  />
                </div>
                <span className="text-xs text-slate-600">
                  Hiển thị <strong>{filteredStudents.length}</strong> / {students.length} thí sinh
                </span>
              </div>

              {/* Students Table or Empty State */}
              {filteredStudents.length === 0 ? (
                <div className="border border-dashed border-slate-300 rounded p-8 text-center text-slate-500 space-y-2 bg-slate-50">
                  <Users className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="font-bold text-xs text-slate-700">
                    {students.length === 0
                      ? 'Danh sách thí sinh đang trống.'
                      : 'Không tìm thấy thí sinh phù hợp với từ khóa.'}
                  </p>
                  <p className="text-[11px]">
                    Giáo viên có thể nhấn <strong>&quot;Thêm thí sinh mới&quot;</strong> hoặc <strong>&quot;Dán danh sách từ Excel&quot;</strong> để tự nhập danh sách thí sinh.
                  </p>
                </div>
              ) : (
                <div className="border border-slate-300 rounded overflow-hidden max-h-[45vh] overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#005a9e] text-white sticky top-0">
                      <tr>
                        <th className="py-2.5 px-2.5 w-10 text-center">STT</th>
                        <th className="py-2.5 px-2.5 w-20">SBD</th>
                        <th className="py-2.5 px-2.5">Họ và tên</th>
                        <th className="py-2.5 px-2.5 w-24">Ngày sinh</th>
                        <th className="py-2.5 px-2.5">Đơn vị / Trường</th>
                        <th className="py-2.5 px-2.5 w-28">Tên truy cập</th>
                        <th className="py-2.5 px-2.5 w-28">Mật khẩu</th>
                        <th className="py-2.5 px-2.5 w-20 text-center">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredStudents.map((st, i) => (
                        <tr key={st.id} className="hover:bg-slate-50">
                          <td className="py-2 px-2.5 text-center font-mono text-slate-500">{i + 1}</td>
                          <td className="py-2 px-2.5 font-mono font-bold text-sky-800">{st.candidateNumber}</td>
                          <td className="py-2 px-2.5 font-semibold text-slate-900">
                            {st.fullName}
                            <span className="block text-[10px] text-slate-500 font-normal">
                              {SUBJECT_LABELS[st.subject]}
                            </span>
                          </td>
                          <td className="py-2 px-2.5 font-mono text-slate-600">{st.dob}</td>
                          <td className="py-2 px-2.5 text-slate-600">
                            <span className="font-medium text-slate-800">{st.unit}</span>
                            {st.notes && <span className="block text-[10px] text-slate-500">{st.notes}</span>}
                          </td>
                          <td className="py-2 px-2.5 font-mono font-bold text-slate-700">
                            {st.candidateNumber}
                            {currentYear}
                          </td>
                          <td className="py-2 px-2.5 font-mono text-slate-800">{st.password || '3104928571'}</td>
                          <td className="py-2 px-2.5 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleStartEditStudent(st)}
                                className="p-1 text-sky-700 hover:bg-sky-50 rounded cursor-pointer"
                                title="Sửa thí sinh"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteStudent(st)}
                                className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                                title="Xóa thí sinh"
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
        </div>

        {/* Footer */}
        <div className="bg-slate-100 border-t border-slate-200 px-5 py-3 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Dữ liệu đề thi, cấu hình Drive và danh sách học sinh được lưu tự động trên trình duyệt.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded text-xs transition cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

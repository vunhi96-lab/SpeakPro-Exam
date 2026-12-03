import React, { useState, useEffect } from 'react';
import {
  CandidateInfo,
  ExamStep,
  getCurrentExamYear,
  StudentRecord,
  getDefaultStudentRoster,
  DEFAULT_TEACHER_DRIVE_URL,
} from './utils/examRules';
import { ExamTopic, getStoredTopics } from './data/examTopics';
import { CandidateHeader } from './components/CandidateHeader';
import { LoginScreen } from './components/LoginScreen';
import { MicTestStage } from './components/MicTestStage';
import { LotteryStage } from './components/LotteryStage';
import { PrepStage } from './components/PrepStage';
import { RecordingStage } from './components/RecordingStage';
import { ReviewAndBurnStage } from './components/ReviewAndBurnStage';
import { TeacherConfigModal } from './components/TeacherConfigModal';
import { Settings } from 'lucide-react';
import { audioEngine } from './utils/audioEngine';

export default function App() {
  const currentExamYear = getCurrentExamYear();
  const [currentStep, setCurrentStep] = useState<ExamStep>('LOGIN');
  const [candidate, setCandidate] = useState<CandidateInfo>({
    fullName: 'Lê Hoàng Nam',
    dob: '15/08/2007',
    candidateNumber: 'HCM001',
    examYear: currentExamYear,
    unit: 'TP HỒ CHÍ MINH',
    subject: 'TIENG_PHAP',
    username: `HCM001${currentExamYear}`,
    topicId: null,
  });

  const [students, setStudents] = useState<StudentRecord[]>(() => {
    try {
      const stored = localStorage.getItem('hsg_student_roster_v3');
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
      return getDefaultStudentRoster(currentExamYear);
    } catch {
      return getDefaultStudentRoster(currentExamYear);
    }
  });

  const [topics, setTopics] = useState<ExamTopic[]>(() => getStoredTopics('TIENG_PHAP'));

  const [teacherDriveUrl, setTeacherDriveUrl] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('hsg_teacher_drive_url');
      if (!saved || saved.includes('1UYpKM3J86ULaA3CAj7S4xXY66kyLqIos')) {
        localStorage.setItem('hsg_teacher_drive_url', DEFAULT_TEACHER_DRIVE_URL);
        return DEFAULT_TEACHER_DRIVE_URL;
      }
      return saved;
    } catch {
      return DEFAULT_TEACHER_DRIVE_URL;
    }
  });

  const [scratchNotes, setScratchNotes] = useState<string>('');
  const [isTeacherConfigOpen, setIsTeacherConfigOpen] = useState<boolean>(false);

  // Audio Result state
  const [recordedAudio, setRecordedAudio] = useState<{
    blob: Blob;
    url: string;
    sizeBytes: number;
  }>({
    blob: new Blob([], { type: 'audio/wav' }),
    url: '',
    sizeBytes: 2.4 * 1024 * 1024,
  });

  // Save student roster on changes
  useEffect(() => {
    try {
      localStorage.setItem('hsg_student_roster_v3', JSON.stringify(students));
    } catch {
      // Storage error
    }
  }, [students]);

  // Handle autostart query param if provided (?autostart=1 or ?step=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const stepParam = params.get('step') as ExamStep;
      setCandidate((prev) => ({ ...prev, topicId: 4 }));
      if (stepParam === 'REVIEW_RECORDING') {
        const blob = audioEngine.createSyntheticWavBlob(2);
        const url = URL.createObjectURL(blob);
        setRecordedAudio({ blob, url, sizeBytes: blob.size });
        setCurrentStep('REVIEW_RECORDING');
      } else if (stepParam && ['MIC_TEST', 'LOTTERY', 'PREPARING', 'RECORDING'].includes(stepParam)) {
        setCurrentStep(stepParam);
      } else {
        setCurrentStep('MIC_TEST');
      }
    }
  }, []);

  const currentTopicData: ExamTopic | null = candidate.topicId
    ? topics.find((t) => t.id === candidate.topicId) || topics[candidate.topicId - 1] || null
    : null;

  // Handlers for Transitions
  const handleLogin = (selectedCandidate: CandidateInfo) => {
    setCandidate(selectedCandidate);
    setScratchNotes('');
    setCurrentStep('MIC_TEST');
  };

  const handleCompleteMicTest = () => {
    setCurrentStep('LOTTERY');
  };

  const handleTopicSelected = (topicId: number) => {
    setCandidate((prev) => ({ ...prev, topicId }));
  };

  const handleEnterExam = () => {
    setCurrentStep('PREPARING');
  };

  const handleFinishPrep = () => {
    setCurrentStep('RECORDING');
  };

  const handleFinishRecording = (result: { blob: Blob; url: string; sizeBytes: number }) => {
    setRecordedAudio(result);
    setCurrentStep('REVIEW_RECORDING');
  };

  const handleReturnToLogin = () => {
    setCandidate((prev) => ({ ...prev, topicId: null }));
    setScratchNotes('');
    setCurrentStep('LOGIN');
  };

  const handleLogout = () => {
    if (currentStep !== 'LOGIN') {
      const confirmLogout = window.confirm(
        'Bạn có chắc chắn muốn thoát khỏi phòng thi nói?'
      );
      if (!confirmLogout) return;
    }
    handleReturnToLogin();
  };

  return (
    <div className="min-h-screen bg-[#0288d1] text-slate-800 flex flex-col items-center justify-start antialiased selection:bg-sky-500 selection:text-white">
      {/* Main Container: Authentic Fullscreen Interface without Top Utility Bar */}
      <main className="w-full flex-1 flex flex-col items-center justify-between p-0 relative">
        <div className="w-full min-h-screen bg-[#0288d1] flex flex-col justify-between">
          {/* Candidate Header shown across stages except Login */}
          <CandidateHeader
            candidate={candidate}
            currentStep={currentStep}
            onLogout={handleLogout}
          />

          {/* Active Stage Screen */}
          <div className="flex-1 w-full flex flex-col items-center justify-center">
            {currentStep === 'LOGIN' && (
              <LoginScreen
                onLogin={handleLogin}
                onOpenSoundSettings={() => {}}
                onOpenGuide={() => {}}
                onOpenHistory={() => {}}
                students={students}
                onOpenRosterModal={() => setIsTeacherConfigOpen(true)}
                onSelectStudent={(st) => {
                  setCandidate({
                    fullName: st.fullName,
                    dob: st.dob,
                    candidateNumber: st.candidateNumber,
                    examYear: currentExamYear,
                    unit: st.unit,
                    subject: st.subject,
                    username: `${st.candidateNumber}${currentExamYear}`,
                    topicId: null,
                    driveFolderUrl: st.driveFolderUrl || '',
                  });
                }}
              />
            )}

            {currentStep === 'MIC_TEST' && (
              <MicTestStage onCompleteMicTest={handleCompleteMicTest} />
            )}

            {currentStep === 'LOTTERY' && (
              <LotteryStage
                candidate={candidate}
                topics={topics}
                selectedTopic={currentTopicData}
                onTopicSelected={handleTopicSelected}
                onEnterExam={handleEnterExam}
                maxTopics={topics.length > 0 ? topics.length : 10}
              />
            )}

            {currentStep === 'PREPARING' && (
              <PrepStage
                topic={currentTopicData}
                onFinishPrep={handleFinishPrep}
                scratchNotes={scratchNotes}
                onUpdateScratchNotes={setScratchNotes}
              />
            )}

            {currentStep === 'RECORDING' && (
              <RecordingStage
                topic={currentTopicData}
                onFinishRecording={handleFinishRecording}
                scratchNotes={scratchNotes}
              />
            )}

            {currentStep === 'REVIEW_RECORDING' && (
              <ReviewAndBurnStage
                candidate={candidate}
                audioResult={recordedAudio}
                onReturnToLogin={handleReturnToLogin}
                teacherDriveUrl={teacherDriveUrl}
              />
            )}
          </div>
        </div>

        {/* Discreet Teacher Configuration Button (only shown on Login screen) */}
        {currentStep === 'LOGIN' && (
          <button
            type="button"
            onClick={() => setIsTeacherConfigOpen(true)}
            className="fixed bottom-3 right-3 z-40 px-3 py-1.5 bg-[#073859]/80 hover:bg-[#073859] text-sky-100 hover:text-white border border-sky-400/30 rounded text-[11px] font-semibold flex items-center gap-1.5 shadow-md transition cursor-pointer backdrop-blur-xs"
            title="Giáo viên: Nhập đề thi, cấu hình Google Drive & danh sách thí sinh"
          >
            <Settings className="w-3.5 h-3.5 text-amber-300" />
            <span>Giáo viên: Nhập đề & Cấu hình</span>
          </button>
        )}
      </main>

      {/* Teacher Config Modal (Topics, Drive, 30 Students) */}
      <TeacherConfigModal
        isOpen={isTeacherConfigOpen}
        onClose={() => setIsTeacherConfigOpen(false)}
        topics={topics}
        onUpdateTopics={setTopics}
        teacherDriveUrl={teacherDriveUrl}
        onUpdateTeacherDriveUrl={setTeacherDriveUrl}
        students={students}
        onUpdateStudents={setStudents}
      />
    </div>
  );
}

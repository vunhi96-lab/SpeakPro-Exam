import React from 'react';
import { CandidateInfo, formatAudioFileName, SUBJECT_LABELS, isValidDriveUrl } from '../utils/examRules';
import { History, Play, Download, Trash2, X, Clock, Disc, Folder, ExternalLink } from 'lucide-react';

export interface ExamHistoryItem {
  id: string;
  timestamp: number;
  candidate: CandidateInfo;
  topicId: number;
  topicTitle: string;
  audioUrl: string;
  fileName: string;
  sizeBytes: number;
  driveFolderUrl?: string;
}

interface ExamHistoryModalProps {
  isOpen: boolean;
  history: ExamHistoryItem[];
  onClose: () => void;
  onClearHistory: () => void;
}

export const ExamHistoryModal: React.FC<ExamHistoryModalProps> = ({
  isOpen,
  history,
  onClose,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-fadeIn font-sans">
      <div className="w-full max-w-3xl max-h-[85vh] bg-white rounded shadow-2xl overflow-hidden flex flex-col text-slate-800">
        {/* Header */}
        <div className="bg-[#0b4d75] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-amber-300" />
            <h3 className="font-bold text-base uppercase">
              Lịch sử các bài thi nói đã thực hiện ({history.length})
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

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 text-xs">
          {history.length === 0 ? (
            <div className="text-center py-12 text-slate-500 space-y-2">
              <Disc className="w-12 h-12 mx-auto text-slate-300 animate-spin" />
              <p className="font-medium text-sm">Chưa có bài thi nói nào được lưu.</p>
              <p className="text-xs text-slate-400">
                Sau khi hoàn tất quy trình thi và nộp bài, bản ghi âm bài nói sẽ tự động xuất hiện tại đây để bạn nghe lại và đối chiếu.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-slate-50 rounded border border-slate-200 hover:border-sky-300 transition shadow-xs space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <div>
                      <span className="font-bold text-sm text-sky-900">{item.candidate.fullName}</span>
                      <span className="font-mono text-slate-500 ml-2">({item.candidate.candidateNumber})</span>
                      <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-900 rounded font-bold text-[10px]">
                        ĐỀ SỐ {item.topicId}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(item.timestamp).toLocaleString('vi-VN')}</span>
                    </div>
                  </div>

                  <p className="font-semibold text-slate-800 text-xs">{item.topicTitle}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 font-mono">
                    <div className="flex items-center gap-3">
                      <span>Tệp: {item.fileName}</span>
                      <span>•</span>
                      <span>{(item.sizeBytes / (1024 * 1024)).toFixed(2)} MB</span>
                      <span>•</span>
                      <span>{SUBJECT_LABELS[item.candidate.subject]}</span>
                    </div>

                    {(item.driveFolderUrl || item.candidate.driveFolderUrl) &&
                      isValidDriveUrl(item.driveFolderUrl || item.candidate.driveFolderUrl || '') && (
                        <a
                          href={item.driveFolderUrl || item.candidate.driveFolderUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-0.5 bg-sky-100 hover:bg-sky-200 text-sky-800 rounded font-sans font-bold flex items-center gap-1 transition text-[11px]"
                        >
                          <Folder className="w-3 h-3 text-amber-600" />
                          <span>Mở Google Drive</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                  </div>

                  {/* Audio player */}
                  <audio controls src={item.audioUrl} className="w-full mt-2 h-8" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-100 p-4 border-t border-slate-200 flex items-center justify-between">
          {history.length > 0 ? (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-rose-600 hover:text-rose-700 font-medium text-xs flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa toàn bộ lịch sử</span>
            </button>
          ) : <div />}

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-sky-800 hover:bg-sky-900 text-white font-bold rounded text-xs transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

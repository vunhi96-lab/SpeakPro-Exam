import React, { useState } from 'react';
import { Volume2, Mic, CheckCircle2, Sliders, X, AlertCircle } from 'lucide-react';

interface WindowsSoundSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WindowsSoundSettingsModal: React.FC<WindowsSoundSettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'RECORDING' | 'LEVELS'>('RECORDING');
  const [micLevel, setMicLevel] = useState<number>(100);
  const [micBoost, setMicBoost] = useState<number>(30); // +30.0 dB
  const [isSaved, setIsSaved] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleApply = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-fadeIn font-sans">
      <div className="w-full max-w-xl bg-[#f0f0f0] border-2 border-[#005a9e] shadow-2xl rounded-none text-slate-900 select-none">
        {/* Windows Title Bar */}
        <div className="bg-linear-to-r from-[#005a9e] to-[#0078d7] text-white px-3 py-1 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5" />
            <span>Mô phỏng: Thiết lập âm thanh Soundcard & Mic (Phụ lục 1 - CV 206)</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="hover:bg-rose-600 px-1.5 py-0.5 rounded-xs transition text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Windows Dialog Body */}
        <div className="p-4 bg-[#f0f0f0] text-xs">
          {/* Top Instruction Header */}
          <div className="mb-3 p-2 bg-amber-50 border border-amber-300 rounded text-amber-900 text-[11px] leading-relaxed flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Quy chuẩn Phụ lục 1 Công văn 206/QLCL-QLT:</strong> Thí sinh/Giám thị cần cài đặt Microphone level lên <strong>90 hoặc 100</strong> và Microphone Boost lên <strong>+30.0 dB</strong> để đảm bảo bản ghi âm bài nói to, rõ ràng và không bị rè/mất tiếng.
            </div>
          </div>

          {/* Windows Tabs Header */}
          <div className="flex border-b border-slate-300 gap-1 mb-3">
            <button
              type="button"
              onClick={() => setActiveTab('RECORDING')}
              className={`px-3 py-1.5 border-t border-x rounded-t text-xs font-medium ${
                activeTab === 'RECORDING'
                  ? 'bg-white border-slate-300 text-slate-900 border-b-white -mb-px font-bold'
                  : 'bg-slate-200 border-transparent text-slate-600 hover:bg-slate-100'
              }`}
            >
              Bước 2-3: Recording Devices
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('LEVELS')}
              className={`px-3 py-1.5 border-t border-x rounded-t text-xs font-medium ${
                activeTab === 'LEVELS'
                  ? 'bg-white border-slate-300 text-slate-900 border-b-white -mb-px font-bold'
                  : 'bg-slate-200 border-transparent text-slate-600 hover:bg-slate-100'
              }`}
            >
              Bước 4-5: Microphone Properties (Levels)
            </button>
          </div>

          {/* Tab 1: Recording Devices View (Phụ lục 1 trang 2, 3) */}
          {activeTab === 'RECORDING' && (
            <div className="bg-white p-3 border border-slate-300 rounded-none space-y-3">
              <p className="text-[11px] text-slate-600">
                Select a recording device below to modify its settings:
              </p>

              {/* Device item 1: Realtek Microphone */}
              <div className="p-2 border-2 border-[#0078d7] bg-[#cce4f7]/40 rounded-xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-slate-100 border border-slate-300 flex items-center justify-center">
                    <Mic className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">Microphone (High Definition Audio Device)</div>
                    <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>Default Device & Communication Device</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('LEVELS')}
                  className="px-3 py-1 bg-[#e1e1e1] hover:bg-[#e5f1fb] text-slate-900 font-medium text-xs border border-slate-400 shadow-xs"
                >
                  Properties...
                </button>
              </div>

              {/* Device item 2: Stereo Mix (Disabled) */}
              <div className="p-2 border border-slate-200 bg-slate-50 opacity-60 rounded-xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-slate-200 border border-slate-300 flex items-center justify-center">
                    <Volume2 className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <div className="font-medium text-slate-700">Stereo Mix</div>
                    <div className="text-[10px] text-slate-500">Disabled</div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 italic">Đã tắt để tránh vọng âm</span>
              </div>
            </div>
          )}

          {/* Tab 2: Levels Slider View (Phụ lục 1 trang 3, 4) */}
          {activeTab === 'LEVELS' && (
            <div className="bg-white p-4 border border-slate-300 rounded-none space-y-4">
              {/* Slider 1: Microphone (0 to 100) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-sky-600" />
                    <span>Microphone:</span>
                  </label>
                  <span className="font-mono font-bold text-slate-900 px-2 py-0.5 bg-slate-100 border rounded">
                    {micLevel}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={micLevel}
                  onChange={(e) => setMicLevel(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0078d7]"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-0.5">
                  <span>0</span>
                  <span className="text-emerald-700 font-bold">Khuyến nghị: 90 - 100</span>
                  <span>100</span>
                </div>
              </div>

              {/* Slider 2: Microphone Boost (0dB to +30dB) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-amber-600" />
                    <span>Microphone Boost:</span>
                  </label>
                  <span className="font-mono font-bold text-slate-900 px-2 py-0.5 bg-slate-100 border rounded">
                    +{micBoost}.0 dB
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="10"
                  value={micBoost}
                  onChange={(e) => setMicBoost(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0078d7]"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-0.5">
                  <span>0.0 dB</span>
                  <span>+10.0 dB</span>
                  <span>+20.0 dB</span>
                  <span className="text-emerald-700 font-bold">+30.0 dB (Yêu cầu CV 206)</span>
                </div>
              </div>

              {isSaved && (
                <div className="p-2 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs rounded flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Đã áp dụng thông số âm thanh chuẩn thành công!</span>
                </div>
              )}
            </div>
          )}

          {/* Windows Dialog Bottom Buttons: OK | Cancel | Apply */}
          <div className="mt-4 flex items-center justify-end gap-2 pt-2 border-t border-slate-300">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-1 bg-[#e1e1e1] hover:bg-[#e5f1fb] hover:border-[#0078d7] text-slate-900 font-semibold text-xs border border-slate-400 shadow-xs"
            >
              OK
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-1 bg-[#e1e1e1] hover:bg-slate-200 text-slate-900 text-xs border border-slate-400 shadow-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-5 py-1 bg-[#e1e1e1] hover:bg-[#e5f1fb] text-slate-900 text-xs border border-slate-400 shadow-xs active:bg-[#cce4f7]"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

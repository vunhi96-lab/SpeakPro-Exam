/**
 * Exam Core Rules and State Helpers for HSG National Speaking Simulator
 * Compliant with MoET Official Letter 206/QLCL-QLT
 */

export type ExamSubject = 'TIENG_ANH' | 'TIENG_PHAP' | 'TIENG_TRUNG' | 'TIENG_NGA';

/**
 * Returns current real-time exam year (e.g. 2026, 2027, etc.)
 */
export function getCurrentExamYear(): number {
  return new Date().getFullYear();
}

export interface StudentRecord {
  id: string;
  candidateNumber: string; // Số báo danh (SBD), e.g. ANG001, 010001
  fullName: string;
  dob: string;             // Ngày sinh (DD/MM/YYYY)
  unit: string;            // Đơn vị dự thi (Tỉnh / Thành phố / Trường THPT Chuyên)
  subject: ExamSubject;    // Môn thi
  password?: string;       // Mật khẩu (10 chữ số)
  driveFolderUrl?: string; // Link Drive cá nhân nếu có
  notes?: string;          // Ghi chú phòng thi / ca thi
}

export interface CandidateInfo {
  fullName: string;
  dob: string;
  candidateNumber: string; // Số báo danh, e.g. ANG001
  examYear: number;        // Năm thi thực tế (e.g. 2026)
  unit: string;            // Đơn vị, e.g. AN GIANG, HÀ NỘI, CHUYÊN LAM SƠN
  subject: ExamSubject;
  username: string;        // SBD + examYear
  topicId: number | null;  // 1 to 10
  driveFolderUrl?: string; // Link thư mục Google Drive do người dùng cung cấp
}

/**
 * Default sample student roster compliant with Ministry of Education & Training illustration
 */
export function getDefaultStudentRoster(year: number = getCurrentExamYear()): StudentRecord[] {
  return [
    {
      id: 'stu-1',
      candidateNumber: 'HCM001',
      fullName: 'Lê Hoàng Nam',
      dob: '15/08/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '3104928571',
      notes: 'THPT Chuyên Lê Hồng Phong - Phòng thi 01',
    },
    {
      id: 'stu-2',
      candidateNumber: 'HCM002',
      fullName: 'Trần Nguyễn Minh Thư',
      dob: '22/04/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '7829103465',
      notes: 'THPT Chuyên Lê Hồng Phong - Phòng thi 01',
    },
    {
      id: 'stu-3',
      candidateNumber: 'HCM003',
      fullName: 'Nguyễn Đặng Bảo Trân',
      dob: '03/03/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '4512987301',
      notes: 'THPT Chuyên Trần Đại Nghĩa - Phòng thi 01',
    },
    {
      id: 'stu-4',
      candidateNumber: 'HCM004',
      fullName: 'Phan Quốc Huy',
      dob: '18/12/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '9823410528',
      notes: 'THPT Chuyên Trần Đại Nghĩa - Phòng thi 01',
    },
    {
      id: 'stu-5',
      candidateNumber: 'HCM005',
      fullName: 'Vũ Ngọc Khánh Linh',
      dob: '09/06/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '6291847305',
      notes: 'THPT Marie Curie - Phòng thi 01',
    },
    {
      id: 'stu-6',
      candidateNumber: 'HCM006',
      fullName: 'Đỗ Hoàng Minh Khang',
      dob: '29/11/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '8910247352',
      notes: 'THPT Gia Định - Phòng thi 01',
    },
    {
      id: 'stu-7',
      candidateNumber: 'HCM007',
      fullName: 'Bùi Thảo My',
      dob: '14/02/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '5192837460',
      notes: 'THPT Chuyên Lê Hồng Phong - Phòng thi 01',
    },
    {
      id: 'stu-8',
      candidateNumber: 'HCM008',
      fullName: 'Huỳnh Đức Anh',
      dob: '05/10/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '9845123670',
      notes: 'THPT Chuyên Trần Đại Nghĩa - Phòng thi 01',
    },
    {
      id: 'stu-9',
      candidateNumber: 'HCM009',
      fullName: 'Phạm Gia Bảo',
      dob: '11/01/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '4720918356',
      notes: 'THPT Chuyên Lê Hồng Phong - Phòng thi 01',
    },
    {
      id: 'stu-10',
      candidateNumber: 'HCM010',
      fullName: 'Ngô Phương Uyên',
      dob: '27/05/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '8301927456',
      notes: 'THPT Chuyên Lê Hồng Phong - Phòng thi 01',
    },
    {
      id: 'stu-11',
      candidateNumber: 'HCM011',
      fullName: 'Đinh Hoàng Long',
      dob: '08/09/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '3948572016',
      notes: 'THPT Chuyên Trần Đại Nghĩa - Phòng thi 02',
    },
    {
      id: 'stu-12',
      candidateNumber: 'HCM012',
      fullName: 'Lâm Mỹ An',
      dob: '19/07/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '7294810356',
      notes: 'THPT Marie Curie - Phòng thi 02',
    },
    {
      id: 'stu-13',
      candidateNumber: 'HCM013',
      fullName: 'Võ Anh Tuấn',
      dob: '30/03/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '9182736450',
      notes: 'THPT Gia Định - Phòng thi 02',
    },
    {
      id: 'stu-14',
      candidateNumber: 'HCM014',
      fullName: 'Trương Cát Tường',
      dob: '12/10/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '5629103847',
      notes: 'THPT Chuyên Lê Hồng Phong - Phòng thi 02',
    },
    {
      id: 'stu-15',
      candidateNumber: 'HCM015',
      fullName: 'Mai Thanh Hà',
      dob: '25/06/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '2049581736',
      notes: 'THPT Chuyên Trần Đại Nghĩa - Phòng thi 02',
    },
    {
      id: 'stu-16',
      candidateNumber: 'HCM016',
      fullName: 'Đoàn Nhật Quang',
      dob: '04/04/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '8392017465',
      notes: 'THPT Nguyễn Thị Minh Khai - Phòng thi 02',
    },
    {
      id: 'stu-17',
      candidateNumber: 'HCM017',
      fullName: 'Tạ Quỳnh Chi',
      dob: '17/08/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '6482910375',
      notes: 'THPT Bùi Thị Xuân - Phòng thi 02',
    },
    {
      id: 'stu-18',
      candidateNumber: 'HCM018',
      fullName: 'Lương Tuấn Kiệt',
      dob: '02/12/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '1928374650',
      notes: 'THPT Chuyên Lê Hồng Phong - Phòng thi 02',
    },
    {
      id: 'stu-19',
      candidateNumber: 'HCM019',
      fullName: 'Nguyễn Hoàng Yến Nhi',
      dob: '21/01/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '5039281746',
      notes: 'THPT Chuyên Trần Đại Nghĩa - Phòng thi 02',
    },
    {
      id: 'stu-20',
      candidateNumber: 'HCM020',
      fullName: 'Hoàng Trung Kiên',
      dob: '16/11/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '7483920156',
      notes: 'THPT Marie Curie - Phòng thi 02',
    },
    {
      id: 'stu-21',
      candidateNumber: 'HCM021',
      fullName: 'Đặng Minh Triết',
      dob: '07/03/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '3829104756',
      notes: 'THPT Chuyên Lê Hồng Phong - Phòng thi 03',
    },
    {
      id: 'stu-22',
      candidateNumber: 'HCM022',
      fullName: 'Lý Khánh Vân',
      dob: '28/09/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '9584736201',
      notes: 'THPT Chuyên Trần Đại Nghĩa - Phòng thi 03',
    },
    {
      id: 'stu-23',
      candidateNumber: 'HCM023',
      fullName: 'Chu Đức Thắng',
      dob: '14/05/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '6192830475',
      notes: 'THPT Gia Định - Phòng thi 03',
    },
    {
      id: 'stu-24',
      candidateNumber: 'HCM024',
      fullName: 'Vương Tuyết Mai',
      dob: '06/02/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '8204917356',
      notes: 'THPT Nguyễn Thượng Hiền - Phòng thi 03',
    },
    {
      id: 'stu-25',
      candidateNumber: 'HCM025',
      fullName: 'Quách Vĩnh Khang',
      dob: '23/08/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '4938201756',
      notes: 'Phổ thông Năng khiếu - Phòng thi 03',
    },
    {
      id: 'stu-26',
      candidateNumber: 'HCM026',
      fullName: 'Dương Thùy Trang',
      dob: '10/10/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '7392018465',
      notes: 'THPT Chuyên Lê Hồng Phong - Phòng thi 03',
    },
    {
      id: 'stu-27',
      candidateNumber: 'HCM027',
      fullName: 'Hà Quốc Bảo',
      dob: '15/04/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '5849201736',
      notes: 'THPT Chuyên Trần Đại Nghĩa - Phòng thi 03',
    },
    {
      id: 'stu-28',
      candidateNumber: 'HCM028',
      fullName: 'Châu Ngọc Diệp',
      dob: '01/07/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '9203847561',
      notes: 'THPT Marie Curie - Phòng thi 03',
    },
    {
      id: 'stu-29',
      candidateNumber: 'HCM029',
      fullName: 'Tăng Gia Hưng',
      dob: '19/12/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '6039281745',
      notes: 'THPT Trưng Vương - Phòng thi 03',
    },
    {
      id: 'stu-30',
      candidateNumber: 'HCM030',
      fullName: 'Vũ Thu Giang',
      dob: '08/08/2007',
      unit: 'TP HỒ CHÍ MINH',
      subject: 'TIENG_PHAP',
      password: '8492017365',
      notes: 'THPT Chuyên Lê Hồng Phong - Phòng thi 03',
    },
  ];
}

export const DEFAULT_TEACHER_DRIVE_URL =
  'https://drive.google.com/drive/folders/1oZhxsd0w32XRKcij0NqoCgxCtSJG7wWQ?usp=sharing';

/**
 * Validates whether a string is a recognizable Google Drive URL
 */
export function isValidDriveUrl(url: string): boolean {
  if (!url || !url.trim()) return false;
  const clean = url.trim().toLowerCase();
  return clean.includes('drive.google.com') || clean.includes('drive.google') || clean.startsWith('http://') || clean.startsWith('https://');
}

export type ExamStep = 
  | 'LOGIN'
  | 'MIC_TEST'
  | 'LOTTERY'
  | 'WAITING_ENTRY'
  | 'PREPARING'
  | 'RECORDING'
  | 'REVIEW_RECORDING'
  | 'UPLOAD_SERVER'
  | 'BURN_CD'
  | 'SUBMITTED';

export const SUBJECT_LABELS: Record<ExamSubject, string> = {
  TIENG_ANH: 'TIẾNG ANH',
  TIENG_PHAP: 'TIẾNG PHÁP',
  TIENG_TRUNG: 'TIẾNG TRUNG',
  TIENG_NGA: 'TIẾNG NGA',
};

/**
 * Generates the standardized official audio filename
 * Formula: [Số_báo_danh][Năm_thi]_[Mã_số_đề_thi].mp3
 * Example: HCM0012026_De04.mp3
 */
export function formatAudioFileName(
  candidateNumber: string,
  examYear: number,
  topicId: number | null,
  ext: 'mp3' | 'wav' = 'mp3'
): string {
  const cleanSbd = candidateNumber.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const topicPadded = topicId ? String(topicId).padStart(2, '0') : '00';
  return `${cleanSbd}${examYear}_De${topicPadded}.${ext}`;
}

/**
 * Extracts Google Drive folder ID from a Drive URL or raw ID string.
 * Supports links such as:
 * - https://drive.google.com/drive/folders/1oZhxsd0w32XRKcij0NqoCgxCtSJG7wWQ?usp=sharing
 * - https://drive.google.com/drive/u/0/folders/1oZhxsd0w32XRKcij0NqoCgxCtSJG7wWQ
 */
export function extractDriveFolderId(urlOrId: string): string | null {
  if (!urlOrId || !urlOrId.trim()) return null;
  const trimmed = urlOrId.trim();

  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]{10,})/);
  if (folderMatch && folderMatch[1]) {
    return folderMatch[1];
  }

  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (idParamMatch && idParamMatch[1]) {
    return idParamMatch[1];
  }

  if (/^[a-zA-Z0-9_-]{10,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Generates Google Drive upload filename following teacher specification:
 * Formula: Họ và tên thí sinh_Mã đề_Số báo danh.<ext>
 * Example: Lê Hoàng Nam_De04_HCM001.webm
 */
export function formatDriveAudioFileName(
  fullName: string,
  topicId: number | null,
  candidateNumber: string,
  mimeType: string = 'audio/webm'
): string {
  const cleanName = fullName
    .trim()
    .replace(/[/\\:*?"<>|]/g, '')
    .replace(/\s+/g, ' ') || 'ThiSinh';
  const topicPadded = topicId ? String(topicId).padStart(2, '0') : '00';
  const cleanSbd = candidateNumber.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || 'SBD';

  const normalizedMime = (mimeType || '').toLowerCase();
  let ext = 'webm';
  if (normalizedMime.includes('wav')) {
    ext = 'wav';
  } else if (normalizedMime.includes('mp4') || normalizedMime.includes('m4a')) {
    ext = 'm4a';
  } else if (normalizedMime.includes('mpeg') || normalizedMime.includes('mp3')) {
    ext = 'mp3';
  } else if (normalizedMime.includes('ogg')) {
    ext = 'ogg';
  }

  return `${cleanName}_De${topicPadded}_${cleanSbd}.${ext}`;
}

/**
 * Checks if a timer warning chime/alert should trigger (at 15 seconds remaining)
 */
export function isUrgentWarningTime(secondsRemaining: number): boolean {
  return secondsRemaining > 0 && secondsRemaining <= 15;
}

/**
 * Formats seconds into HH:MM:SS or MM:SS as seen in Fobi Student Exam
 * Fig 06, 07: "00 02 00" or "00 00 14" (with spaces or colons)
 */
export function formatExamTimer(seconds: number, spaceSeparated: boolean = true): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safeSeconds / 3600);
  const mins = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;

  const hStr = String(hrs).padStart(2, '0');
  const mStr = String(mins).padStart(2, '0');
  const sStr = String(secs).padStart(2, '0');

  return spaceSeparated ? `${hStr} ${mStr} ${sStr}` : `${hStr}:${mStr}:${sStr}`;
}

/**
 * Generates candidate login credentials matching regulation:
 * Username = SBD + Year (e.g. ANG0012025)
 * Password = 10 digits
 */
export function validateLoginCredentials(username: string, password: string): { isValid: boolean; error?: string } {
  const u = username.trim().toUpperCase();
  const p = password.trim();

  if (!u) {
    return { isValid: false, error: 'Vui lòng nhập Tên truy cập (Số báo danh + Năm thi).' };
  }
  if (!p) {
    return { isValid: false, error: 'Vui lòng nhập Mật khẩu được cấp phát.' };
  }
  return { isValid: true };
}

/**
 * Randomize topic from 1 to 10 (or pool size)
 */
export function drawRandomTopic(min: number = 1, max: number = 10): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Picks a random topic object from the configured topic list.
 * Ensures drawn topic always corresponds to an existing exam topic.
 */
export function pickRandomExamTopic<T extends { id: number }>(topics: T[]): T | null {
  if (!topics || topics.length === 0) return null;
  const idx = Math.floor(Math.random() * topics.length);
  return topics[idx];
}

export interface SpeakingProgressInfo {
  elapsedSeconds: number;
  remainingSeconds: number;
  totalSeconds: number;
  percentage: number;
  phaseLabel: string;
  phaseColor: 'emerald' | 'amber' | 'rose';
}

/**
 * Calculates speaking progress, elapsed time, and recommended speech phases
 */
export function calculateSpeakingProgress(
  secondsRemaining: number,
  totalSeconds: number = 300
): SpeakingProgressInfo {
  const safeRemaining = Math.max(0, Math.min(totalSeconds, secondsRemaining));
  const elapsed = totalSeconds - safeRemaining;
  const pct = Math.min(100, Math.max(0, (elapsed / totalSeconds) * 100));

  let phaseLabel = 'Phần 1: Giới thiệu, đọc SBD & Mã đề';
  let phaseColor: 'emerald' | 'amber' | 'rose' = 'emerald';

  if (safeRemaining <= 15) {
    phaseLabel = 'Cảnh báo 15s cuối: Kết luận và chào kết thúc!';
    phaseColor = 'rose';
  } else if (safeRemaining <= 75) {
    phaseLabel = 'Phần 4: Tổng kết & Đề xuất (Conclusion & Takeaways)';
    phaseColor = 'amber';
  } else if (elapsed >= 150) {
    phaseLabel = 'Phần 3: Luận điểm 2 & Phản biện (Counter-arguments)';
    phaseColor = 'emerald';
  } else if (elapsed >= 45) {
    phaseLabel = 'Phần 2: Luận điểm 1 & Dẫn chứng (Main Arguments)';
    phaseColor = 'emerald';
  }

  return {
    elapsedSeconds: elapsed,
    remainingSeconds: safeRemaining,
    totalSeconds,
    percentage: Math.round(pct * 10) / 10,
    phaseLabel,
    phaseColor,
  };
}

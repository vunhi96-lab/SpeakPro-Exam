import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatAudioFileName,
  extractDriveFolderId,
  formatDriveAudioFileName,
  isUrgentWarningTime,
  formatExamTimer,
  validateLoginCredentials,
  drawRandomTopic,
  pickRandomExamTopic,
  calculateSpeakingProgress,
  getCurrentExamYear,
  getDefaultStudentRoster,
} from './examRules';

test('formatAudioFileName generates standardized filename compliant with MoET CV 206', () => {
  const fileName = formatAudioFileName('ANG001', 2025, 4, 'wav');
  assert.equal(fileName, 'ANG0012025_De04.wav');

  const fileNameTrimmed = formatAudioFileName(' hni 088 ', 2026, 10, 'mp3');
  assert.equal(fileNameTrimmed, 'HNI0882026_De10.mp3');

  const fallbackTopic = formatAudioFileName('DNA012', 2024, null);
  assert.equal(fallbackTopic, 'DNA0122024_De00.mp3');
});

test('extractDriveFolderId parses Drive folder URLs and raw IDs accurately', () => {
  assert.equal(
    extractDriveFolderId('https://drive.google.com/drive/folders/1oZhxsd0w32XRKcij0NqoCgxCtSJG7wWQ?usp=sharing'),
    '1oZhxsd0w32XRKcij0NqoCgxCtSJG7wWQ'
  );
  assert.equal(
    extractDriveFolderId('https://drive.google.com/drive/u/0/folders/1UYpKM3J86ULaA3CAj7S4xXY66kyLqIos'),
    '1UYpKM3J86ULaA3CAj7S4xXY66kyLqIos'
  );
  assert.equal(
    extractDriveFolderId('https://drive.google.com/open?id=1oZhxsd0w32XRKcij0NqoCgxCtSJG7wWQ'),
    '1oZhxsd0w32XRKcij0NqoCgxCtSJG7wWQ'
  );
  assert.equal(
    extractDriveFolderId('1oZhxsd0w32XRKcij0NqoCgxCtSJG7wWQ'),
    '1oZhxsd0w32XRKcij0NqoCgxCtSJG7wWQ'
  );
  assert.equal(extractDriveFolderId(''), null);
  assert.equal(extractDriveFolderId('https://example.com/not-a-drive-folder'), null);
});

test('formatDriveAudioFileName follows Họ và tên thí sinh_Mã đề_Số báo danh convention', () => {
  assert.equal(
    formatDriveAudioFileName('Lê Hoàng Nam', 4, 'HCM001', 'audio/webm'),
    'Lê Hoàng Nam_De04_HCM001.webm'
  );
  assert.equal(
    formatDriveAudioFileName('  Trần / Nguyễn: Minh * Thư? ', 10, ' hcm002 ', 'audio/wav'),
    'Trần Nguyễn Minh Thư_De10_HCM002.wav'
  );
  assert.equal(
    formatDriveAudioFileName('Phan Quốc Huy', 1, 'HCM004', 'audio/mp4'),
    'Phan Quốc Huy_De01_HCM004.m4a'
  );
  assert.equal(
    formatDriveAudioFileName('Vũ Ngọc Khánh Linh', null, 'HCM005', 'audio/mpeg'),
    'Vũ Ngọc Khánh Linh_De00_HCM005.mp3'
  );
});

test('isUrgentWarningTime triggers exactly at 15s down to 1s', () => {
  assert.equal(isUrgentWarningTime(16), false);
  assert.equal(isUrgentWarningTime(15), true);
  assert.equal(isUrgentWarningTime(10), true);
  assert.equal(isUrgentWarningTime(1), true);
  assert.equal(isUrgentWarningTime(0), false);
  assert.equal(isUrgentWarningTime(-5), false);
});

test('formatExamTimer formats timer correctly with and without spaces', () => {
  assert.equal(formatExamTimer(120, true), '00 02 00');
  assert.equal(formatExamTimer(14, true), '00 00 14');
  assert.equal(formatExamTimer(300, false), '00:05:00');
  assert.equal(formatExamTimer(0, true), '00 00 00');
});

test('validateLoginCredentials validates presence of credentials', () => {
  assert.equal(validateLoginCredentials('', '1234567890').isValid, false);
  assert.equal(validateLoginCredentials('ANG0012025', '').isValid, false);
  assert.equal(validateLoginCredentials('ANG0012025', '1234567890').isValid, true);
});

test('drawRandomTopic returns number between min and max inclusive', () => {
  for (let i = 0; i < 50; i++) {
    const topic = drawRandomTopic(1, 10);
    assert.ok(topic >= 1 && topic <= 10, `Topic ${topic} should be between 1 and 10`);
  }
});

test('pickRandomExamTopic returns an existing topic or null when empty', () => {
  assert.equal(pickRandomExamTopic([]), null);
  const sampleTopics = [{ id: 2 }, { id: 5 }, { id: 9 }];
  for (let i = 0; i < 30; i++) {
    const picked = pickRandomExamTopic(sampleTopics);
    assert.ok(picked !== null);
    assert.ok([2, 5, 9].includes(picked.id));
  }
});

test('calculateSpeakingProgress calculates accurate percentages and phase milestones', () => {
  // Start: 300s remaining = 0s elapsed (0%)
  const start = calculateSpeakingProgress(300, 300);
  assert.equal(start.elapsedSeconds, 0);
  assert.equal(start.percentage, 0);
  assert.equal(start.phaseColor, 'emerald');

  // Halfway: 150s remaining = 150s elapsed (50%)
  const halfway = calculateSpeakingProgress(150, 300);
  assert.equal(halfway.elapsedSeconds, 150);
  assert.equal(halfway.percentage, 50);
  assert.equal(halfway.phaseColor, 'emerald');

  // Warning phase: 60s remaining
  const conclusion = calculateSpeakingProgress(60, 300);
  assert.equal(conclusion.percentage, 80);
  assert.equal(conclusion.phaseColor, 'amber');

  // Critical final 15s
  const critical = calculateSpeakingProgress(12, 300);
  assert.equal(critical.percentage, 96);
  assert.equal(critical.phaseColor, 'rose');
});

test('getCurrentExamYear returns current real-time year and roster generates valid students', () => {
  const currentYear = getCurrentExamYear();
  assert.equal(currentYear, new Date().getFullYear());
  assert.ok(currentYear >= 2026);

  const roster = getDefaultStudentRoster(currentYear);
  assert.equal(roster.length, 30);
  assert.equal(roster[0].candidateNumber, 'HCM001');
  assert.equal(roster[0].subject, 'TIENG_PHAP');
  assert.equal(roster[0].unit, 'TP HỒ CHÍ MINH');
  assert.ok(roster[0].fullName.length > 0);
  assert.ok(roster[0].password && roster[0].password.length === 10);
  assert.equal(roster[29].candidateNumber, 'HCM030');
  assert.equal(roster[29].fullName, 'Vũ Thu Giang');
});


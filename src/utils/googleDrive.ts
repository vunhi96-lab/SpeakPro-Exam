import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { extractDriveFolderId } from './examRules';

export const SCOPES = ['https://www.googleapis.com/auth/drive'];

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));
provider.setCustomParameters({ prompt: 'select_account' });

// Flag to indicate if we are in the middle of a sign-in flow.
let isSigningIn = false;
// Cache the OAuth access token strictly in memory (never localStorage/sessionStorage).
let cachedAccessToken: string | null = null;
let currentGoogleUser: User | null = null;

export interface DriveAuthState {
  user: User | null;
  hasToken: boolean;
}

export const initDriveAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: (user: User | null) => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    currentGoogleUser = user;
    if (user && cachedAccessToken) {
      onAuthSuccess?.(user, cachedAccessToken);
    } else if (!user) {
      cachedAccessToken = null;
      onAuthFailure?.(null);
    } else if (!isSigningIn) {
      // User session exists from Firebase persistence, but OAuth access token is not in memory
      cachedAccessToken = null;
      onAuthFailure?.(user);
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string }> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Không lấy được quyền truy cập Google Drive từ tài khoản Google.');
    }

    cachedAccessToken = credential.accessToken;
    currentGoogleUser = result.user;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getDriveAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const getCurrentDriveUser = (): User | null => {
  return currentGoogleUser || auth.currentUser;
};

export const googleSignOut = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
  currentGoogleUser = null;
};

export function clearCachedDriveToken(): void {
  cachedAccessToken = null;
}

export class DriveAuthRequiredError extends Error {
  constructor(message = 'Cần đăng nhập tài khoản Google của giáo viên để lưu bài lên Drive.') {
    super(message);
    this.name = 'DriveAuthRequiredError';
  }
}

export interface DriveFolderCheckResult {
  id: string;
  name: string;
  canWrite: boolean;
}

export async function verifyDriveFolderAccess(driveFolderUrl: string): Promise<DriveFolderCheckResult> {
  const token = getDriveAccessToken();
  if (!token) {
    throw new DriveAuthRequiredError();
  }

  const folderId = extractDriveFolderId(driveFolderUrl);
  if (!folderId) {
    throw new Error('Đường dẫn thư mục Google Drive không hợp lệ.');
  }

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(folderId)}?fields=id,name,mimeType,capabilities(canAddChildren)&supportsAllDrives=true`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (res.status === 401) {
    clearCachedDriveToken();
    throw new DriveAuthRequiredError('Phiên đăng nhập Google đã hết hạn. Vui lòng đăng nhập lại.');
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    if (res.status === 404) {
      throw new Error('Không tìm thấy thư mục Google Drive hoặc tài khoản Google hiện tại chưa có quyền truy cập.');
    }
    throw new Error(`Không thể kiểm tra thư mục Drive (${res.status}): ${errText || res.statusText}`);
  }

  const data = (await res.json()) as {
    id: string;
    name: string;
    mimeType?: string;
    capabilities?: { canAddChildren?: boolean };
  };

  if (data.mimeType !== 'application/vnd.google-apps.folder') {
    throw new Error('Đường dẫn được cấu hình không phải là một thư mục Google Drive.');
  }

  const canWrite = data.capabilities?.canAddChildren !== false;
  if (!canWrite) {
    throw new Error(`Tài khoản hiện tại chỉ có quyền xem, chưa có quyền tải tệp lên thư mục "${data.name}".`);
  }

  return {
    id: data.id,
    name: data.name,
    canWrite,
  };
}

async function ensureTopicSubfolder(
  parentFolderId: string,
  subfolderName: string,
  token: string
): Promise<string> {
  const escapedName = subfolderName.replace(/'/g, "\\'");
  const query = `'${parentFolderId}' in parents and name = '${escapedName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;

  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)&supportsAllDrives=true&includeItemsFromAllDrives=true`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (searchRes.status === 401) {
    clearCachedDriveToken();
    throw new DriveAuthRequiredError('Phiên đăng nhập Google đã hết hạn. Vui lòng đăng nhập lại.');
  }

  if (!searchRes.ok) {
    const msg = await searchRes.text().catch(() => '');
    throw new Error(`Lỗi truy vấn thư mục mã đề trên Drive (${searchRes.status}): ${msg}`);
  }

  const searchData = (await searchRes.json()) as { files?: Array<{ id: string; name: string }> };
  if (searchData.files && searchData.files.length > 0) {
    return searchData.files[0].id;
  }

  const createRes = await fetch(
    'https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&fields=id,name',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: subfolderName,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [parentFolderId],
      }),
    }
  );

  if (createRes.status === 401) {
    clearCachedDriveToken();
    throw new DriveAuthRequiredError('Phiên đăng nhập Google đã hết hạn. Vui lòng đăng nhập lại.');
  }

  if (!createRes.ok) {
    const msg = await createRes.text().catch(() => '');
    throw new Error(`Không thể tạo thư mục ${subfolderName} trên Drive (${createRes.status}): ${msg}`);
  }

  const created = (await createRes.json()) as { id: string };
  return created.id;
}

export interface UploadToDriveParams {
  blob: Blob;
  fileName: string;
  topicSubfolderName: string;
  driveFolderUrl: string;
}

export interface UploadToDriveResult {
  fileId: string;
  fileName: string;
  subfolderName: string;
  subfolderId: string;
  webViewLink?: string;
}

export async function uploadAudioToDriveFolder({
  blob,
  fileName,
  topicSubfolderName,
  driveFolderUrl,
}: UploadToDriveParams): Promise<UploadToDriveResult> {
  const token = getDriveAccessToken();
  if (!token) {
    throw new DriveAuthRequiredError();
  }

  if (!blob || blob.size === 0) {
    throw new Error('Không tìm thấy dữ liệu âm thanh để tải lên.');
  }

  const rootFolderId = extractDriveFolderId(driveFolderUrl);
  if (!rootFolderId) {
    throw new Error('Link Google Drive giáo viên cấu hình không hợp lệ.');
  }

  const subfolderId = await ensureTopicSubfolder(rootFolderId, topicSubfolderName, token);

  const metadata = {
    name: fileName,
    parents: [subfolderId],
  };

  const formData = new FormData();
  formData.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  formData.append('file', blob, fileName);

  const uploadRes = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  if (uploadRes.status === 401) {
    clearCachedDriveToken();
    throw new DriveAuthRequiredError('Phiên đăng nhập Google đã hết hạn. Vui lòng đăng nhập lại.');
  }

  if (!uploadRes.ok) {
    const errBody = await uploadRes.text().catch(() => '');
    throw new Error(`Tải tệp lên Google Drive thất bại (${uploadRes.status}): ${errBody || uploadRes.statusText}`);
  }

  const uploaded = (await uploadRes.json()) as {
    id: string;
    name: string;
    webViewLink?: string;
  };

  return {
    fileId: uploaded.id,
    fileName: uploaded.name,
    subfolderName: topicSubfolderName,
    subfolderId,
    webViewLink: uploaded.webViewLink,
  };
}

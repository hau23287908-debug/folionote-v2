import React, { useEffect, useMemo, useState } from 'react';

interface MaterialFolder {
  id: string;
  scope: 'shared' | 'class';
  classCode: string;
  name: string;
  createdAt: string;
}

interface MaterialFile {
  id: string;
  folderId: string;
  scope: 'shared' | 'class';
  classCode: string;
  fileName: string;
  size: number;
  uploadedBy: string;
  createdAt: string;
}

interface ClassMaterialsPageProps {
  token: string | null;
  role: 'guest' | 'admin' | 'teacher' | 'student';
  studentClassName?: string;
  teacherClassCodes?: string[];
}

export function ClassMaterialsPage({
  token,
  role,
  studentClassName,
  teacherClassCodes = [],
}: ClassMaterialsPageProps) {
  const [folders, setFolders] = useState<MaterialFolder[]>([]);
  const [files, setFiles] = useState<MaterialFile[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string>('');
  const [newScope, setNewScope] = useState<'shared' | 'class'>(
    role === 'admin' ? 'shared' : 'class',
  );
  const [newClassCode, setNewClassCode] = useState<string>(teacherClassCodes[0] ?? '');
  const [newFolderName, setNewFolderName] = useState('');
  const [pickedFile, setPickedFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  const isAdmin = role === 'admin';
  const isTeacher = role === 'teacher';
  const normalizedTeacherClasses = useMemo(
    () => teacherClassCodes.map((c) => c.trim().toUpperCase()).filter(Boolean),
    [teacherClassCodes],
  );

  useEffect(() => {
    if (isTeacher) {
      setNewScope('class');
      setNewClassCode((prev) =>
        normalizedTeacherClasses.includes(prev) ? prev : normalizedTeacherClasses[0] ?? '',
      );
    }
  }, [isTeacher, normalizedTeacherClasses]);

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : undefined;

  const loadMaterials = async () => {
    setError('');
    const res = await fetch('/api/class-materials', { headers: authHeaders });
    if (!res.ok) {
      setError('Không tải được kho tài liệu.');
      return;
    }
    const data = (await res.json()) as {
      folders?: MaterialFolder[];
      files?: MaterialFile[];
    };
    const nextFolders = Array.isArray(data.folders) ? data.folders : [];
    setFolders(nextFolders);
    setFiles(Array.isArray(data.files) ? data.files : []);
    setSelectedFolderId((prev) =>
      nextFolders.some((f) => f.id === prev) ? prev : nextFolders[0]?.id ?? '',
    );
  };

  useEffect(() => {
    void loadMaterials();
  }, [token, role]);

  const canWriteFolder = (folder: MaterialFolder): boolean => {
    if (isAdmin) return true;
    if (!isTeacher || folder.scope !== 'class') return false;
    return normalizedTeacherClasses.includes(folder.classCode.trim().toUpperCase());
  };

  const sharedFolders = folders.filter((f) => f.scope === 'shared');
  const classFolders = folders.filter((f) => f.scope === 'class');
  const activeFolder = folders.find((f) => f.id === selectedFolderId) ?? null;
  const activeFiles = files.filter((f) => f.folderId === selectedFolderId);

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const scope = isAdmin ? newScope : 'class';
    const classCode = scope === 'class' ? newClassCode.trim().toUpperCase() : '';
    if (!newFolderName.trim() || (scope === 'class' && !classCode)) {
      setError('Nhập tên thư mục và mã lớp.');
      return;
    }

    const res = await fetch('/api/class-materials/folders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(authHeaders ?? {}) },
      body: JSON.stringify({ scope, classCode, name: newFolderName.trim() }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      folder?: MaterialFolder;
      error?: string;
    };
    if (!res.ok) {
      setError(data.error || 'Không tạo được thư mục.');
      return;
    }

    setNewFolderName('');
    await loadMaterials();
    if (data.folder?.id) setSelectedFolderId(data.folder.id);
  };

  const handleDeleteFolder = async (folderId: string) => {
    setError('');
    const res = await fetch(`/api/class-materials/folders/${folderId}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(data.error || 'Không xóa được thư mục.');
      return;
    }
    await loadMaterials();
  };

  const handleUploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!activeFolder || !pickedFile) return;

    const formData = new FormData();
    formData.append('folderId', activeFolder.id);
    formData.append('file', pickedFile);

    const res = await fetch('/api/class-materials/files', {
      method: 'POST',
      headers: authHeaders,
      body: formData,
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(data.error || 'Không tải tệp lên được.');
      return;
    }

    setPickedFile(null);
    await loadMaterials();
  };

  const handleDeleteFile = async (fileId: string) => {
    setError('');
    const res = await fetch(`/api/class-materials/files/${fileId}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(data.error || 'Không xóa được tài liệu.');
      return;
    }
    await loadMaterials();
  };

  const handleDownloadFile = async (item: MaterialFile) => {
    setError('');
    const res = await fetch(`/api/class-materials/files/${item.id}`, {
      headers: authHeaders,
    });
    if (!res.ok) {
      setError('Không tải được tệp này.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderFolderRow = (folder: MaterialFolder) => (
    <div
      key={folder.id}
      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-sm ${
        folder.id === selectedFolderId
          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      <button
        type="button"
        onClick={() => setSelectedFolderId(folder.id)}
        className="text-left flex-1 truncate cursor-pointer"
      >
        {folder.scope === 'class' ? `[${folder.classCode}] ` : ''}
        {folder.name}
      </button>
      {canWriteFolder(folder) && (
        <button
          type="button"
          onClick={() => handleDeleteFolder(folder.id)}
          className="text-xs text-red-500 cursor-pointer"
        >
          Xóa
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-semibold">Kho tài liệu các lớp</h1>
        {role === 'student' && studentClassName && (
          <span className="text-xs text-slate-500">Đang xem: Kho chung & lớp {studentClassName}</span>
        )}
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {(isAdmin || (isTeacher && normalizedTeacherClasses.length > 0)) && (
        <form
          onSubmit={handleCreateFolder}
          className="grid grid-cols-1 md:grid-cols-4 gap-3 border rounded-xl p-4"
        >
          {isAdmin ? (
            <select
              value={newScope}
              onChange={(e) => setNewScope(e.target.value as 'shared' | 'class')}
              className="border rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-900"
            >
              <option value="shared">Kho chung</option>
              <option value="class">Thư mục lớp</option>
            </select>
          ) : (
            <div className="border rounded-lg px-3 py-2 text-sm text-slate-500">Thư mục lớp</div>
          )}

          {(isAdmin ? newScope === 'class' : true) &&
            (isTeacher ? (
              <select
                value={newClassCode}
                onChange={(e) => setNewClassCode(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-900"
              >
                {normalizedTeacherClasses.map((code) => (
                  <option key={code} value={code}>
                    Lớp {code}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Mã lớp (vd: 12A1)"
                value={newClassCode}
                onChange={(e) => setNewClassCode(e.target.value.toUpperCase())}
                className="border rounded-lg px-3 py-2 text-sm bg-transparent"
              />
            ))}

          <input
            type="text"
            placeholder="Tên thư mục mới"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm bg-transparent"
          />

          <button
            type="submit"
            className="rounded-lg px-4 py-2 text-sm font-medium bg-blue-600 text-white cursor-pointer"
          >
            Thêm thư mục
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold">Kho chung</h2>
            {sharedFolders.length === 0 ? (
              <p className="text-xs text-slate-500">Chưa có thư mục nào.</p>
            ) : (
              sharedFolders.map(renderFolderRow)
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold">Thư mục theo lớp</h2>
            {classFolders.length === 0 ? (
              <p className="text-xs text-slate-500">Chưa có thư mục lớp nào bạn xem được.</p>
            ) : (
              classFolders.map(renderFolderRow)
            )}
          </div>
        </div>

        <div className="lg:col-span-2 border rounded-xl p-4 space-y-4">
          <h2 className="text-sm font-semibold">
            {activeFolder
              ? activeFolder.scope === 'class'
                ? `[${activeFolder.classCode}] ${activeFolder.name}`
                : `Kho chung / ${activeFolder.name}`
              : 'Chọn một thư mục bên trái'}
          </h2>

          {activeFolder && canWriteFolder(activeFolder) && (
            <form onSubmit={handleUploadFile} className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                onChange={(e) => setPickedFile(e.target.files?.[0] ?? null)}
                className="text-sm"
              />
              <button
                type="submit"
                disabled={!pickedFile}
                className="rounded-lg px-4 py-1.5 text-sm font-medium bg-blue-600 text-white disabled:opacity-50 cursor-pointer"
              >
                Đăng tài liệu
              </button>
            </form>
          )}

          <div className="space-y-2">
            {activeFiles.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 border rounded-lg px-3 py-2 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium truncate">{item.fileName}</p>
                  <p className="text-xs text-slate-500">
                    {item.uploadedBy} · {Math.max(1, Math.round(item.size / 1024))} KB
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDownloadFile(item)}
                    className="text-xs text-blue-600 cursor-pointer"
                  >
                    Tải về
                  </button>
                  {activeFolder && canWriteFolder(activeFolder) && (
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(item.id)}
                      className="text-xs text-red-500 cursor-pointer"
                    >
                      Xóa
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

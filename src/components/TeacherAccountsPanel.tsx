import React, { useEffect, useState } from 'react';

interface TeacherItem {
  id: string;
  username: string;
  fullName: string;
  classCodes: string[];
  createdAt: string;
}

export function TeacherAccountsPanel({ token }: { token: string | null }) {
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [passcode, setPasscode] = useState('');
  const [classCodesText, setClassCodesText] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadTeachers = async () => {
    if (!token) return;
    const res = await fetch('/api/admin/teachers', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const data = (await res.json()) as { teachers?: TeacherItem[] };
    setTeachers(Array.isArray(data.teachers) ? data.teachers : []);
  };

  useEffect(() => {
    void loadTeachers();
  }, [token]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    if (!token) return;

    const classCodes = classCodesText
      .split(/[,\n;]+/)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    const res = await fetch('/api/admin/teachers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ username, fullName, passcode, classCodes }),
    });

    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(data.error || 'Không tạo được tài khoản giáo viên.');
      return;
    }

    setUsername('');
    setFullName('');
    setPasscode('');
    setClassCodesText('');
    setMessage('Đã cấp tài khoản giáo viên.');
    void loadTeachers();
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/teachers/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) void loadTeachers();
  };

  return (
    <div className="border rounded-xl p-4 space-y-4">
      <h3 className="font-semibold text-base">Cấp tài khoản giáo viên</h3>

      <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          type="text"
          placeholder="Tên đăng nhập (vd: gv_toan_12a1)"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm bg-transparent"
        />
        <input
          type="text"
          placeholder="Họ và tên giáo viên"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm bg-transparent"
        />
        <input
          type="password"
          placeholder="Mật khẩu (từ 4 ký tự)"
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm bg-transparent"
        />
        <input
          type="text"
          placeholder="Mã lớp phụ trách (vd: 12A1, 12A2)"
          value={classCodesText}
          onChange={(e) => setClassCodesText(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm bg-transparent"
        />
        <button
          type="submit"
          className="md:col-span-2 rounded-lg px-4 py-2 text-sm font-medium bg-blue-600 text-white"
        >
          Tạo tài khoản giáo viên
        </button>
      </form>

      {error && <p className="text-sm text-red-500">{error}</p>}
      {message && <p className="text-sm text-emerald-600">{message}</p>}

      <div className="space-y-2">
        {teachers.map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between border rounded-lg px-3 py-2 text-sm"
          >
            <div>
              <span className="font-medium">{t.fullName}</span> ({t.username}) — Lớp:{' '}
              {t.classCodes.join(', ')}
            </div>
            <button
              type="button"
              onClick={() => handleDelete(t.id)}
              className="text-xs text-red-500"
            >
              Xóa
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

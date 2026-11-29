import React, { useEffect, useState } from 'react';
import { IdCard, ShieldCheck, Upload } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StudentIdCardModal from '../../components/StudentIdCardModal';

export default function StudentIdCardPage() {
  const { user } = useAuth();
  const [idCardData, setIdCardData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadIdCard = async () => {
      if (!user?.roll_number) {
        setError('No student roll number is linked to this account.');
        setLoading(false);
        return;
      }

      try {
        const lookup = await api.get(`/students/lookup/${encodeURIComponent(user.roll_number)}`);
        const studentId = lookup.data?.student?.id;
        if (!studentId) throw new Error('Student profile not found');

        const card = await api.get(`/students/${studentId}/id-card`);
        setIdCardData(card.data);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load your student ID card.');
      } finally {
        setLoading(false);
      }
    };

    loadIdCard();
  }, [user?.roll_number]);

  const handleUploadPhoto = async (photoBase64) => {
    if (!idCardData) return;
    try {
      await api.post(`/students/${idCardData.id}/photo`, { photo_data: photoBase64 });
      setIdCardData((previous) => ({ ...previous, profile_image_url: photoBase64 }));
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to upload photo. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[260px] items-center justify-center text-sm text-slate-500">
        Loading your student ID card...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Student ID Card</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          View, update, print or download your official college identity card.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 p-6 text-white">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10">
                <IdCard className="h-7 w-7 text-cyan-300" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Official Smart ID</p>
                <h2 className="mt-1 text-xl font-bold">{idCardData.full_name}</h2>
                <p className="mt-1 font-mono text-xs text-slate-300">Roll: {idCardData.roll_number}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-900 shadow-lg transition hover:bg-cyan-50"
              >
                <IdCard className="h-4 w-4" />
                View ID Card
              </button>
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
              >
                <Upload className="h-4 w-4" />
                Update Photo
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-px bg-slate-200 md:grid-cols-3 dark:bg-slate-800">
          <div className="bg-white p-5 dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Department</p>
            <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{idCardData.department_name}</p>
          </div>
          <div className="bg-white p-5 dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Program / Batch</p>
            <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
              {idCardData.program_name} / {idCardData.batch_name}
            </p>
          </div>
          <div className="bg-white p-5 dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Valid Until</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              {idCardData.valid_until}
            </p>
          </div>
        </div>
      </div>

      {showModal && (
        <StudentIdCardModal
          idCardData={idCardData}
          onClose={() => setShowModal(false)}
          onUploadPhoto={handleUploadPhoto}
        />
      )}
    </div>
  );
}

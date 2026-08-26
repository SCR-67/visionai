import React, { useState, useEffect } from 'react';
import { ImageUploader } from '../components/ImageUploader';
import { FaceCard } from '../components/FaceCard';
import { Modal } from '../components/Modal';
import { api, ApiError } from '../services/api';
import { RegisteredPerson } from '../types';
import { useNotification } from '../context/NotificationContext';
import {
  UserPlus,
  Users,
  Fingerprint,
  Sparkles,
  Search,
  CheckCircle2,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

export const RegisterFace: React.FC = () => {
  const [name, setName] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [registering, setRegistering] = useState<boolean>(false);

  const [registeredPeople, setRegisteredPeople] = useState<RegisteredPerson[]>([]);
  const [loadingList, setLoadingList] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const { addToast } = useNotification();

  const fetchRegisteredPeople = async () => {
    try {
      setLoadingList(true);
      const data = await api.getRegisteredFaces();
      setRegisteredPeople(data);
    } catch (err: any) {
      console.error('Failed to load registered faces:', err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchRegisteredPeople();
  }, []);

  const handleImageSelected = (file: File, url: string) => {
    setSelectedFile(file);
    setPreviewUrl(url);
  };

  const handleClearImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      addToast('Please enter the person’s name.', 'warning', 'Name Required');
      return;
    }

    if (!selectedFile) {
      addToast('Please upload a face photo for enrollment.', 'warning', 'Photo Required');
      return;
    }

    setRegistering(true);

    try {
      const response = await api.registerFace(name.trim(), selectedFile, notes.trim() || undefined);
      addToast(
        response.message || `Face for '${name}' registered successfully.`,
        'success',
        'Enrollment Complete'
      );

      // Reset form
      setName('');
      setNotes('');
      handleClearImage();

      // Refresh list
      fetchRegisteredPeople();
    } catch (err: any) {
      const msg = err instanceof ApiError ? err.message : 'Registration failed.';
      addToast(msg, 'error', 'Enrollment Error');
    } finally {
      setRegistering(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      await api.deleteRegisteredFace(deleteTarget.id);
      addToast(`'${deleteTarget.name}' was removed from the database.`, 'info', 'Record Deleted');
      setDeleteTarget(null);
      fetchRegisteredPeople();
    } catch (err: any) {
      const msg = err instanceof ApiError ? err.message : 'Deletion failed.';
      addToast(msg, 'error', 'Delete Error');
    } finally {
      setDeleting(false);
    }
  };

  const filteredPeople = registeredPeople.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <UserPlus className="w-7 h-7 text-purple-400" />
          <span>Register Face Identity</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Enroll new individuals into the VisionAI database with 128-dimensional biometric feature embeddings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Registration Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 border border-slate-800">
            <h3 className="text-base font-bold text-white mb-5 flex items-center gap-2">
              <Fingerprint className="w-5 h-5 text-indigo-400" />
              <span>Enrollment Form</span>
            </h3>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  Person Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition"
                  required
                />
              </div>

              {/* Photo Uploader */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  Face Photo <span className="text-rose-400">*</span>
                </label>
                <ImageUploader
                  onImageSelected={handleImageSelected}
                  onClear={handleClearImage}
                  selectedFile={selectedFile}
                  previewUrl={previewUrl}
                  label="Select clear face portrait"
                />
              </div>

              {/* Notes Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  Designation / Role (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Lead Researcher / Student ID: 2026"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={registering}
                className={`w-full glow-btn flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white text-sm shadow-xl transition-all ${
                  registering ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {registering ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Extracting Embeddings & Registering...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    <span>Register Face</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Registered People Gallery */}
        <div className="lg:col-span-7 space-y-5">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
            {/* Gallery Header & Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-cyan-400" />
                  <span>Enrolled Person Roster</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {registeredPeople.length} identities saved in SQLite database
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-60">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search enrolled..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Grid of Registered Cards */}
            {loadingList ? (
              <div className="p-12 text-center text-slate-400 space-y-3">
                <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto" />
                <p className="text-xs">Loading database roster...</p>
              </div>
            ) : filteredPeople.length === 0 ? (
              <div className="p-12 text-center space-y-3 rounded-2xl bg-slate-900/40 border border-slate-800">
                <Users className="w-12 h-12 text-slate-600 mx-auto" />
                <h4 className="text-sm font-bold text-slate-300">
                  {searchQuery ? 'No matching people found' : 'No People Enrolled Yet'}
                </h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  {searchQuery
                    ? 'Try searching with a different name.'
                    : 'Use the enrollment form on the left to add your first registered face.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredPeople.map((person) => (
                  <FaceCard
                    key={person.id}
                    person={person}
                    onDelete={(id, personName) => setDeleteTarget({ id, name: personName })}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Identity Removal"
      >
        <div className="space-y-4 text-sm text-slate-300">
          <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/30 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-rose-200">Delete Person Record?</p>
              <p className="text-xs text-rose-300/80 mt-1">
                Are you sure you want to remove <strong className="text-white">'{deleteTarget?.name}'</strong> and their 128-d feature embeddings from the database? This cannot be undone.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setDeleteTarget(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteConfirm}
              disabled={deleting}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition shadow-lg shadow-rose-600/30 flex items-center gap-2"
            >
              {deleting ? (
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
              <span>Confirm Delete</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

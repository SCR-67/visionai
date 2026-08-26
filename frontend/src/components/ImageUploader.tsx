import React, { useState, useRef, useCallback } from 'react';
import { UploadCloud, FileImage, X, Image as ImageIcon, Sparkles } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

interface ImageUploaderProps {
  onImageSelected: (file: File, previewUrl: string) => void;
  onClear: () => void;
  selectedFile: File | null;
  previewUrl: string | null;
  className?: string;
  label?: string;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 10;

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageSelected,
  onClear,
  selectedFile,
  previewUrl,
  className = '',
  label = 'Upload Image for AI Processing',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addToast } = useNotification();

  const validateAndProcessFile = useCallback(
    (file: File) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        addToast(
          'Please select a valid image (JPG, JPEG, PNG, or WEBP).',
          'error',
          'Invalid File Type'
        );
        return;
      }

      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        addToast(
          `Image size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds maximum limit of ${MAX_SIZE_MB}MB.`,
          'error',
          'File Too Large'
        );
        return;
      }

      const url = URL.createObjectURL(file);
      onImageSelected(file, url);
      addToast(`Image '${file.name}' loaded successfully.`, 'success', 'Image Ready');
    },
    [onImageSelected, addToast]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className={`w-full ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {!selectedFile ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all duration-300 flex flex-col items-center justify-center ${
            isDragging
              ? 'border-cyan-400 bg-cyan-950/20 scale-[1.01] shadow-2xl shadow-cyan-500/20'
              : 'border-slate-800 hover:border-indigo-500/50 bg-slate-950/40 hover:bg-slate-900/50'
          }`}
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border border-indigo-500/30 flex items-center justify-center mb-4 text-cyan-400 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-8 h-8" />
          </div>

          <h3 className="text-base sm:text-lg font-semibold text-white mb-1.5">{label}</h3>
          <p className="text-sm text-slate-400 max-w-sm mb-4">
            Drag and drop your image file here, or{' '}
            <span className="text-cyan-400 font-medium hover:underline">browse files</span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">JPG</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">JPEG</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">PNG</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">WEBP</span>
            <span className="text-slate-500">• Max 10MB</span>
          </div>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-4 sm:p-6 border border-slate-800">
          <div className="relative group overflow-hidden rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-center max-h-[380px]">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Selected Preview"
                className="max-h-[380px] w-auto max-w-full object-contain rounded-lg"
              />
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClear();
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="absolute top-3 right-3 p-2 rounded-xl bg-slate-900/90 text-rose-400 hover:text-white hover:bg-rose-600 border border-rose-500/30 backdrop-blur-md shadow-lg transition-all"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800/80">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-lg bg-indigo-950/70 border border-indigo-700/50 text-indigo-400">
                <FileImage className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{selectedFile.name}</p>
                <p className="text-xs text-slate-400">{formatFileSize(selectedFile.size)}</p>
              </div>
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium px-3 py-1.5 rounded-lg hover:bg-cyan-950/30 border border-transparent hover:border-cyan-800/50 transition"
            >
              Change Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

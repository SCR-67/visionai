import React, { useRef, useState, useEffect } from 'react';
import { FaceBoundingBox, RecognizedFace } from '../types';
import { User, CheckCircle2, XCircle } from 'lucide-react';

interface FaceBoundingBoxOverlayProps {
  imageSrc: string;
  detectedFaces?: FaceBoundingBox[];
  recognizedFaces?: RecognizedFace[];
  mode?: 'detection' | 'recognition';
}

export const FaceBoundingBoxOverlay: React.FC<FaceBoundingBoxOverlayProps> = ({
  imageSrc,
  detectedFaces = [],
  recognizedFaces = [],
  mode = 'detection',
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [scale, setScale] = useState<{ scaleX: number; scaleY: number }>({ scaleX: 1, scaleY: 1 });
  const [imgLoaded, setImgLoaded] = useState(false);

  const updateScale = () => {
    if (imgRef.current) {
      const naturalW = imgRef.current.naturalWidth;
      const naturalH = imgRef.current.naturalHeight;
      const clientW = imgRef.current.clientWidth;
      const clientH = imgRef.current.clientHeight;

      if (naturalW > 0 && naturalH > 0 && clientW > 0 && clientH > 0) {
        setScale({
          scaleX: clientW / naturalW,
          scaleY: clientH / naturalH,
        });
      }
    }
  };

  useEffect(() => {
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const handleImageLoad = () => {
    setImgLoaded(true);
    updateScale();
  };

  return (
    <div className="relative inline-block max-w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-2xl">
      <img
        ref={imgRef}
        src={imageSrc}
        alt="Analyzed target"
        onLoad={handleImageLoad}
        className="max-h-[460px] w-auto max-w-full block object-contain"
      />

      {imgLoaded && (
        <div className="absolute inset-0 pointer-events-none">
          {/* 1. Detection Mode Boxes */}
          {mode === 'detection' &&
            detectedFaces.map((face, index) => {
              const left = face.x * scale.scaleX;
              const top = face.y * scale.scaleY;
              const width = face.width * scale.scaleX;
              const height = face.height * scale.scaleY;

              return (
                <div
                  key={`detect-${index}`}
                  style={{
                    left: `${left}px`,
                    top: `${top}px`,
                    width: `${width}px`,
                    height: `${height}px`,
                  }}
                  className="absolute border-2 border-cyan-400 bg-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all duration-300 rounded-lg animate-pulse-slow"
                >
                  {/* Face Tag Badge */}
                  <div className="absolute -top-7 left-0 flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900/95 border border-cyan-400/60 text-[11px] font-bold text-cyan-300 shadow-md whitespace-nowrap">
                    <span>Face {face.face_number || index + 1}</span>
                    <span className="text-[10px] text-cyan-400 font-mono">
                      {(face.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              );
            })}

          {/* 2. Recognition Mode Boxes */}
          {mode === 'recognition' &&
            recognizedFaces.map((face, index) => {
              const left = face.x * scale.scaleX;
              const top = face.y * scale.scaleY;
              const width = face.width * scale.scaleX;
              const height = face.height * scale.scaleY;
              const isMatch = face.matched;

              const borderColor = isMatch
                ? 'border-emerald-400 bg-emerald-500/15 shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                : 'border-amber-400 bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.3)]';

              return (
                <div
                  key={`recog-${index}`}
                  style={{
                    left: `${left}px`,
                    top: `${top}px`,
                    width: `${width}px`,
                    height: `${height}px`,
                  }}
                  className={`absolute border-2 transition-all duration-300 rounded-lg ${borderColor}`}
                >
                  {/* Recognition Badge */}
                  <div
                    className={`absolute -top-8 left-0 flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold shadow-lg backdrop-blur-md whitespace-nowrap ${
                      isMatch
                        ? 'bg-slate-950/95 border border-emerald-400/80 text-emerald-300'
                        : 'bg-slate-950/95 border border-amber-400/80 text-amber-300'
                    }`}
                  >
                    {isMatch ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-amber-400" />
                    )}
                    <span>{face.identity}</span>
                    <span className="font-mono text-[10px] opacity-90">
                      ({(face.confidence * 100).toFixed(1)}%)
                    </span>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
};

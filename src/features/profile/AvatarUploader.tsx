import { AiOutlineCloudUpload } from 'react-icons/ai';
import { cn } from '@/lib/utils';
import React, { useRef } from 'react';

type Props = {
  avatarPreview: string | null;
  isDragging: boolean;
  onDragEnter: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onPickFile?: () => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fieldError?: string;
};

export const AvatarUploader: React.FC<Props> = ({
  avatarPreview,
  isDragging,
  onDragEnter,
  onDragLeave,
  onDrop,
  onPickFile,
  onFileChange,
  fieldError,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="mb-8">
      <label htmlFor="image" className="block text-sm font-medium text-gray-700">Imágen de perfil</label>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => {
          if (onPickFile) onPickFile(); else inputRef.current?.click();
        }}
        className={cn(
          'mt-1 relative flex items-center justify-center w-24 h-24 border-2 border-dashed rounded-md bg-gray-100 cursor-pointer',
          isDragging && 'border-4 border-blue-500'
        )}
      >
        {avatarPreview ? (
          <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover rounded-md" />
        ) : (
          <div className="flex flex-col items-center justify-center h-full">
            <AiOutlineCloudUpload className="text-3xl text-gray-400" />
            <p className="text-xs text-gray-500">Arrastra y suelta una imagen aquí</p>
          </div>
        )}
      </div>
      <input ref={inputRef} id="image" type="file" accept="image/*" onChange={onFileChange} className="sr-only" />
      {fieldError && <p className="mt-1 text-sm text-red-600">{fieldError}</p>}
    </div>
  );
};

export default AvatarUploader;

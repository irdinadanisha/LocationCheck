
import React, { useState, useRef, useCallback } from 'react';
import { IconUpload, IconPhoto } from './IconComponents';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      onImageUpload(file);
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [handleFileChange]);

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  if (imagePreview) {
    return (
      <div className="w-full text-center">
        <img src={imagePreview} alt="Preview" className="max-h-80 w-auto mx-auto rounded-lg shadow-lg" />
      </div>
    );
  }

  return (
    <div
      className={`w-full p-8 border-2 border-dashed rounded-lg text-center cursor-pointer transition-all duration-300
        ${isDragging ? 'border-teal-400 bg-slate-700/50' : 'border-slate-600 hover:border-slate-500 bg-slate-800/20'}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={openFileDialog}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => handleFileChange(e.target.files)}
        className="hidden"
        accept="image/*"
      />
      <div className="flex flex-col items-center justify-center gap-4 text-slate-400">
        <IconUpload className="w-12 h-12" />
        <p className="font-semibold text-lg text-slate-300">Drag & drop an image here</p>
        <p>or</p>
        <button type="button" className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-lg transition-colors inline-flex items-center gap-2">
            <IconPhoto className="w-5 h-5" />
            Click to select a file
        </button>
      </div>
    </div>
  );
};

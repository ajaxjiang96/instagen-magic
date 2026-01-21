import React, { useRef, useState } from 'react';
import { MAX_FILE_SIZE_MB, ACCEPTED_IMAGE_TYPES } from '@/lib/constants';
import { compressImage } from '@/lib/image-utils';

interface ImageUploaderProps {
  image: string | null;
  onImageChange: (base64: string | null) => void;
  isLoading: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ image, onImageChange, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError('Please upload a valid image (JPEG, PNG, WEBP).');
      return;
    }

    // Optional: Keep the original size check or relax it since we are compressing
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`File size must be less than ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    try {
      setIsCompressing(true);
      const compressedBase64 = await compressImage(file);
      onImageChange(compressedBase64);
    } catch (err) {
      console.error("Compression failed:", err);
      setError("Failed to process image. Please try another one.");
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const clearImage = () => {
    onImageChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        onChange={handleChange}
        disabled={isLoading}
      />

      {image ? (
        <div className="relative group rounded-xl overflow-hidden shadow-md border border-gray-200">
          <img
            src={image}
            alt="Uploaded preview"
            className="w-full h-64 object-cover md:h-80"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button
              onClick={clearImage}
              disabled={isLoading}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium shadow-lg transform transition hover:scale-105"
            >
              Remove Image
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`
            relative h-64 md:h-80 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200
            ${dragActive ? 'border-pink-500 bg-pink-50' : 'border-gray-300 hover:border-pink-400 hover:bg-gray-50'}
            ${error ? 'border-red-400 bg-red-50' : ''}
          `}
        >
          <div className="p-6 space-y-4">
            {isCompressing ? (
              <div className="flex flex-col items-center justify-center">
                <svg className="animate-spin h-8 w-8 text-pink-500 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-gray-500 font-medium">Compressing Image...</p>
              </div>
            ) : (
              <>
                <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${dragActive ? 'bg-pink-100 text-pink-500' : 'bg-gray-100 text-gray-500'}`}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-700">Drop your photo here</p>
                  <p className="text-sm text-gray-500 mt-1">or click to browse</p>
                </div>
              </>
            )}
            {error && <p className="text-sm text-red-500 font-medium">{error}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

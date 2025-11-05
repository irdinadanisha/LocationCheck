
import React, { useMemo } from 'react';
import type { LocationResult } from '../types';
import { Loader } from './Loader';
import { IconLocation, IconMap, IconGlobe } from './IconComponents';

interface ResultDisplayProps {
  result: LocationResult | null;
  isLoading: boolean;
  error: string | null;
  onTryAgain: () => void;
  uploadedImage: File | null;
}

const ResultCard: React.FC<{ result: LocationResult; uploadedImage: File | null }> = ({ result, uploadedImage }) => {
  const uploadedImageUrl = useMemo(() => {
    return uploadedImage ? URL.createObjectURL(uploadedImage) : '';
  }, [uploadedImage]);
  
  const placeholderImageUrls = useMemo(() => {
    return result.imageSearchQueries.map(query => 
      `https://picsum.photos/seed/${encodeURIComponent(query)}/400/300`
    );
  }, [result.imageSearchQueries]);


  return (
    <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-teal-400 mb-2">Your Image</h3>
          {uploadedImageUrl && <img src={uploadedImageUrl} alt="Uploaded place" className="rounded-xl shadow-lg w-full h-auto object-cover" />}
        </div>
        <div>
            <h2 className="text-3xl font-bold text-white mb-4">{result.placeName}</h2>
            <div className="space-y-3 text-slate-300">
              <div className="flex items-center gap-3">
                <IconLocation className="w-6 h-6 text-slate-400" />
                <span>{result.town}, {result.city}</span>
              </div>
              <div className="flex items-center gap-3">
                <IconMap className="w-6 h-6 text-slate-400" />
                <span>{result.postcode}</span>
              </div>
              <div className="flex items-center gap-3">
                <IconGlobe className="w-6 h-6 text-slate-400" />
                <span>{result.country}</span>
              </div>
            </div>
        </div>
      </div>
      <div className="space-y-6">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-teal-400 mb-2">More photos of this place</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {placeholderImageUrls.map((url, index) => (
            <img key={index} src={url} alt={`More of ${result.placeName}`} className="rounded-lg shadow-md w-full h-full object-cover aspect-square transition-transform hover:scale-105" />
          ))}
        </div>
      </div>
    </div>
  );
};

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, isLoading, error, onTryAgain, uploadedImage }) => {
  return (
    <div className="w-full bg-slate-800/50 p-6 md:p-8 rounded-2xl border border-slate-700 shadow-2xl shadow-slate-950/50">
      {isLoading && <Loader />}
      {error && !isLoading && (
        <div className="text-center text-red-400">
          <h2 className="text-2xl font-bold mb-4">Analysis Failed</h2>
          <p>{error}</p>
        </div>
      )}
      {!isLoading && result && <ResultCard result={result} uploadedImage={uploadedImage} />}

      <div className="mt-8 text-center">
        <button
          onClick={onTryAgain}
          className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-300"
        >
          Try Another Image
        </button>
      </div>
    </div>
  );
};

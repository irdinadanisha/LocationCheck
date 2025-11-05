
import React, { useState, useCallback } from 'react';
import { analyzePlace } from './services/geminiService';
import type { LocationResult } from './types';
import { ImageUploader } from './components/ImageUploader';
import { ResultDisplay } from './components/ResultDisplay';
import { IconCompass } from './components/IconComponents';

type View = 'upload' | 'result';

const App: React.FC = () => {
  const [view, setView] = useState<View>('upload');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [textInput, setTextInput] = useState<string>('');
  const [result, setResult] = useState<LocationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysis = useCallback(async () => {
    if (!imageFile) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);
    setView('result');

    try {
      const locationResult = await analyzePlace(imageFile, textInput);
      setResult(locationResult);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze the place. The location may be too obscure or the image unclear. Please try another image.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, textInput]);

  const handleTryAgain = () => {
    setView('upload');
    setImageFile(null);
    setTextInput('');
    setResult(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-4">
             <IconCompass className="w-12 h-12 text-teal-400" />
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-teal-300 to-sky-400 text-transparent bg-clip-text">
              AI Place Analyzer
            </h1>
          </div>
          <p className="text-slate-400 mt-2 text-lg">Discover the story behind any picture.</p>
        </header>

        <main className="w-full">
          {view === 'upload' ? (
            <div className="bg-slate-800/50 p-6 md:p-8 rounded-2xl border border-slate-700 shadow-2xl shadow-slate-950/50 transition-all">
              <ImageUploader onImageUpload={setImageFile} />
              {imageFile && (
                <div className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="textInput" className="block text-sm font-medium text-slate-300 mb-2">
                      Optional: Add any clues or context you have
                    </label>
                    <input
                      id="textInput"
                      type="text"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="e.g., 'I think this is in Europe' or 'Famous landmark'"
                      className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white placeholder-slate-400 focus:ring-2 focus:ring-teal-400 focus:outline-none transition"
                    />
                  </div>
                  <button
                    onClick={handleAnalysis}
                    disabled={isLoading}
                    className="w-full bg-teal-500 hover:bg-teal-600 disabled:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2"
                  >
                    Analyze Place
                  </button>
                </div>
              )}
            </div>
          ) : (
            <ResultDisplay
              result={result}
              isLoading={isLoading}
              error={error}
              onTryAgain={handleTryAgain}
              uploadedImage={imageFile}
            />
          )}
        </main>
      </div>
       <footer className="text-center mt-12 text-slate-500 text-sm">
        <p>Powered by Gemini. Discover unknown locations with the power of AI.</p>
      </footer>
    </div>
  );
};

export default App;

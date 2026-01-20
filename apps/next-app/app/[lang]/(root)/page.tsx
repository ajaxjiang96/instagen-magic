"use client"

import React, { useState } from 'react';
import { ImageUploader } from '@/components/ImageUploader';
import { ToneSelector } from '@/components/ToneSelector';
import { CaptionCard } from '@/components/CaptionCard';
import { ToneType, GeneratedCaption } from '@/types/instagen';
import { generateCaptionsAction } from '@/app/actions/instagen';
import { toast } from 'sonner';

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [tone, setTone] = useState<ToneType>(ToneType.CASUAL);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<GeneratedCaption[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!image) return;

    setIsLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await generateCaptionsAction(image, tone, description);
      if (response.success && response.data) {
        setResults(response.data);
        toast.success('Captions generated!');
      } else {
        throw new Error(response.error || 'Failed to generate captions');
      }
    } catch (err: any) {
      const msg = err.message || 'Something went wrong. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-pink-50 pb-20 pt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
            Viral Captions in <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-500">Seconds</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Upload your photo, choose a vibe, and let AI craft the perfect Instagram caption with optimized hashtags.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Input */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-pink-100 text-pink-600 text-xs font-bold mr-2">1</span>
                Upload Image
              </h2>
              <ImageUploader 
                image={image} 
                onImageChange={setImage} 
                isLoading={isLoading} 
              />
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
               <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-pink-100 text-pink-600 text-xs font-bold mr-2">2</span>
                Details & Vibe
              </h2>
              
              <div className="space-y-5">
                <div>
                  <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                    Context (Optional)
                  </label>
                  <textarea
                    id="description"
                    rows={3}
                    placeholder="e.g. Hiking trip in the Alps, promoting my new coffee shop, birthday party..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-pink-500 sm:text-sm resize-none transition-shadow focus:ring-2 focus:ring-opacity-20 outline-none"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={isLoading}
                  />
                </div>

                <ToneSelector 
                  selectedTone={tone} 
                  onSelectTone={setTone} 
                  isLoading={isLoading} 
                />
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!image || isLoading}
              className={`
                w-full py-4 px-6 rounded-xl font-bold text-lg text-white shadow-lg shadow-pink-500/30 transform transition-all duration-200
                ${!image || isLoading 
                  ? 'bg-gray-300 cursor-not-allowed shadow-none' 
                  : 'bg-gradient-to-r from-pink-500 to-violet-600 hover:scale-[1.02] hover:shadow-xl'
                }
              `}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Working Magic...
                </span>
              ) : (
                'Generate Captions 🚀'
              )}
            </button>
            
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-start">
                 <svg className="h-5 w-5 text-red-400 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                 </svg>
                 {error}
              </div>
            )}
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7">
             <div className="h-full">
              {results ? (
                <div className="space-y-6 animate-fade-in-up">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Your Captions</h2>
                    <span className="text-sm text-gray-500">{results.length} results generated</span>
                  </div>
                  <div className="grid gap-6">
                    {results.map((caption, idx) => (
                      <CaptionCard key={idx} caption={caption} index={idx} />
                    ))}
                  </div>
                  
                  <div className="mt-8 p-6 bg-indigo-50 rounded-2xl border border-indigo-100 text-center">
                    <p className="text-indigo-900 font-medium mb-2">Want different results?</p>
                    <button 
                      onClick={handleGenerate}
                      className="text-indigo-600 font-semibold hover:text-indigo-800 underline decoration-2 underline-offset-2"
                    >
                      Regenerate with same settings
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 bg-white/50 border border-dashed border-gray-300 rounded-3xl">
                  {!isLoading ? (
                    <>
                      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                        <span className="text-3xl">📸</span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">Ready to Create?</h3>
                      <p className="text-gray-500 max-w-sm mx-auto">
                        Upload an image on the left and select your preferred tone to generate engaging captions.
                      </p>
                    </>
                  ) : (
                    <div className="text-center">
                      <div className="w-20 h-20 mx-auto relative mb-6">
                        <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-pink-500 rounded-full border-t-transparent animate-spin"></div>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">Analyzing Image...</h3>
                      <p className="text-gray-500">Detecting objects, mood, and style.</p>
                    </div>
                  )}
                </div>
              )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
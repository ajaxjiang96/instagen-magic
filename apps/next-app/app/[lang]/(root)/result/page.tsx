"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GeneratedCaption } from '@/types/instagen';
import { InstagramPreview } from '@/components/InstagramPreview';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function ResultPage() {
  const router = useRouter();
  const [results, setResults] = useState<GeneratedCaption[] | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [selectedindex, setSelectedIndex] = useState<number>(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    const storedResults = sessionStorage.getItem('instagen_results');
    const storedImage = sessionStorage.getItem('instagen_image');

    if (!storedResults || !storedImage) {
      router.push('/');
      return;
    }

    try {
      setResults(JSON.parse(storedResults));
      setImage(storedImage);
    } catch (e) {
      router.push('/');
    }
  }, [router]);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Caption copied!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!results || !image) return null;

  const selectedCaption = results[selectedindex];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 pb-20 pt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button 
          variant="ghost" 
          className="mb-6 hover:bg-gray-100"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Generator
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 lg:h-[calc(100vh-200px)] lg:min-h-[600px]">
          {/* Left Column: List of Results */}
          <div className="lg:col-span-5 flex flex-col h-full overflow-hidden bg-white rounded-2xl shadow-sm border border-gray-100 order-2 lg:order-1">
            <div className="p-6 border-b border-gray-100 bg-white z-10">
              <h2 className="text-xl font-bold text-gray-900">Generated Captions</h2>
              <p className="text-sm text-gray-500">Select a caption to preview</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[500px] lg:max-h-none">
              {results.map((caption, idx) => (
                <div 
                  key={idx}
                  onClick={() => setSelectedIndex(idx)}
                  className={`
                    p-4 rounded-xl border transition-all cursor-pointer relative group
                    ${selectedindex === idx 
                      ? 'border-pink-500 bg-pink-50 ring-1 ring-pink-500' 
                      : 'border-gray-200 hover:border-pink-200 hover:bg-gray-50'
                    }
                  `}
                >
                  <div className="pr-8">
                    <p className="text-gray-900 text-sm line-clamp-3 mb-2">{caption.text}</p>
                    <p className="text-pink-600 text-xs font-medium truncate">
                      {caption.hashtags.map(t => t.startsWith('#') ? t : `#${t}`).join(' ')}
                    </p>
                  </div>
                  
                  <div className="absolute top-4 right-4">
                     <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 hover:bg-white/50"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(`${caption.text}\n\n${caption.hashtags.map(t => t.startsWith('#') ? t : `#${t}`).join(' ')}`, idx);
                      }}
                    >
                      {copiedIndex === idx ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Preview */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-gray-100/50 rounded-2xl border border-dashed border-gray-200 p-4 sm:p-8 order-1 lg:order-2">
            <div className="w-full max-w-md">
               <div className="mb-4 text-center lg:text-left">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Instagram Preview</h3>
               </div>
               <InstagramPreview image={image} caption={selectedCaption} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

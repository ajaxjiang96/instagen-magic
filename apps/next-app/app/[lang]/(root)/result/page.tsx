"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GeneratedCaption } from '@/types/instagen';
import { InstagramPreview } from '@/components/InstagramPreview';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { ArrowLeft, Copy, Check, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function ResultPage() {
  const router = useRouter();
  const [results, setResults] = useState<GeneratedCaption[] | null>(null);
  const [image, setImage] = useState<string | null>(null);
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

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 pb-20 pt-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button 
          variant="ghost" 
          className="mb-6 hover:bg-gray-100"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Generator
        </Button>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Generated Captions</h2>
            <p className="text-sm text-gray-500">Here are your custom captions. Preview to see how they look on Instagram.</p>
          </div>
          
          <div className="divide-y divide-gray-100">
            {results.map((caption, idx) => {
              const fullCaption = `${caption.text}\n\n${caption.hashtags.map(t => t.startsWith('#') ? t : `#${t}`).join(' ')}`;
              
              return (
                <div key={idx} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
                    <div className="flex-1 space-y-2">
                      <p className="text-gray-900 text-base leading-relaxed whitespace-pre-line">{caption.text}</p>
                      <p className="text-pink-600 text-sm font-medium">
                        {caption.hashtags.map(t => t.startsWith('#') ? t : `#${t}`).join(' ')}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                         <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                           {caption.vibe}
                         </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto mt-4 sm:mt-0">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" className="flex-1 sm:flex-none">
                            <Eye className="w-4 h-4 mr-2" />
                            Preview
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Instagram Preview</DialogTitle>
                          </DialogHeader>
                          <div className="mt-4">
                            <InstagramPreview image={image} caption={caption} />
                            <div className="mt-4 flex justify-end">
                               <Button
                                onClick={() => handleCopy(fullCaption, idx)}
                                className="w-full sm:w-auto"
                              >
                                {copiedIndex === idx ? (
                                  <>
                                    <Check className="w-4 h-4 mr-2" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-4 h-4 mr-2" />
                                    Copy Caption
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="secondary"
                        className="flex-1 sm:flex-none"
                        onClick={() => handleCopy(fullCaption, idx)}
                      >
                        {copiedIndex === idx ? (
                          <>
                            <Check className="w-4 h-4 mr-2" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
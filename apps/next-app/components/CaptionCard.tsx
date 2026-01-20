import React, { useState } from 'react';
import { GeneratedCaption } from '@/types/instagen';

interface CaptionCardProps {
  caption: GeneratedCaption;
  index: number;
}

export const CaptionCard: React.FC<CaptionCardProps> = ({ caption, index }) => {
  const [copiedText, setCopiedText] = useState(false);
  const [copiedTags, setCopiedTags] = useState(false);

  const copyToClipboard = async (text: string, isTags: boolean) => {
    try {
      await navigator.clipboard.writeText(text);
      if (isTags) {
        setCopiedTags(true);
        setTimeout(() => setCopiedTags(false), 2000);
      } else {
        setCopiedText(true);
        setTimeout(() => setCopiedText(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const fullText = `${caption.text}\n\n${caption.cta}`;
  const hashtagsString = caption.hashtags.map(tag => tag.startsWith('#') ? tag : `#${tag}`).join(' ');

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
          Option {index + 1}: {caption.vibe}
        </span>
        <button
          onClick={() => copyToClipboard(fullText, false)}
          className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${copiedText ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          {copiedText ? 'Copied!' : 'Copy Text'}
        </button>
      </div>

      <div className="space-y-4">
        <div className="prose prose-sm text-gray-800">
          <p className="whitespace-pre-line leading-relaxed">{caption.text}</p>
          <p className="font-medium text-indigo-600">{caption.cta}</p>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Hashtags</span>
            <button
              onClick={() => copyToClipboard(hashtagsString, true)}
              className={`text-xs font-medium transition-colors ${copiedTags ? 'text-green-600' : 'text-indigo-500 hover:text-indigo-700'}`}
            >
              {copiedTags ? 'Copied Tags!' : 'Copy Tags'}
            </button>
          </div>
          <p className="text-xs text-blue-500 leading-relaxed font-mono bg-blue-50 p-3 rounded-lg break-words">
            {hashtagsString}
          </p>
        </div>
      </div>
    </div>
  );
};

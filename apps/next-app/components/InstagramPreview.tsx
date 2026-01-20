import React from 'react';
import { GeneratedCaption } from '@/types/instagen';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InstagramPreviewProps {
  image: string;
  caption: GeneratedCaption;
  className?: string;
}

export function InstagramPreview({ image, caption, className }: InstagramPreviewProps) {
  return (
    <div className={cn("bg-white border border-gray-200 rounded-sm max-w-[470px] mx-auto w-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-tr from-yellow-400 to-pink-600 p-[2px] rounded-full">
            <div className="w-full h-full bg-white rounded-full p-[2px]">
              <div className="w-full h-full bg-gray-200 rounded-full overflow-hidden">
                {/* Placeholder Avatar */}
                <div className="w-full h-full bg-gray-300" />
              </div>
            </div>
          </div>
          <span className="text-sm font-semibold text-gray-900">your_username</span>
        </div>
        <MoreHorizontal className="w-5 h-5 text-gray-900" />
      </div>

      {/* Image */}
      <div className="aspect-square w-full bg-gray-100 relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={image} 
          alt="Post preview" 
          className="w-full h-full object-cover"
        />
      </div>

      {/* Actions */}
      <div className="p-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-4">
            <Heart className="w-6 h-6 text-gray-900 hover:text-gray-600 cursor-pointer" />
            <MessageCircle className="w-6 h-6 text-gray-900 hover:text-gray-600 cursor-pointer" />
            <Send className="w-6 h-6 text-gray-900 hover:text-gray-600 cursor-pointer" />
          </div>
          <Bookmark className="w-6 h-6 text-gray-900 hover:text-gray-600 cursor-pointer" />
        </div>

        {/* Likes */}
        <div className="mb-2">
          <span className="text-sm font-semibold text-gray-900">1,234 likes</span>
        </div>

        {/* Caption */}
        <div className="space-y-1">
          <p className="text-sm text-gray-900">
            <span className="font-semibold mr-2">your_username</span>
            {caption.text}
          </p>
          <p className="text-sm text-blue-900/80">
            {caption.hashtags.map(tag => tag.startsWith('#') ? tag : `#${tag}`).join(' ')}
          </p>
        </div>
        
        {/* Timestamp */}
        <div className="mt-2">
           <p className="text-[10px] text-gray-500 uppercase tracking-wide">2 HOURS AGO</p>
        </div>
      </div>
    </div>
  );
}

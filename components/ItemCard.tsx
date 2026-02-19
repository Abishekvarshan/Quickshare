
import React from 'react';
import { SharedItem } from '../types';
import { ExternalLink, FileText, Image as ImageIcon, Link as LinkIcon, Clock, Trash2, Download, Copy, Check } from 'lucide-react';

interface ItemCardProps {
  item: SharedItem;
  onDelete: (id: string) => void;
}

const ItemCard: React.FC<ItemCardProps> = ({ item, onDelete }) => {
  const [copied, setCopied] = React.useState(false);
  const isExpired = Date.now() > item.expiresAt;

  const formatDisplayName = (name: string, maxLen = 34) => {
    const trimmed = name.trim();
    if (trimmed.length <= maxLen) return trimmed;

    // Keep the extension visible when truncating (e.g. very_long_name… .pdf)
    const lastDot = trimmed.lastIndexOf('.');
    const hasExt = lastDot > 0 && lastDot < trimmed.length - 1;
    if (!hasExt) return `${trimmed.slice(0, Math.max(0, maxLen - 1))}…`;

    const base = trimmed.slice(0, lastDot);
    const ext = trimmed.slice(lastDot); // includes '.'
    const roomForBase = maxLen - ext.length - 1; // 1 for ellipsis
    if (roomForBase <= 4) {
      // If maxLen is too small, fall back to simple truncation
      return `${trimmed.slice(0, Math.max(0, maxLen - 1))}…`;
    }
    return `${base.slice(0, roomForBase)}…${ext}`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(item.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getTimeLeft = () => {
    const diff = item.expiresAt - Date.now();
    if (diff <= 0) return 'Expired';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m left`;
  };

  const getIcon = () => {
    switch (item.type) {
      case 'image': return <ImageIcon className="w-5 h-5 text-purple-500" />;
      case 'document': return <FileText className="w-5 h-5 text-blue-500" />;
      case 'link': return <LinkIcon className="w-5 h-5 text-indigo-500" />;
      default: return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  if (isExpired) return null;

  const displayTitle =
    item.title || item.fileName || (item.type === 'link' ? 'Shared Link' : 'Shared Note');
  const displayTitleText = formatDisplayName(displayTitle);

  return (
    <div className="group relative bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-4 md:p-5 flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="p-2.5 bg-gray-50 rounded-xl group-hover:scale-110 transition-transform">
            {getIcon()}
          </div>
          <div className="flex flex-col min-w-0">
            <h3
              className="font-semibold text-gray-800 truncate leading-tight"
              title={displayTitle}
            >
              {displayTitleText}
            </h3>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
              <Clock className="w-3 h-3" />
              {getTimeLeft()}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-1 shrink-0">
          <button 
            onClick={handleCopy}
            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Copy Link/Content"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </button>
          <button 
            onClick={() => onDelete(item.id)}
            className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            title="Remove Item"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {item.type === 'image' && (
        <div className="relative rounded-xl overflow-hidden aspect-video bg-gray-100 border border-gray-100">
          <img 
            src={item.content} 
            alt={item.title} 
            className="w-full h-full object-contain"
            loading="lazy"
          />
          <a 
            href={item.content} 
            target="_blank" 
            rel="noopener noreferrer"
            className="absolute bottom-2 right-2 p-2 bg-white/90 backdrop-blur shadow-sm rounded-lg text-gray-700 hover:bg-white transition-colors"
          >
            <Download className="w-4 h-4" />
          </a>
        </div>
      )}

      {item.metadata?.summary && (
        <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
          {item.metadata.summary}
        </p>
      )}

      <div className="mt-1 flex items-center gap-2">
        <a 
          href={item.content} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex-1 px-4 py-2.5 bg-indigo-50 text-indigo-700 text-sm font-semibold rounded-xl hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2"
        >
          {item.type === 'link' ? 'Visit Link' : 'Open Resource'}
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};

export default ItemCard;

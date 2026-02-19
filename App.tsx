
import React, { useState, useEffect, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, push, onValue, remove } from 'firebase/database';
import { AppConfig, SharedItem, ItemType } from './types';
import SetupModal from './components/SetupModal';
import ItemCard from './components/ItemCard';
import { uploadToCloudinary } from './services/cloudinaryService';
import { 
  Send, 
  Paperclip, 
  Share2, 
  Settings, 
  Plus, 
  Link as LinkIcon,
  Loader2,
  Smartphone,
  Laptop
} from 'lucide-react';

const DEFAULT_CONFIG: AppConfig = {
  firebaseConfig: {
    apiKey: "AIzaSyAV_ss7BPkjRNl5rkPiGUSmAiQqygsUvvw",
    authDomain: "react-native-56bc4.firebaseapp.com",
    projectId: "react-native-56bc4",
    storageBucket: "react-native-56bc4.firebasestorage.app",
    messagingSenderId: "750826466382",
    appId: "1:750826466382:web:837f3711cdd17a65ae671f",
    databaseURL: "https://react-native-56bc4-default-rtdb.asia-southeast1.firebasedatabase.app"
  },
  cloudinary: {
    cloudName: "dot8fweys",
    uploadPreset: "datafolder"
  }
};

const normalizeConfig = (cfg: AppConfig): AppConfig => {
  const dbUrl = (cfg.firebaseConfig.databaseURL || '').trim();
  if (dbUrl === 'https://react-native-56bc4-default-rtdb.firebaseio.com' || !dbUrl) {
    return {
      ...cfg,
      firebaseConfig: {
        ...cfg.firebaseConfig,
        databaseURL: 'https://react-native-56bc4-default-rtdb.asia-southeast1.firebasedatabase.app'
      }
    };
  }
  return cfg;
};

const App: React.FC = () => {
  const [config, setConfig] = useState<AppConfig | null>(() => {
    const saved = localStorage.getItem('quickshare_config');
    return saved ? normalizeConfig(JSON.parse(saved)) : DEFAULT_CONFIG;
  });
  
  const [items, setItems] = useState<SharedItem[]>([]);
  const [inputText, setInputText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const getBasicTitleAndSummary = (content: string, type: ItemType): { title: string; summary: string } => {
    if (type === 'link') {
      try {
        const url = new URL(content);
        return { title: url.hostname || 'Shared Link', summary: '' };
      } catch {
        return { title: 'Shared Link', summary: '' };
      }
    }
    const trimmed = content.trim();
    const title = trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : (trimmed || 'Shared Text');
    return { title, summary: '' };
  };

  useEffect(() => {
    if (!config) return;
    try {
      const app = getApps().length > 0 ? getApp() : initializeApp(config.firebaseConfig);
      const db = getDatabase(app);
      const itemsRef = ref(db, 'data');

      const unsubscribe = onValue(itemsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const loadedItems: SharedItem[] = Object.entries(data).map(([id, val]: [string, any]) => ({
            id,
            ...val
          }));
          const now = Date.now();
          const activeItems = loadedItems
            .filter(item => item.expiresAt > now)
            .sort((a, b) => b.createdAt - a.createdAt);
          setItems(activeItems);
        } else {
          setItems([]);
        }
      });
      return () => unsubscribe();
    } catch (error) {
      console.error("Firebase initialization failed:", error);
    }
  }, [config]);

  const saveConfig = (newConfig: AppConfig) => {
    localStorage.setItem('quickshare_config', JSON.stringify(newConfig));
    setConfig(newConfig);
    setIsSetupOpen(false);
    window.location.reload(); 
  };

  const handleSendText = async () => {
    if (!inputText.trim() || !config) return;
    const text = inputText.trim();
    setInputText('');
    const isUrl = /^(https?:\/\/[^\s]+)$/.test(text);
    const type: ItemType = isUrl ? 'link' : 'text';
    try {
      const analysis = getBasicTitleAndSummary(text, type);
      const app = getApp();
      const db = getDatabase(app);
      const itemsRef = ref(db, 'data');
      const now = Date.now();
      await push(itemsRef, {
        type,
        content: text,
        title: analysis.title,
        createdAt: now,
        expiresAt: now + (24 * 60 * 60 * 1000),
        metadata: { summary: analysis.summary }
      });
    } catch (err) {
      console.error("Failed to share:", err);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !config) return;
    setIsUploading(true);
    try {
      const result = await uploadToCloudinary(file, config.cloudinary.cloudName, config.cloudinary.uploadPreset);
      const type: ItemType = file.type.startsWith('image/') ? 'image' : 'document';
      const db = getDatabase(getApp());
      const now = Date.now();
      await push(ref(db, 'data'), {
        type,
        content: result.secure_url,
        title: file.name,
        fileName: file.name,
        createdAt: now,
        expiresAt: now + (24 * 60 * 60 * 1000),
        metadata: { mimeType: file.type, size: file.size }
      });
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Upload failed. Please check your Cloudinary configuration.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const deleteItem = async (id: string) => {
    if (!config) return;
    try {
      await remove(ref(getDatabase(getApp()), `data/${id}`));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      {/* Header - Compact and Sticky */}
      <header className="flex-none z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-1.5 rounded-lg">
            <Share2 className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold text-slate-800 tracking-tight">QuickShare</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-500 uppercase">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span>Syncing</span>
          </div>
          <button 
            onClick={() => setIsSetupOpen(true)}
            className="p-2 text-slate-400 hover:text-indigo-600 rounded-full transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Feed - Scrollable Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth pb-4 pt-4 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {items.length === 0 && config && (
            <div className="flex flex-col items-center justify-center py-24 text-center space-y-4 opacity-40">
              <div className="p-6 border-2 border-dashed border-slate-300 rounded-3xl">
                <Plus className="w-12 h-12 text-slate-400" />
              </div>
              <p className="text-slate-500 font-medium">No items shared yet.<br/>Start by pasting a link or uploading a file.</p>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map(item => (
              <ItemCard key={item.id} item={item} onDelete={deleteItem} />
            ))}
          </div>
        </div>
      </main>

      {/* Footer / Input Bar - WhatsApp Style */}
      {config && (
        <footer className="flex-none bg-white border-t border-slate-200 p-3 md:p-4 z-40 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="max-w-4xl mx-auto flex items-end gap-2 md:gap-3 pb-[env(safe-area-inset-bottom)]">
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="flex-none p-3 bg-slate-100 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all disabled:opacity-50 h-12 w-12 flex items-center justify-center"
              title="Upload File"
            >
              {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              onChange={handleFileUpload}
            />

            <div className="flex-1 min-w-0 bg-slate-100 rounded-2xl border border-transparent focus-within:border-indigo-300 focus-within:bg-white transition-all overflow-hidden flex items-center px-1">
              <input 
                type="text" 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
                placeholder="Type or paste here..."
                className="w-full py-3 px-3 bg-transparent outline-none text-[15px] md:text-base font-medium placeholder:text-slate-400"
              />
              <div className="px-2 text-slate-300">
                <LinkIcon className="w-4 h-4" />
              </div>
            </div>

            <button 
              onClick={handleSendText}
              disabled={!inputText.trim()}
              className="flex-none p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-50 disabled:shadow-none h-12 w-12 flex items-center justify-center"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <div className="h-[env(safe-area-inset-bottom)]" />
        </footer>
      )}

      <SetupModal 
        isOpen={isSetupOpen} 
        onSave={saveConfig} 
        initialConfig={config}
      />
    </div>
  );
};

export default App;

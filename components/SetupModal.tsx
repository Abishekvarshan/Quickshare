
import React, { useState } from 'react';
import { AppConfig } from '../types';
import { X, ExternalLink, Settings2, Database, UploadCloud } from 'lucide-react';

interface SetupModalProps {
  onSave: (config: AppConfig) => void;
  isOpen: boolean;
  initialConfig?: AppConfig | null;
}

const SetupModal: React.FC<SetupModalProps> = ({ onSave, isOpen, initialConfig }) => {
  const [activeTab, setActiveTab] = useState<'firebase' | 'cloudinary'>('firebase');
  const [config, setConfig] = useState<AppConfig>(initialConfig || {
    firebaseConfig: {
      apiKey: '',
      authDomain: '',
      databaseURL: '',
      projectId: '',
      storageBucket: '',
      messagingSenderId: '',
      appId: '',
    },
    cloudinary: {
      cloudName: '',
      uploadPreset: '',
    }
  });

  const handleFirebaseChange = (key: keyof AppConfig['firebaseConfig'], value: string) => {
    setConfig(prev => ({
      ...prev,
      firebaseConfig: { ...prev.firebaseConfig, [key]: value }
    }));
  };

  const handleCloudinaryChange = (key: keyof AppConfig['cloudinary'], value: string) => {
    setConfig(prev => ({
      ...prev,
      cloudinary: { ...prev.cloudinary, [key]: value }
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-100 p-2 rounded-lg">
              <Settings2 className="w-5 h-5 text-indigo-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Application Setup</h2>
          </div>
        </div>

        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveTab('firebase')}
            className={`flex-1 py-4 text-sm font-medium transition-colors border-b-2 flex items-center justify-center gap-2 ${
              activeTab === 'firebase' ? 'border-indigo-500 text-indigo-600 bg-indigo-50/30' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Database className="w-4 h-4" />
            Firebase (Metadata)
          </button>
          <button
            onClick={() => setActiveTab('cloudinary')}
            className={`flex-1 py-4 text-sm font-medium transition-colors border-b-2 flex items-center justify-center gap-2 ${
              activeTab === 'cloudinary' ? 'border-indigo-500 text-indigo-600 bg-indigo-50/30' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            Cloudinary (Files)
          </button>
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {activeTab === 'firebase' ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 mb-4 bg-amber-50 p-3 rounded-lg border border-amber-100 flex items-start gap-2">
                <span className="text-amber-500 font-bold">!</span>
                Metadata is stored in Firebase Realtime Database. Set rules to public for easy use, or restrict by IP.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(Object.keys(config.firebaseConfig) as Array<keyof AppConfig['firebaseConfig']>).map(key => (
                  <div key={key} className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{key}</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm"
                      placeholder={`Enter ${key}...`}
                      value={config.firebaseConfig[key]}
                      onChange={(e) => handleFirebaseChange(key, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-indigo-50 p-4 rounded-xl space-y-3">
                <h3 className="font-semibold text-indigo-900 text-sm">How to get these?</h3>
                <ol className="text-xs text-indigo-800 list-decimal list-inside space-y-1 opacity-80">
                  <li>Log in to Cloudinary.</li>
                  <li>"Cloud Name" is on your dashboard.</li>
                  <li>Go to Settings &gt; Upload &gt; Add Upload Preset.</li>
                  <li>Set mode to "Unsigned" and save the name.</li>
                </ol>
              </div>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Cloud Name</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm"
                    placeholder="e.g. dm1234abc"
                    value={config.cloudinary.cloudName}
                    onChange={(e) => handleCloudinaryChange('cloudName', e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Upload Preset (Unsigned)</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm"
                    placeholder="e.g. quickshare_preset"
                    value={config.cloudinary.uploadPreset}
                    onChange={(e) => handleCloudinaryChange('uploadPreset', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-3">
          <button
            onClick={() => onSave(config)}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md shadow-indigo-200 transition-all flex items-center gap-2"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};

export default SetupModal;

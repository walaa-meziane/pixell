import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api';
import { motion } from 'framer-motion';
import { Camera, Globe, Save, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Settings() {
  const { t, i18n } = useTranslation();
  const { user, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  const handleSave = async () => {
    setLoading(true);
    setSuccess(false);
    try {
      if (image) {
        const formData = new FormData();
        formData.append('profile_image', image);
        await authApi.updateProfile(formData);
        await refreshProfile();
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to update profile', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">{t('profile_settings')}</h2>
        {success && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-emerald-400 bg-emerald-400/10 px-4 py-2 rounded-xl border border-emerald-400/20"
          >
            <CheckCircle2 size={18} />
            <span className="text-sm font-bold">{t('save_changes')}!</span>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Picture Section */}
        <div className="lg:col-span-1">
          <div className="liquid-glass p-8 rounded-3xl border border-white/5 flex flex-col items-center">
            <div className="relative group">
              <div className="w-40 h-40 rounded-3xl border-2 border-cyan-400/30 overflow-hidden bg-slate-900 flex items-center justify-center">
                {preview || user?.profile_image ? (
                  <img 
                    src={preview || (user?.profile_image?.startsWith('http') ? user.profile_image : `http://localhost:8080${user?.profile_image}`)} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-5xl font-bold text-cyan-400 uppercase">{user?.username?.[0]}</span>
                )}
              </div>
              <label className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer rounded-3xl">
                <Camera className="text-white w-8 h-8" />
                <input type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
              </label>
            </div>
            <p className="text-slate-400 text-xs mt-6 text-center">{t('upload_picture')}</p>
          </div>
        </div>

        {/* Language & Preferences Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="liquid-glass p-8 rounded-3xl border border-white/5 space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-cyan-400">
                <Globe size={20} />
                <h3 className="font-bold">{t('change_language')}</h3>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                {[
                  { code: 'en', label: 'English', flag: '🇺🇸' },
                  { code: 'fr', label: 'Français', flag: '🇫🇷' },
                ].map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${
                      i18n.language === lang.code 
                        ? 'bg-cyan-400/10 border-cyan-400 text-cyan-400' 
                        : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <span className="text-2xl">{lang.flag}</span>
                    <span className="text-sm font-bold">{lang.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-white/5">
              <button
                onClick={handleSave}
                disabled={loading || (!image)}
                className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                ) : (
                  <>
                    <Save size={20} />
                    {t('save_changes')}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Send, 
  Image as ImageIcon, 
  Upload, 
  Sparkles, 
  Instagram, 
  Linkedin, 
  Twitter, 
  Facebook, 
  Loader2,
  Check,
  ChevronRight,
  RefreshCw,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { cn } from './lib/utils';
import { 
  generatePostContent, 
  generateImage, 
  SocialPlatform, 
  ToneOfVoice, 
  PostContent 
} from './services/ai';

const PLATFORMS: { id: SocialPlatform; icon: React.ElementType; color: string }[] = [
  { id: 'Instagram', icon: Instagram, color: 'text-pink-500' },
  { id: 'LinkedIn', icon: Linkedin, color: 'text-blue-600' },
  { id: 'Twitter', icon: Twitter, color: 'text-sky-500' },
  { id: 'Facebook', icon: Facebook, color: 'text-blue-700' },
];

const TONES: ToneOfVoice[] = ['Professional', 'Casual', 'Inspirational', 'Funny', 'Urgent'];

export default function App() {
  const [topic, setTopic] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>(['Instagram']);
  const [selectedTone, setSelectedTone] = useState<ToneOfVoice>('Professional');
  const [additionalInfo, setAdditionalInfo] = useState('');
  
  const [isGeneratingText, setIsGeneratingText] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedPosts, setGeneratedPosts] = useState<PostContent[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [activePreviewPlatform, setActivePreviewPlatform] = useState<SocialPlatform>('Instagram');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTogglePlatform = (platform: SocialPlatform) => {
    setSelectedPlatforms(prev => 
      prev.includes(platform) 
        ? prev.filter(p => p !== platform) 
        : [...prev, platform]
    );
  };

  const handleGeneratePosts = async () => {
    if (!topic || selectedPlatforms.length === 0) return;
    
    setIsGeneratingText(true);
    try {
      const posts = await generatePostContent(topic, selectedPlatforms, selectedTone, additionalInfo);
      setGeneratedPosts(posts);
      if (posts.length > 0) {
        setActivePreviewPlatform(posts[0].platform);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingText(false);
    }
  };

  const handleGenerateAIImage = async () => {
    if (!topic) return;
    setIsGeneratingImage(true);
    try {
      const imageUrl = await generateImage(topic);
      if (imageUrl) setImagePreview(imageUrl);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const activePost = generatedPosts.find(p => p.platform === activePreviewPlatform);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">SocialCraft AI</span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setTopic('');
                setGeneratedPosts([]);
                setImagePreview(null);
              }}
              className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-5 space-y-8">
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Send className="w-5 h-5 text-indigo-600" />
              Post Details
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">What's the post about?</label>
                <textarea 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Launching my new coffee shop in Milan..."
                  className="w-full h-24 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Target Platforms</label>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map(({ id, icon: Icon, color }) => (
                    <button
                      key={id}
                      onClick={() => handleTogglePlatform(id)}
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-full border transition-all",
                        selectedPlatforms.includes(id)
                          ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                      )}
                    >
                      <Icon className={cn("w-4 h-4", selectedPlatforms.includes(id) ? color : "text-slate-400")} />
                      <span className="text-sm font-medium">{id}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Tone of Voice</label>
                <div className="flex flex-wrap gap-2">
                  {TONES.map((tone) => (
                    <button
                      key={tone}
                      onClick={() => setSelectedTone(tone)}
                      className={cn(
                        "px-4 py-2 rounded-full border text-sm font-medium transition-all",
                        selectedTone === tone
                          ? "bg-slate-900 border-slate-900 text-white"
                          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                      )}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGeneratePosts}
                disabled={isGeneratingText || !topic || selectedPlatforms.length === 0}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200"
              >
                {isGeneratingText ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Sparkles className="w-5 h-5" />
                )}
                Generate Content
              </button>
            </div>
          </section>

          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-indigo-600" />
              Visuals
            </h2>

            <div className="space-y-4">
              {imagePreview ? (
                <div className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-square bg-slate-50">
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button 
                      onClick={() => setImagePreview(null)}
                      className="p-2 bg-white rounded-full text-slate-900 hover:bg-slate-100 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2 bg-white rounded-full text-slate-900 hover:bg-slate-100 transition-colors"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed border-slate-200 rounded-2xl hover:border-indigo-400 hover:bg-indigo-50/30 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                      <Upload className="w-6 h-6 text-slate-500 group-hover:text-indigo-600" />
                    </div>
                    <span className="text-sm font-medium text-slate-600">Upload Image</span>
                  </button>

                  <button
                    onClick={handleGenerateAIImage}
                    disabled={isGeneratingImage || !topic}
                    className="flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed border-slate-200 rounded-2xl hover:border-indigo-400 hover:bg-indigo-50/30 transition-all group disabled:opacity-50"
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                      {isGeneratingImage ? (
                        <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
                      ) : (
                        <Sparkles className="w-6 h-6 text-slate-500 group-hover:text-indigo-600" />
                      )}
                    </div>
                    <span className="text-sm font-medium text-slate-600">AI Generate</span>
                  </button>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept="image/*"
              />
            </div>
          </section>
        </div>

        {/* Right Column: Preview */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Preview</h2>
            {generatedPosts.length > 0 && (
              <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
                {generatedPosts.map((post) => {
                  const platformInfo = PLATFORMS.find(p => p.id === post.platform);
                  const Icon = platformInfo?.icon || Instagram;
                  return (
                    <button
                      key={post.platform}
                      onClick={() => setActivePreviewPlatform(post.platform)}
                      className={cn(
                        "p-2 rounded-md transition-all",
                        activePreviewPlatform === post.platform
                          ? "bg-slate-100 text-slate-900"
                          : "text-slate-400 hover:text-slate-600"
                      )}
                    >
                      <Icon className="w-5 h-5" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {generatedPosts.length > 0 ? (
              <motion.div
                key={activePreviewPlatform}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden max-w-md mx-auto"
              >
                {/* Mock Platform Header */}
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
                      <img src="https://picsum.photos/seed/user/100/100" alt="User" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Your Brand</p>
                      <p className="text-xs text-slate-500">Sponsored • {activePreviewPlatform}</p>
                    </div>
                  </div>
                  <button className="text-slate-400 hover:text-slate-600">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Image Preview */}
                <div className="aspect-square bg-slate-100">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Post" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                      <ImageIcon className="w-12 h-12 opacity-20" />
                      <p className="text-sm font-medium">No image selected</p>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-4 text-slate-900">
                    <Instagram className="w-6 h-6" />
                    <RefreshCw className="w-6 h-6" />
                    <Send className="w-6 h-6" />
                  </div>
                  <div className="prose prose-sm max-w-none text-slate-800">
                    <Markdown>{activePost?.text || ''}</Markdown>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-[600px] flex flex-col items-center justify-center text-slate-400 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                  <Sparkles className="w-10 h-10 text-slate-200" />
                </div>
                <p className="text-lg font-medium">Your preview will appear here</p>
                <p className="text-sm">Fill in the details and click generate</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200 mt-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Powered by Gemini AI</span>
          </div>
          <div className="flex items-center gap-8 text-sm font-medium text-slate-500">
            <a href="#" className="hover:text-slate-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Help</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

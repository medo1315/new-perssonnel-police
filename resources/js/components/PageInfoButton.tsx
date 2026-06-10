import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Info, X, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from './ui/utils';

export interface PageInfoSection {
  title: string;
  items?: string[];
  content?: string;
  icon?: string; // emoji
}

export interface PageInfoData {
  title: string;
  description: string;
  sections?: PageInfoSection[];
  tips?: string[];
}

interface PageInfoButtonProps {
  info: PageInfoData;
  className?: string;
}

export function PageInfoButton({ info, className }: PageInfoButtonProps) {
  const [open, setOpen] = useState(false);
  const [expandedSection, setExpandedSection] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // نستخدم createPortal لضمان ظهور النافذة فوق كل مكونات النظام بغض النظر عن السياق
  const modalContent = open && mounted ? createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
    >
      <div
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        dir="rtl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-5 border-b border-blue-100 dark:border-slate-800 bg-blue-50/95 dark:bg-slate-900/95 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-slate-900 dark:text-white font-bold text-lg leading-tight">{info.title}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">دليل استخدام الصفحة</p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="flex items-center justify-center w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all text-slate-500 dark:text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* الوصف */}
          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30">
            <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">{info.description}</p>
          </div>

          {/* الأقسام */}
          {info.sections && info.sections.length > 0 && (
            <div className="space-y-2">
              {info.sections.map((section, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-200 dark:border-slate-700/50 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedSection(expandedSection === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors text-right"
                  >
                    <div className="flex items-center gap-2.5">
                      {section.icon && <span className="text-lg">{section.icon}</span>}
                      <span className="text-slate-800 dark:text-white font-semibold text-sm">{section.title}</span>
                    </div>
                    {expandedSection === idx
                      ? <ChevronUp className="w-4 h-4 text-slate-400" />
                      : <ChevronDown className="w-4 h-4 text-slate-400" />
                    }
                  </button>
                  {expandedSection === idx && (
                    <div className="px-4 py-3 bg-white dark:bg-slate-900/40 space-y-2 border-t border-slate-100 dark:border-slate-800">
                      {section.content && (
                        <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{section.content}</p>
                      )}
                      {section.items && section.items.map((item, i) => (
                        <div key={i} className="flex items-start gap-2.5">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{item}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* نصائح */}
          {info.tips && info.tips.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/30">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-base">💡</span>
                <span className="text-amber-700 dark:text-amber-300 font-semibold text-sm">نصائح مفيدة</span>
              </div>
              <div className="space-y-2">
                {info.tips.map((tip, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400 flex-shrink-0" />
                    <p className="text-amber-800 dark:text-amber-100/80 text-sm leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pb-5 flex justify-center">
          <button
            onClick={() => setOpen(false)}
            className="w-1/2 py-3 flex items-center justify-center rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-center font-semibold text-sm transition-all shadow-sm hover:shadow-md"
          >
            حسناً، فهمت
          </button>
        </div>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <>
      {/* زر i */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'group relative flex items-center justify-center w-9 h-9 rounded-full',
          'bg-white/20 hover:bg-white/30 border border-white/30 hover:border-white/50',
          'backdrop-blur-sm transition-all duration-200 hover:scale-110 active:scale-95',
          'shadow-sm hover:shadow-md',
          className
        )}
        title="معلومات عن الصفحة"
      >
        <Info className="w-4.5 h-4.5 text-white drop-shadow-sm" />
        {/* نبضة صغيرة */}
        <span className="absolute inset-0 rounded-full ring-2 ring-white/30 animate-ping opacity-0 group-hover:opacity-30 duration-1000" />
      </button>

      {/* Render Modal via Portal */}
      {modalContent}
    </>
  );
}

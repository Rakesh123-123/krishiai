import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, FileSpreadsheet, FileText, Loader2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  downloadCsvReport,
  downloadPdfReport,
  downloadTextReport,
  type ReportMeta,
  type ReportSection,
} from '../lib/reportDownload';

interface ReportDownloadMenuProps {
  baseFilename: string;
  title: string;
  sections: ReportSection[];
  meta?: ReportMeta;
  label?: string;
}

export function ReportDownloadMenu({
  baseFilename,
  title,
  sections,
  meta,
  label,
}: ReportDownloadMenuProps) {
  const { language, notify, t } = useApp();
  const [open, setOpen] = useState(false);
  const [busyFormat, setBusyFormat] = useState<'pdf' | 'csv' | 'txt' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const effectiveMeta: ReportMeta = {
    ...meta,
    language: meta?.language || language,
  };

  const labels =
    language === 'hi'
      ? {
          pdfTitle: 'PDF रिपोर्ट (.pdf)',
          pdfSub: 'प्रिंट और शेयर के लिए डिज़ाइन किया गया',
          csvTitle: 'स्प्रेडशीट (.csv)',
          csvSub: 'Excel / Google Sheets के लिए',
          txtTitle: 'टेक्स्ट फ़ाइल (.txt)',
          txtSub: 'सरल और हल्की कॉपी',
          pdfOk: 'PDF रिपोर्ट डाउनलोड हो गई।',
          csvOk: 'CSV फ़ाइल डाउनलोड हो गई।',
          txtOk: 'टेक्स्ट रिपोर्ट डाउनलोड हो गई।',
          err: 'रिपोर्ट तैयार नहीं हो सकी। कृपया दोबारा प्रयास करें।',
        }
      : language === 'bn'
      ? {
          pdfTitle: 'PDF রিপোর্ট (.pdf)',
          pdfSub: 'প্রিন্ট ও শেয়ারের জন্য সাজানো',
          csvTitle: 'স্প্রেডশিট (.csv)',
          csvSub: 'Excel / Google Sheets-এর জন্য',
          txtTitle: 'টেক্সট ফাইল (.txt)',
          txtSub: 'সহজ ও হালকা কপি',
          pdfOk: 'PDF রিপোর্ট ডাউনলোড হয়েছে।',
          csvOk: 'CSV ফাইল ডাউনলোড হয়েছে।',
          txtOk: 'টেক্সট রিপোর্ট ডাউনলোড হয়েছে।',
          err: 'রিপোর্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।',
        }
      : {
          pdfTitle: 'PDF Report (.pdf)',
          pdfSub: 'Branded layout for print & sharing',
          csvTitle: 'Spreadsheet (.csv)',
          csvSub: 'Opens cleanly in Excel & Sheets',
          txtTitle: 'Text File (.txt)',
          txtSub: 'Simple lightweight summary',
          pdfOk: 'PDF report downloaded.',
          csvOk: 'CSV spreadsheet downloaded.',
          txtOk: 'Text report downloaded.',
          err: 'Could not generate report. Please try again.',
        };

  const handleExport = async (format: 'pdf' | 'csv' | 'txt') => {
    setBusyFormat(format);
    try {
      if (format === 'pdf') {
        await downloadPdfReport(baseFilename, title, sections, effectiveMeta);
        notify('success', labels.pdfOk);
      } else if (format === 'csv') {
        downloadCsvReport(baseFilename, title, sections, effectiveMeta);
        notify('success', labels.csvOk);
      } else {
        downloadTextReport(baseFilename, title, sections, effectiveMeta);
        notify('success', labels.txtOk);
      }
      setOpen(false);
    } catch {
      notify('error', labels.err);
    } finally {
      setBusyFormat(null);
    }
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={busyFormat !== null}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white text-xs font-semibold transition-colors disabled:opacity-70 whitespace-nowrap"
      >
        {busyFormat ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        <span>{label || t.downloadReport}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 z-40 rounded-2xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/15 dark:border-emerald-200/20 shadow-xl p-1.5 space-y-0.5"
        >
          <button
            type="button"
            role="menuitem"
            disabled={busyFormat !== null}
            onClick={() => handleExport('pdf')}
            className="w-full flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-left hover:bg-emerald-50 dark:hover:bg-[#2D3F31] transition-colors disabled:opacity-60"
          >
            <FileText className="w-4 h-4 text-[#567257] dark:text-emerald-300 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#26362A] dark:text-white">
                {labels.pdfTitle}
              </div>
              <div className="text-[11px] text-emerald-950/60 dark:text-emerald-100/60">
                {labels.pdfSub}
              </div>
            </div>
          </button>

          <button
            type="button"
            role="menuitem"
            disabled={busyFormat !== null}
            onClick={() => handleExport('csv')}
            className="w-full flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-left hover:bg-emerald-50 dark:hover:bg-[#2D3F31] transition-colors disabled:opacity-60"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#567257] dark:text-emerald-300 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#26362A] dark:text-white">
                {labels.csvTitle}
              </div>
              <div className="text-[11px] text-emerald-950/60 dark:text-emerald-100/60">
                {labels.csvSub}
              </div>
            </div>
          </button>

          <button
            type="button"
            role="menuitem"
            disabled={busyFormat !== null}
            onClick={() => handleExport('txt')}
            className="w-full flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-left hover:bg-emerald-50 dark:hover:bg-[#2D3F31] transition-colors disabled:opacity-60"
          >
            <Download className="w-4 h-4 text-emerald-950/60 dark:text-emerald-200/70 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#26362A] dark:text-white">
                {labels.txtTitle}
              </div>
              <div className="text-[11px] text-emerald-950/60 dark:text-emerald-100/60">
                {labels.txtSub}
              </div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}

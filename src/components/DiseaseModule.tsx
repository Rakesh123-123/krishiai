import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  History,
  ImagePlus,
  Loader2,
  Microscope,
  RotateCcw,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { logAiUsage, saveDiseaseScan } from '../lib/firestoreService';
import { getLocaleCode } from '../lib/i18n';
import { ReportDownloadMenu } from './ReportDownloadMenu';

interface DiseaseApiResult {
  analyzedAt: string;
  disclaimer: string;
  result: {
    isPlantLeaf: boolean;
    isImageClear: boolean;
    warningMessage: string;
    cropType: string;
    status: 'healthy' | 'infected' | 'unclear';
    diseaseName: string;
    confidence: number;
    severity: string;
    symptoms: string[];
    causes: string[];
    organicTreatments: string[];
    chemicalTreatments: string[];
    prevention: string[];
    careInstructions: string;
  };
}

export function DiseaseModule() {
  const {
    firebaseUser,
    isGuest,
    language,
    diseaseHistory,
    refreshUserData,
    notify,
    t,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [cropHint, setCropHint] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState('');
  const streamRef = useRef<MediaStream | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [analysis, setAnalysis] = useState<DiseaseApiResult | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const compressImageDataUrl = (rawDataUrl: string, maxSide = 1024, quality = 0.82): Promise<string> =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const { width, height } = img;
        const scale = Math.min(1, maxSide / Math.max(width, height));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));
        const outCanvas = document.createElement('canvas');
        outCanvas.width = targetW;
        outCanvas.height = targetH;
        const ctx = outCanvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(outCanvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Please select a JPG, JPEG, or PNG image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image must be under 10 MB.');
      return;
    }
    setErrorMsg('');
    setAnalysis(null);
    stopCamera();
    setCapturedPreview(null);

    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const compressed = await compressImageDataUrl(reader.result);
        setImageDataUrl(compressed);
      }
    };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    setCameraError('');
    setErrorMsg('');
    setCapturedPreview(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError(
        'Camera permission denied or no camera available on this device. Use Upload Photo instead.'
      );
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const srcW = video.videoWidth || 640;
    const srcH = video.videoHeight || 480;
    const scale = Math.min(1, 1024 / Math.max(srcW, srcH));
    canvas.width = Math.max(1, Math.round(srcW * scale));
    canvas.height = Math.max(1, Math.round(srcH * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    setCapturedPreview(dataUrl);
    stopCamera();
  };

  const acceptCaptured = () => {
    if (!capturedPreview) return;
    setImageDataUrl(capturedPreview);
    setCapturedPreview(null);
    setAnalysis(null);
  };

  const clearImage = () => {
    setImageDataUrl(null);
    setCapturedPreview(null);
    setAnalysis(null);
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    if (!imageDataUrl) {
      setErrorMsg('Please upload or capture a leaf photo first.');
      return;
    }
    setAnalyzing(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/disease/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl,
          cropHint: cropHint.trim(),
          language,
        }),
      });
      const rawText = await res.text();
      let data: Partial<DiseaseApiResult> & { error?: string } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }
      if (!res.ok) throw new Error(data.error || 'Disease analysis failed.');
      setAnalysis(data as DiseaseApiResult);

      if (firebaseUser && !isGuest && data.result) {
        const r = data.result;
        await saveDiseaseScan(firebaseUser.uid, {
          cropType: r.cropType || cropHint || 'Crop leaf',
          status: r.status,
          diseaseName: r.diseaseName,
          confidence: r.confidence,
          severity: r.severity,
          symptoms: r.symptoms || [],
          causes: r.causes || [],
          organicTreatments: r.organicTreatments || [],
          chemicalTreatments: r.chemicalTreatments || [],
          prevention: r.prevention || [],
          careInstructions: r.careInstructions || '',
        });
        logAiUsage(firebaseUser.uid, 'disease_vision');
        refreshUserData();
      }
      notify('success', 'Leaf pathology analysis completed.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to analyze image.');
    } finally {
      setAnalyzing(false);
    }
  };

  const diseaseReportSections = analysis
    ? [
        {
          heading: 'Diagnosis Summary',
          lines: [
            `Analyzed At: ${new Date(analysis.analyzedAt).toLocaleString(getLocaleCode(language))}`,
            `Crop Type: ${analysis.result.cropType}`,
            `Health Status: ${analysis.result.status.toUpperCase()}`,
            `Condition / Disease: ${analysis.result.diseaseName}`,
            `Model Confidence: ${analysis.result.confidence}% | Severity: ${analysis.result.severity}`,
          ],
        },
        { heading: 'Observed Symptoms', lines: analysis.result.symptoms.length ? analysis.result.symptoms : ['None reported'] },
        { heading: 'Possible Causes', lines: analysis.result.causes.length ? analysis.result.causes : ['None reported'] },
        { heading: 'Organic Treatment Options', lines: analysis.result.organicTreatments.length ? analysis.result.organicTreatments : ['None'] },
        { heading: 'Chemical Treatment Information', lines: analysis.result.chemicalTreatments.length ? analysis.result.chemicalTreatments : ['None'] },
        { heading: 'Prevention & Care', lines: [...analysis.result.prevention, analysis.result.careInstructions] },
        { heading: 'Disclaimer', lines: [analysis.disclaimer] },
      ]
    : [];

  const handleShare = async () => {
    if (!analysis) return;
    const r = analysis.result;
    const text = `KrishiAI Leaf Scan (${r.cropType}): ${r.diseaseName} — Status: ${r.status} (${r.confidence}% confidence). ${r.careInstructions}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'KrishiAI Disease Report', text });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(text);
    notify('success', 'Disease summary copied to clipboard.');
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs font-medium text-[#567257] dark:text-emerald-300">
          {t.diseaseSubheading}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold mt-1">{t.diseaseTitle}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Image Input Panel */}
        <div className="lg:col-span-5 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              {t.uploadPhoto}
            </button>
            <button
              type="button"
              onClick={startCamera}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-[#2D3F31] border border-emerald-900/15 dark:border-emerald-200/20 text-xs sm:text-sm font-semibold hover:bg-emerald-100 dark:hover:bg-[#374C3C] transition-colors whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              {t.takePhoto}
            </button>
          </div>

          {cameraError && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-200">
              {cameraError}
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-200 flex items-start gap-2.5 leading-relaxed">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Live Camera Stream */}
          {cameraActive && (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3]">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={capturePhoto}
                  className="flex-1 min-h-[44px] rounded-xl bg-[#718F72] text-white text-sm font-semibold"
                >
                  {t.captureLeaf}
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-4 min-h-[44px] rounded-xl border border-emerald-900/20 dark:border-emerald-200/20 text-sm font-medium"
                >
                  {t.cancel}
                </button>
              </div>
            </div>
          )}

          {/* Captured Preview awaiting Accept/Retake */}
          {capturedPreview && (
            <div className="space-y-3">
              <img
                src={capturedPreview}
                alt="Captured crop leaf preview"
                className="w-full rounded-2xl object-cover aspect-[4/3]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={acceptCaptured}
                  className="flex-1 min-h-[44px] rounded-xl bg-[#718F72] text-white text-sm font-semibold"
                >
                  {t.acceptImage}
                </button>
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-xl border border-emerald-900/20 dark:border-emerald-200/20 text-sm font-medium"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.retake}
                </button>
              </div>
            </div>
          )}

          {/* Selected / Accepted Preview */}
          {!cameraActive && !capturedPreview && (
            <div className="space-y-3">
              {imageDataUrl ? (
                <div className="relative rounded-2xl overflow-hidden border border-emerald-900/15 dark:border-emerald-200/15">
                  <img
                    src={imageDataUrl}
                    alt="Selected crop leaf for analysis"
                    className="w-full max-h-[300px] object-contain bg-[#E9EFE6] dark:bg-[#1A241C]"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    aria-label="Remove image"
                    className="absolute top-3 right-3 p-2 rounded-xl bg-black/70 text-white hover:bg-black transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-emerald-900/25 dark:border-emerald-200/25 p-5 text-center space-y-3 bg-[#E9EFE6] dark:bg-[#1A241C]">
                  <img
                    src="/src/assets/images/disease_scanner_sample_1797402397640.jpg"
                    alt="Example clear leaf photo"
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 rounded-2xl object-cover mx-auto"
                  />
                  <div>
                    <div className="text-sm font-semibold flex items-center justify-center gap-1.5">
                      <ImagePlus className="w-4 h-4 text-[#567257] dark:text-emerald-300" />
                      {t.uploadCaptureTitle}
                    </div>
                    <p className="text-xs text-emerald-950/65 dark:text-emerald-100/65 mt-1">
                      {t.uploadCaptureDesc}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />

          <div>
            <label className="block text-xs font-medium mb-1">{t.cropHintLabel}</label>
            <input
              type="text"
              value={cropHint}
              onChange={(e) => setCropHint(e.target.value)}
              placeholder={t.cropHintPlaceholder}
              className="w-full px-3.5 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={analyzing || !imageDataUrl}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white font-semibold text-sm transition-colors disabled:opacity-50"
          >
            {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Microscope className="w-4 h-4" />}
            {analyzing ? t.inspectingLeaf : t.analyzeDisease}
          </button>
        </div>

        {/* Diagnosis Results + Scan History */}
        <div className="lg:col-span-7 space-y-6">
          {analysis && (
            <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-5">
              {(!analysis.result.isPlantLeaf || !analysis.result.isImageClear || analysis.result.status === 'unclear') && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-sm flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">{t.unclearImage}</div>
                    <p className="mt-1 text-xs leading-relaxed">
                      {analysis.result.warningMessage || t.unclearImageDesc}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60">
                    {analysis.result.cropType} · {t.severityLabel}: {analysis.result.severity} · {t.scannedLabel}{' '}
                    {new Date(analysis.analyzedAt).toLocaleString(getLocaleCode(language))}
                  </div>
                  <h2 className="text-2xl font-bold mt-1 flex items-center gap-2">
                    {analysis.result.status === 'healthy' ? (
                      <CheckCircle2 className="w-6 h-6 text-[#718F72]" />
                    ) : (
                      <AlertTriangle
                        className={`w-6 h-6 ${
                          analysis.result.status === 'infected' ? 'text-red-600' : 'text-amber-500'
                        }`}
                      />
                    )}
                    {analysis.result.diseaseName}
                  </h2>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-bold tabular-nums text-[#567257] dark:text-emerald-300">
                    {analysis.result.confidence}%
                  </div>
                  <div className="text-xs text-emerald-950/60 dark:text-emerald-100/60">
                    {t.confidenceLabel} · {analysis.result.status.toUpperCase()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] space-y-1.5">
                  <div className="font-bold text-sm">{t.symptomsLabel}</div>
                  <ul className="list-disc pl-4 space-y-1 text-emerald-950/80 dark:text-emerald-100/80">
                    {(analysis.result.symptoms.length ? analysis.result.symptoms : ['—']).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] space-y-1.5">
                  <div className="font-bold text-sm">{t.possibleCauses}</div>
                  <ul className="list-disc pl-4 space-y-1 text-emerald-950/80 dark:text-emerald-100/80">
                    {(analysis.result.causes.length ? analysis.result.causes : ['—']).map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-[#2D3F31] space-y-1.5">
                  <div className="font-bold text-sm text-[#718F72] dark:text-emerald-300">{t.organicTreatment}</div>
                  <ul className="list-disc pl-4 space-y-1 text-emerald-950/85 dark:text-emerald-100/85">
                    {(analysis.result.organicTreatments.length ? analysis.result.organicTreatments : ['—']).map((o, i) => (
                      <li key={i}>{o}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] space-y-1.5">
                  <div className="font-bold text-sm">{t.chemicalTreatment}</div>
                  <ul className="list-disc pl-4 space-y-1 text-emerald-950/80 dark:text-emerald-100/80">
                    {(analysis.result.chemicalTreatments.length ? analysis.result.chemicalTreatments : ['—']).map((ch, i) => (
                      <li key={i}>{ch}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="text-xs space-y-1.5 pt-2 border-t border-emerald-900/10 dark:border-emerald-200/10">
                <div>
                  <strong>{t.preventionLabel}:</strong> {analysis.result.prevention.join(' · ') || '—'}
                </div>
                <div>
                  <strong>{t.careInstructions}:</strong> {analysis.result.careInstructions}
                </div>
                <p className="text-emerald-950/60 dark:text-emerald-100/60 pt-1">
                  {analysis.disclaimer}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <ReportDownloadMenu
                  baseFilename={`KrishiAI-Disease-Scan-${Date.now()}`}
                  title="AI Crop Disease Diagnosis Report"
                  sections={diseaseReportSections}
                  meta={{ subtitle: `${analysis.result.cropType} · ${analysis.result.diseaseName}`, language }}
                />
                <button
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAFCF8] dark:bg-[#2D3F31] border border-emerald-900/15 dark:border-emerald-200/15 text-xs font-semibold"
                >
                  <Share2 className="w-4 h-4" />
                  {t.shareReport}
                </button>
              </div>
            </div>
          )}

          {/* Previous Scan History */}
          <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <History className="w-4 h-4 text-[#567257] dark:text-emerald-300" />
                {t.prevScanHistory}
              </h3>
              <span className="text-xs text-emerald-950/60 dark:text-emerald-100/60 tabular-nums">
                {diseaseHistory.length} {t.scansCountLabel}
              </span>
            </div>

            {isGuest ? (
              <p className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                {t.guestScanHistory}
              </p>
            ) : diseaseHistory.length === 0 ? (
              <p className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                {t.noScanHistory}
              </p>
            ) : (
              <div className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10">
                {diseaseHistory.slice(0, 6).map((scan) => (
                  <div key={scan.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold">{scan.diseaseName}</div>
                      <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                        {scan.cropType} · {scan.status.toUpperCase()} · {scan.confidence}% {t.confidenceLabel}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        setAnalysis({
                          analyzedAt: scan.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
                          disclaimer:
                            'AI visual screening only. Confirm with local KVK guidance before chemical spraying.',
                          result: {
                            isPlantLeaf: scan.status !== 'unclear',
                            isImageClear: scan.status !== 'unclear',
                            warningMessage: '',
                            cropType: scan.cropType,
                            status: scan.status,
                            diseaseName: scan.diseaseName,
                            confidence: scan.confidence,
                            severity: scan.severity || 'Assessed',
                            symptoms: scan.symptoms || [],
                            causes: scan.causes || [],
                            organicTreatments: scan.organicTreatments || [],
                            chemicalTreatments: scan.chemicalTreatments || [],
                            prevention: scan.prevention || [],
                            careInstructions: scan.careInstructions || '',
                          },
                        })
                      }
                      className="text-xs font-semibold text-[#567257] dark:text-emerald-300 hover:underline whitespace-nowrap"
                    >
                      {t.openReport}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

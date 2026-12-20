export interface ReportSection {
  heading: string;
  lines: string[];
}

export interface ReportMeta {
  subtitle?: string;
  language?: 'en' | 'hi' | 'bn';
}

function escapeHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeBaseName(name: string): string {
  return name
    .replace(/\.(txt|pdf|csv)$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `KrishiAI-Report-${Date.now()}`;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const ADVISORY_TEXT: Record<'en' | 'hi' | 'bn', string> = {
  en: 'Advisory Note: Always cross-verify field recommendations with your local Krishi Vigyan Kendra (KVK) and Soil Health Card.',
  hi: 'सलाह: खेत में कोई भी उपाय करने से पहले अपने नजदीकी कृषि विज्ञान केंद्र (KVK) और मृदा स्वास्थ्य कार्ड से पुष्टि अवश्य करें।',
  bn: 'পরামর্শ: মাঠে কোনো ব্যবস্থা নেওয়ার আগে আপনার নিকটবর্তী কৃষি বিজ্ঞান কেন্দ্র (KVK) এবং মৃত্তিকা স্বাস্থ্য কার্ডের সাথে যাচাই করে নিন।',
};

const GENERATED_LABEL: Record<'en' | 'hi' | 'bn', string> = {
  en: 'Generated',
  hi: 'रिपोर्ट समय',
  bn: 'তৈরির সময়',
};

const TAGLINE_TEXT: Record<'en' | 'hi' | 'bn', string> = {
  en: 'Smart Farming, Better Future.',
  hi: 'स्मार्ट खेती, बेहतर भविष्य।',
  bn: 'স্মার্ট চাষ, সুন্দর ভবিষ্যৎ।',
};

function stripInlineMd(text: string): string {
  return String(text ?? '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
}

function formatInlineMdHtml(text: string): string {
  return escapeHtml(String(text ?? '')).replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#26362A;font-weight:700;">$1</strong>');
}

export function downloadTextReport(
  filename: string,
  title: string,
  sections: ReportSection[],
  meta?: ReportMeta
) {
  const lang = meta?.language || 'en';
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'bn' ? 'bn-IN' : 'en-IN';
  const divider = '='.repeat(64);
  const content = [
    divider,
    `KRISHIAI — ${title.toUpperCase()}`,
    meta?.subtitle ? meta.subtitle : '',
    `${GENERATED_LABEL[lang]}: ${new Date().toLocaleString(locale)}`,
    divider,
    '',
    ...sections.flatMap((sec) => [
      sec.heading.toUpperCase(),
      '-'.repeat(Math.min(sec.heading.length + 4, 60)),
      ...(sec.lines.length ? sec.lines.map(stripInlineMd) : ['—']),
      '',
    ]),
    divider,
    ADVISORY_TEXT[lang],
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');

  const blob = new Blob([`\uFEFF${content}`], { type: 'text/plain;charset=utf-8' });
  triggerBlobDownload(blob, `${safeBaseName(filename)}.txt`);
}

function escapeCsvCell(value: string): string {
  const str = stripInlineMd(String(value ?? '')).replace(/\r?\n/g, ' ');
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsvReport(
  filename: string,
  title: string,
  sections: ReportSection[],
  meta?: ReportMeta
) {
  const lang = meta?.language || 'en';
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'bn' ? 'bn-IN' : 'en-IN';
  const rows: string[][] = [
    ['Report', title],
    [GENERATED_LABEL[lang], new Date().toLocaleString(locale)],
  ];
  if (meta?.subtitle) {
    rows.push(['Context', meta.subtitle]);
  }
  rows.push(['', '']);
  rows.push(['Section', 'Details']);

  for (const sec of sections) {
    const lines = sec.lines.length ? sec.lines : ['—'];
    for (const line of lines) {
      rows.push([sec.heading, line]);
    }
  }
  rows.push(['', '']);
  rows.push(['Advisory', ADVISORY_TEXT[lang]]);

  const csv = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  triggerBlobDownload(blob, `${safeBaseName(filename)}.csv`);
}

async function waitForImages(doc: Document): Promise<void> {
  const imgs = Array.from(doc.querySelectorAll('img'));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          const timer = setTimeout(resolve, 2000);
          img.addEventListener(
            'load',
            () => {
              clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
          img.addEventListener(
            'error',
            () => {
              clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
        })
    )
  );
}

export async function downloadPdfReport(
  filename: string,
  title: string,
  sections: ReportSection[],
  meta?: ReportMeta
) {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
    import('jspdf'),
    import('html2canvas'),
  ]);

  const lang = meta?.language || 'en';
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'bn' ? 'bn-IN' : 'en-IN';
  const logoUrl = `${window.location.origin}/assets/aistudio/Farmer_logo_365f5d6b.jpg`;
  const timestamp = new Date().toLocaleString(locale);

  const sectionsHtml = sections
    .map((sec) => {
      const lines = sec.lines.length ? sec.lines : ['—'];
      const itemsHtml = lines
        .map((line) => {
          const clean = stripInlineMd(line);
          const colonIdx = clean.indexOf(':');
          if (colonIdx > 0 && colonIdx < 36 && !clean.startsWith('http')) {
            const label = escapeHtml(clean.slice(0, colonIdx).trim());
            const value = escapeHtml(clean.slice(colonIdx + 1).trim());
            return `<div style="display:flex;gap:8px;padding:5px 0;border-bottom:1px solid #DCE4DA;font-size:12.5px;line-height:1.5;">
              <span style="min-width:155px;color:#718F72;font-weight:600;">${label}:</span>
              <span style="flex:1;color:#1f2937;">${value}</span>
            </div>`;
          }
          return `<div style="padding:5px 0 5px 12px;position:relative;font-size:12.5px;line-height:1.55;color:#1f2937;border-bottom:1px solid #E6ECE4;">
            <span style="position:absolute;left:0;top:5px;color:#718F72;font-weight:700;">•</span>
            ${formatInlineMdHtml(line)}
          </div>`;
        })
        .join('');

      return `<section style="margin-top:16px;border:1px solid #CFDACC;border-radius:12px;overflow:hidden;background:#ffffff;page-break-inside:avoid;">
        <div style="background:#EEF3EC;padding:9px 14px;border-bottom:1px solid #CFDACC;font-size:13.5px;font-weight:700;color:#718F72;">
          ${escapeHtml(sec.heading)}
        </div>
        <div style="padding:8px 14px 10px;">
          ${itemsHtml}
        </div>
      </section>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #ffffff;
      color: #26362A;
      font-family: "Noto Sans", "Noto Sans Devanagari", "Noto Sans Bengali", "Segoe UI", Arial, sans-serif;
      width: 794px;
      padding: 28px 32px;
    }
  </style>
</head>
<body>
  <div style="background:#718F72;color:#ffffff;border-radius:16px;padding:18px 22px;display:flex;align-items:center;justify-content:space-between;gap:16px;">
    <div style="display:flex;align-items:center;gap:14px;">
      <img src="${logoUrl}" alt="KrishiAI" crossorigin="anonymous" style="width:52px;height:52px;border-radius:9999px;object-fit:cover;background:#ffffff;border:2px solid rgba(255,255,255,0.4);" />
      <div>
        <div style="font-size:20px;font-weight:800;letter-spacing:0.2px;">KrishiAI</div>
        <div style="font-size:11.5px;color:#E3EAE0;margin-top:2px;">${escapeHtml(TAGLINE_TEXT[lang])}</div>
      </div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:13.5px;font-weight:700;color:#ffffff;">${escapeHtml(title)}</div>
      <div style="font-size:10.5px;color:#E3EAE0;margin-top:3px;">${escapeHtml(GENERATED_LABEL[lang])}: ${escapeHtml(timestamp)}</div>
    </div>
  </div>

  ${
    meta?.subtitle
      ? `<div style="margin-top:12px;padding:8px 14px;border-radius:10px;background:#E9EFE6;border:1px solid #CFDACC;font-size:12px;color:#26362A;font-weight:500;">${escapeHtml(meta.subtitle)}</div>`
      : ''
  }

  <div style="margin-top:6px;">
    ${sectionsHtml}
  </div>

  <footer style="margin-top:20px;padding-top:12px;border-top:1px solid #CFDACC;font-size:10.5px;line-height:1.5;color:#4C5B4F;">
    <strong style="color:#26362A;">KrishiAI</strong> — ${escapeHtml(ADVISORY_TEXT[lang])}
  </footer>
</body>
</html>`;

  // Render inside an isolated same-origin iframe so Tailwind v4 oklch() CSS never interferes with html2canvas
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-10000px';
  iframe.style.top = '0';
  iframe.style.width = '794px';
  iframe.style.height = '1200px';
  iframe.style.border = '0';
  iframe.style.background = '#ffffff';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  try {
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!iframeDoc) {
      throw new Error('Could not initialize PDF renderer.');
    }
    iframeDoc.open();
    iframeDoc.write(html);
    iframeDoc.close();

    await waitForImages(iframeDoc);
    if (iframeDoc.fonts?.ready) {
      await iframeDoc.fonts.ready;
    }

    const bodyEl = iframeDoc.body;
    const fullHeight = Math.max(bodyEl.scrollHeight, 600);
    iframe.style.height = `${fullHeight + 40}px`;

    const canvas = await html2canvas(bodyEl, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: 794,
      windowHeight: fullHeight + 40,
    });

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const marginX = 6;
    const marginTop = 6;
    const marginBottom = 10;
    const usableWidth = pageWidth - marginX * 2;
    const usableHeight = pageHeight - marginTop - marginBottom;

    // Slice canvas vertically across A4 pages so long reports paginate cleanly
    const pxPerMm = canvas.width / usableWidth;
    const pageSliceHeightPx = Math.floor(usableHeight * pxPerMm);
    const totalPages = Math.max(1, Math.ceil(canvas.height / pageSliceHeightPx));

    for (let page = 0; page < totalPages; page++) {
      if (page > 0) pdf.addPage();
      const sy = page * pageSliceHeightPx;
      const sh = Math.min(pageSliceHeightPx, canvas.height - sy);
      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = sh;
      const ctx = sliceCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
        ctx.drawImage(canvas, 0, sy, canvas.width, sh, 0, 0, canvas.width, sh);
        const imgData = sliceCanvas.toDataURL('image/jpeg', 0.94);
        const sliceHeightMm = sh / pxPerMm;
        pdf.addImage(imgData, 'JPEG', marginX, marginTop, usableWidth, sliceHeightMm, undefined, 'FAST');
      }
      pdf.setFontSize(8);
      pdf.setTextColor(107, 114, 128);
      pdf.text(
        `KrishiAI  •  Page ${page + 1} of ${totalPages}`,
        pageWidth / 2,
        pageHeight - 4,
        { align: 'center' }
      );
    }

    pdf.save(`${safeBaseName(filename)}.pdf`);
  } finally {
    document.body.removeChild(iframe);
  }
}

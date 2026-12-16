export function downloadTextReport(filename: string, title: string, sections: Array<{ heading: string; lines: string[] }>) {
  const divider = '='.repeat(64);
  const content = [
    divider,
    `KRISHIAI — ${title.toUpperCase()}`,
    `Generated: ${new Date().toLocaleString('en-IN')}`,
    divider,
    '',
    ...sections.flatMap((sec) => [
      sec.heading.toUpperCase(),
      '-'.repeat(sec.heading.length),
      ...sec.lines,
      '',
    ]),
    divider,
    'Advisory Note: Always cross-verify field interventions with your local Krishi Vigyan Kendra (KVK) and Soil Health Card.',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

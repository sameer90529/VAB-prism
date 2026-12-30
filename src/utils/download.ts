export function downloadTextFile(filename: string, content: string): boolean {
  try {
    const mimeType = filename.endsWith('.html')
      ? 'text/html;charset=utf-8'
      : 'text/plain;charset=utf-8';
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 100);
    return true;
  } catch (error) {
    console.error('[VAB PRISM] Download failed:', error);
    return false;
  }
}

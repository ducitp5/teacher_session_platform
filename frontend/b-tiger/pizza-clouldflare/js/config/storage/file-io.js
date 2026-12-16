/**
 * JSON File Download & Import Utilities (js/config/storage/file-io.js)
 */
export function downloadFile(data, filename = 'site.json') {
  const content = JSON.stringify(data, null, 2) + '\n';
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function importDataFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '').trim();
        resolve(JSON.parse(text));
      } catch (error) {
        console.error('importDataFromFile parse error:', error);
        reject(new Error('Invalid JSON file format.'));
      }
    };
    reader.onerror = (error) => {
      console.error('importDataFromFile read error:', error);
      reject(new Error('Could not read file.'));
    };
    reader.readAsText(file);
  });
}

// Simple barcode generation without external dependencies
export const generateBarcode = (code: string): string => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) return '';

  // Set canvas dimensions
  canvas.width = 300;
  canvas.height = 80;

  // White background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Generate simple barcode pattern
  ctx.fillStyle = '#000000';
  const barWidth = 2;
  let x = 20;

  // Simple encoding: each character creates a pattern
  for (let i = 0; i < code.length; i++) {
    const charCode = code.charCodeAt(i);
    const pattern = charCode % 8; // Simple pattern based on char code

    for (let j = 0; j < 8; j++) {
      if (pattern & (1 << j)) {
        ctx.fillRect(x, 10, barWidth, 40);
      }
      x += barWidth + 1;
    }
    x += 3; // Space between characters
  }

  // Add text below barcode
  ctx.fillStyle = '#000000';
  ctx.font = '12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(code, canvas.width / 2, 70);

  return canvas.toDataURL();
};

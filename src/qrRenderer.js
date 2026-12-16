(function (global) {
  /**
   * QR rendering and export helpers built on top of qrcode-generator.
   */

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function relativeLuminance({ r, g, b }) {
    const channel = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  }

  /**
   * Checks whether foreground and background colors have low contrast (< 3:1).
   */
  function hasLowContrast(fgHex, bgHex) {
    const l1 = relativeLuminance(hexToRgb(fgHex));
    const l2 = relativeLuminance(hexToRgb(bgHex));
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    return ratio < 3;
  }

  /**
   * Renders a QR code onto the target canvas element.
   * Returns { moduleCount } on success, or throws a user-friendly Error.
   */
  function renderQrToCanvas(canvas, text, options) {
    if (typeof global.qrcode !== 'function') {
      throw new Error('QR code library failed to load. Please reload the page.');
    }

    if (global.qrcode.stringToBytesFuncs && global.qrcode.stringToBytesFuncs['UTF-8']) {
      global.qrcode.stringToBytes = global.qrcode.stringToBytesFuncs['UTF-8'];
    }

    const {
      size = 280,
      margin = 4,
      foreground = '#1F1D1A',
      background = '#FFFFFF',
      errorCorrectionLevel = 'M'
    } = options;

    let qr;
    try {
      qr = global.qrcode(0, errorCorrectionLevel);
      qr.addData(text);
      qr.make();
    } catch {
      throw new Error(
        'Content is too long to encode in a QR code. Try shortening it or lowering the error correction level.'
      );
    }

    const moduleCount = qr.getModuleCount();
    const totalModules = moduleCount + margin * 2;
    const ctx = canvas.getContext('2d');

    canvas.width = size;
    canvas.height = size;

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, size, size);

    const cellSize = size / totalModules;
    ctx.fillStyle = foreground;

    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        if (!qr.isDark(row, col)) continue;
        const x = Math.floor((col + margin) * cellSize);
        const y = Math.floor((row + margin) * cellSize);
        const nextX = Math.floor((col + margin + 1) * cellSize);
        const nextY = Math.floor((row + margin + 1) * cellSize);
        ctx.fillRect(x, y, nextX - x, nextY - y);
      }
    }

    return { moduleCount };
  }

  /**
   * Triggers a PNG file download from a canvas element.
   */
  function downloadCanvasAsPng(canvas, filename = 'qr-code.png') {
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  /**
   * Copies the canvas PNG image to the system clipboard.
   */
  async function copyCanvasToClipboard(canvas) {
    if (!navigator.clipboard || typeof global.ClipboardItem === 'undefined') {
      throw new Error('Image clipboard copy requires HTTPS or localhost in this browser.');
    }

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error('Could not export QR code image.'));
      }, 'image/png');
    });

    await navigator.clipboard.write([
      new global.ClipboardItem({ 'image/png': blob })
    ]);
  }

  global.QRApp = global.QRApp || {};
  global.QRApp.hasLowContrast = hasLowContrast;
  global.QRApp.renderQrToCanvas = renderQrToCanvas;
  global.QRApp.downloadCanvasAsPng = downloadCanvasAsPng;
  global.QRApp.copyCanvasToClipboard = copyCanvasToClipboard;
})(window);

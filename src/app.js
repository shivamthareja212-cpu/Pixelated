(function (global) {
  const {
    buildPayload,
    renderQrToCanvas,
    downloadCanvasAsPng,
    copyCanvasToClipboard,
    hasLowContrast,
    initModeTabs,
    showFormMessage,
    clearFormMessage,
    createFeedbackController
  } = global.QRApp;

  const state = {
    mode: 'text',
    lastPayload: null
  };

  const els = {
    modeTabs: Array.from(document.querySelectorAll('.mode-tab')),
    modePanels: {
      text: document.getElementById('mode-panel-text'),
      email: document.getElementById('mode-panel-email'),
      phone: document.getElementById('mode-panel-phone'),
      wifi: document.getElementById('mode-panel-wifi')
    },
    textInput: document.getElementById('qr-text-input'),
    emailAddress: document.getElementById('email-address'),
    emailSubject: document.getElementById('email-subject'),
    emailBody: document.getElementById('email-body'),
    phoneNumber: document.getElementById('phone-number'),
    wifiSsid: document.getElementById('wifi-ssid'),
    wifiEncryption: document.getElementById('wifi-encryption'),
    wifiPasswordRow: document.getElementById('wifi-password-row'),
    wifiPassword: document.getElementById('wifi-password'),
    wifiHidden: document.getElementById('wifi-hidden'),
    formMessage: document.getElementById('form-message'),
    generateBtn: document.getElementById('generate-btn'),
    clearBtn: document.getElementById('clear-btn'),
    sizeSelect: document.getElementById('qr-size'),
    eccSelect: document.getElementById('qr-ecc'),
    marginSelect: document.getElementById('qr-margin'),
    fgInput: document.getElementById('qr-fg'),
    bgInput: document.getElementById('qr-bg'),
    fgHex: document.getElementById('qr-fg-hex'),
    bgHex: document.getElementById('qr-bg-hex'),
    contrastWarning: document.getElementById('contrast-warning'),
    previewEmpty: document.getElementById('preview-empty'),
    canvas: document.getElementById('qr-canvas'),
    qrMeta: document.getElementById('qr-meta'),
    downloadBtn: document.getElementById('download-btn'),
    copyBtn: document.getElementById('copy-btn'),
    exportFeedback: document.getElementById('export-feedback')
  };

  const feedback = createFeedbackController(els.exportFeedback);

  function getInputFields() {
    return {
      text: els.textInput.value,
      emailAddress: els.emailAddress.value,
      emailSubject: els.emailSubject.value,
      emailBody: els.emailBody.value,
      phoneNumber: els.phoneNumber.value,
      wifiSsid: els.wifiSsid.value,
      wifiEncryption: els.wifiEncryption.value,
      wifiPassword: els.wifiPassword.value,
      wifiHidden: els.wifiHidden.checked
    };
  }

  function getCustomizationOptions() {
    return {
      size: Number(els.sizeSelect.value),
      margin: Number(els.marginSelect.value),
      foreground: els.fgInput.value,
      background: els.bgInput.value,
      errorCorrectionLevel: els.eccSelect.value
    };
  }

  function updateContrastIndicator() {
    const fg = els.fgInput.value.toUpperCase();
    const bg = els.bgInput.value.toUpperCase();
    els.fgHex.textContent = fg;
    els.bgHex.textContent = bg;
    els.contrastWarning.hidden = !hasLowContrast(fg, bg);
  }

  function setExportEnabled(enabled) {
    els.downloadBtn.disabled = !enabled;
    els.copyBtn.disabled = !enabled;
  }

  function renderPayload(payload) {
    const options = getCustomizationOptions();

    try {
      renderQrToCanvas(els.canvas, payload, options);
      state.lastPayload = payload;

      els.previewEmpty.hidden = true;
      els.canvas.hidden = false;
      els.qrMeta.textContent = `${options.size} × ${options.size} px`;
      els.qrMeta.hidden = false;

      setExportEnabled(true);
      clearFormMessage(els.formMessage);
    } catch (err) {
      showFormMessage(els.formMessage, err.message);
    }
  }

  function handleGenerate() {
    const result = buildPayload(state.mode, getInputFields());
    if (!result.ok) {
      showFormMessage(els.formMessage, result.error);
      return;
    }

    feedback.clear();
    renderPayload(result.payload);
  }

  function handleClear() {
    els.textInput.value = '';
    els.emailAddress.value = '';
    els.emailSubject.value = '';
    els.emailBody.value = '';
    els.phoneNumber.value = '';
    els.wifiSsid.value = '';
    els.wifiEncryption.value = 'WPA';
    els.wifiPassword.value = '';
    els.wifiHidden.checked = false;
    els.wifiPasswordRow.hidden = false;

    state.lastPayload = null;
    els.canvas.hidden = true;
    els.previewEmpty.hidden = false;
    els.qrMeta.hidden = true;
    setExportEnabled(false);
    clearFormMessage(els.formMessage);
    feedback.clear();
  }

  function handleLiveCustomizationChange() {
    updateContrastIndicator();
    if (state.lastPayload) {
      renderPayload(state.lastPayload);
    }
  }

  function init() {
    initModeTabs(els.modeTabs, els.modePanels, (nextMode) => {
      state.mode = nextMode;
      clearFormMessage(els.formMessage);
    });

    els.wifiEncryption.addEventListener('change', () => {
      els.wifiPasswordRow.hidden = els.wifiEncryption.value === 'nopass';
    });

    els.generateBtn.addEventListener('click', handleGenerate);
    els.clearBtn.addEventListener('click', handleClear);

    els.textInput.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        handleGenerate();
      }
    });

    [els.sizeSelect, els.eccSelect, els.marginSelect, els.fgInput, els.bgInput].forEach((control) => {
      control.addEventListener('input', handleLiveCustomizationChange);
      control.addEventListener('change', handleLiveCustomizationChange);
    });

    els.downloadBtn.addEventListener('click', () => {
      if (!state.lastPayload) return;
      downloadCanvasAsPng(els.canvas, 'qr-code.png');
      feedback.show('Downloaded qr-code.png');
    });

    els.copyBtn.addEventListener('click', async () => {
      if (!state.lastPayload) return;
      try {
        await copyCanvasToClipboard(els.canvas);
        feedback.show('QR code copied to clipboard.');
      } catch (err) {
        feedback.show(err.message || 'Could not copy QR code.', true);
      }
    });

    updateContrastIndicator();
    setExportEnabled(false);
  }

  init();
})(window);

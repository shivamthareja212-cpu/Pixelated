(function (global) {
  /**
   * Escapes special characters used in standard Wi-Fi QR payloads.
   */
  function escapeWifiValue(value) {
    return value.replace(/([\\;,:"])/g, '\\$1');
  }

  /**
   * Validates and builds a QR payload string from the active input mode.
   * Returns { ok: true, payload: string } or { ok: false, error: string }.
   */
  function buildPayload(mode, fields) {
    if (mode === 'text') {
      const raw = (fields.text ?? '').trim();
      if (!raw) {
        return {
          ok: false,
          error: 'Please enter a URL, plain text, email, phone number, or Wi-Fi information.'
        };
      }
      return { ok: true, payload: raw };
    }

    if (mode === 'email') {
      const address = (fields.emailAddress ?? '').trim();
      const subject = (fields.emailSubject ?? '').trim();
      const body = (fields.emailBody ?? '').trim();

      if (!address) {
        return { ok: false, error: 'Please enter an email address.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
        return { ok: false, error: 'Please enter a valid email address (for example, name@example.com).' };
      }

      const params = [];
      if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
      if (body) params.push(`body=${encodeURIComponent(body)}`);
      const query = params.join('&');

      return {
        ok: true,
        payload: query ? `mailto:${address}?${query}` : `mailto:${address}`
      };
    }

    if (mode === 'phone') {
      const phone = (fields.phoneNumber ?? '').trim();
      const digits = phone.replace(/\D/g, '');

      if (!phone) {
        return { ok: false, error: 'Please enter a phone number.' };
      }
      if (digits.length < 3 || !/^[+\d\s().-]+$/.test(phone)) {
        return { ok: false, error: 'Please enter a valid phone number.' };
      }

      const normalized = phone.replace(/\s+/g, '');
      return { ok: true, payload: normalized };
    }

    if (mode === 'wifi') {
      const ssid = (fields.wifiSsid ?? '').trim();
      const encryption = fields.wifiEncryption || 'WPA';
      const password = fields.wifiPassword ?? '';
      const hidden = Boolean(fields.wifiHidden);

      if (!ssid) {
        return { ok: false, error: 'Please enter the Wi-Fi network name (SSID).' };
      }
      if (encryption !== 'nopass' && !password) {
        return { ok: false, error: 'Please enter the Wi-Fi password or set Security to None.' };
      }

      const parts = [
        `T:${encryption}`,
        `S:${escapeWifiValue(ssid)}`
      ];

      if (encryption !== 'nopass') {
        parts.push(`P:${escapeWifiValue(password)}`);
      }
      if (hidden) {
        parts.push('H:true');
      }

      return { ok: true, payload: `WIFI:${parts.join(';')};;` };
    }

    return { ok: false, error: 'Unsupported content type.' };
  }

  global.QRApp = global.QRApp || {};
  global.QRApp.buildPayload = buildPayload;
})(window);

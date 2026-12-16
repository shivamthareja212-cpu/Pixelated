(function (global) {
  /**
   * Reusable UI component helpers for tabs, messages, and temporary feedback.
   */

  function initModeTabs(tabButtons, panelsByMode, onModeChange) {
    tabButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const nextMode = button.dataset.mode;

        tabButtons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });

        Object.entries(panelsByMode).forEach(([mode, panel]) => {
          panel.hidden = mode !== nextMode;
        });

        if (typeof onModeChange === 'function') {
          onModeChange(nextMode);
        }
      });
    });
  }

  function showFormMessage(bannerEl, message) {
    bannerEl.textContent = message;
    bannerEl.hidden = false;
  }

  function clearFormMessage(bannerEl) {
    bannerEl.textContent = '';
    bannerEl.hidden = true;
  }

  function createFeedbackController(feedbackEl) {
    let timerId = null;

    return {
      show(message, isError = false) {
        if (timerId) {
          global.clearTimeout(timerId);
        }
        feedbackEl.textContent = message;
        feedbackEl.classList.toggle('is-error', isError);

        timerId = global.setTimeout(() => {
          feedbackEl.textContent = '';
          feedbackEl.classList.remove('is-error');
          timerId = null;
        }, 3000);
      },
      clear() {
        if (timerId) {
          global.clearTimeout(timerId);
          timerId = null;
        }
        feedbackEl.textContent = '';
        feedbackEl.classList.remove('is-error');
      }
    };
  }

  global.QRApp = global.QRApp || {};
  global.QRApp.initModeTabs = initModeTabs;
  global.QRApp.showFormMessage = showFormMessage;
  global.QRApp.clearFormMessage = clearFormMessage;
  global.QRApp.createFeedbackController = createFeedbackController;
})(window);

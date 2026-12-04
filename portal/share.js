(() => {
  'use strict';

  function init() {
    if (document.querySelector('.mb-share-sr[data-mb-share-status]')) return;
    const selector = 'button.mb-share[data-share-url][data-share-title]';
    const initialized = new WeakSet();

    const status = document.createElement('div');
    status.className = 'mb-share-sr';
    status.dataset.mbShareStatus = '';
    status.setAttribute('role', 'status');
    document.body.append(status);

    // One optional fallback beside the button in use, including when clipboard access is blocked.
    let feedback = null;
    let nativePending = false;
    let latestAction = 0;
    function clearFeedback() {
      feedback?.remove();
      feedback = null;
      status.textContent = '';
    }

    function addFeedback(button, message, data, manual = false) {
      clearFeedback();
      feedback = document.createElement('div');
      feedback.className = 'mb-share-feedback';
      const text = document.createElement('span');
      text.textContent = message;
      feedback.append(text);
      button.after(feedback);
      status.textContent = message;
      if (!manual) return;

      const field = document.createElement('input');
      field.type = 'text';
      field.readOnly = true;
      field.value = data.url;
      field.setAttribute('aria-label', data.title + 'の共有URL');
      field.spellcheck = false;
      field.addEventListener('focus', () => field.select());
      field.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          clearFeedback();
          button.focus();
        }
      });
      feedback.append(field);
      field.focus();
      field.select();
    }

    function useLabel(button, label) {
      button.textContent = label;
      button.setAttribute('aria-label', label + '（' + button.dataset.shareTitle + '）');
    }

    function canOpenSheet(data) {
      if (typeof navigator.share !== 'function') return false;
      try {
        const policy = document.permissionsPolicy || document.featurePolicy;
        if (typeof policy?.allowsFeature === 'function' &&
            (typeof policy.features !== 'function' || policy.features().includes('web-share')) &&
            !policy.allowsFeature('web-share')) return false;
        return typeof navigator.canShare !== 'function' || navigator.canShare(data);
      } catch {
        return false;
      }
    }

    function bind(button) {
      if (initialized.has(button)) return;
      // Targets are declared by the reviewed catalog or the page. Never derive one from the open tab.
      let url;
      try {
        url = new URL(button.dataset.shareUrl);
      } catch {
        return;
      }
      const title = button.dataset.shareTitle.trim();
      if (!title || url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return;
      initialized.add(button);
      const data = { title, url: url.href };
      const shareLabel = button.dataset.shareKind === 'material' ? 'この教材を共有' : 'このページを共有';
      let useSheet = canOpenSheet(data);
      let resetTimer = 0;
      let copyPending = false;
      function render() {
        button.dataset.shareMode = useSheet ? 'native' : 'copy';
        useLabel(button, useSheet ? shareLabel : 'リンクをコピー');
      }
      render();
      button.hidden = false;
      button.addEventListener('click', async () => {
        if (nativePending || copyPending) return;
        const action = ++latestAction;
        clearFeedback();
        window.clearTimeout(resetTimer);
        render();
        if (useSheet) {
          nativePending = true;
          try {
            await navigator.share(data);
          } catch (error) {
            if (error?.name !== 'AbortError') {
              useSheet = false;
              render();
              addFeedback(button, '共有メニューを開けませんでした。「リンクをコピー」を使えます。', data);
            }
          } finally {
            nativePending = false;
          }
          return;
        }

        copyPending = true;
        try {
          await navigator.clipboard.writeText(data.url);
          if (action !== latestAction || !button.isConnected) return;
          useLabel(button, 'コピーしました');
          status.textContent = data.title + 'のリンクをコピーしました。';
          resetTimer = window.setTimeout(render, 2500);
        } catch {
          if (action === latestAction && button.isConnected) addFeedback(button, 'このURLを選択してコピーしてください。', data, true);
        } finally {
          copyPending = false;
        }
      });
    }

    function scan(node) {
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      if (node.matches(selector)) bind(node);
      else if (node.firstElementChild) node.querySelectorAll(selector).forEach(bind);
    }
    scan(document.body);
    // Apps can replace their entire home screen after a lesson or when changing routes.
    new MutationObserver(records => {
      for (const record of records) record.addedNodes.forEach(scan);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

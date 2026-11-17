/* Product identity layer for the patient portal. */
(() => {
  document.title = 'CareConnect | Better Health • Brighter Tomorrows';
  const style = document.createElement('style');
  style.textContent = '.hp-wordmark b{font-family:Arial,sans-serif;letter-spacing:-.6px}.hp-wordmark b::first-letter{letter-spacing:-1px}.hp-wordmark span{font-family:Arial,sans-serif}.hp-top{font-family:Arial,sans-serif}.hp-brand-mark{box-shadow:0 18px 28px rgba(12,162,255,.15)}';
  document.head.appendChild(style);
  function applyBrand() {
    const brandName = document.querySelector('.hp-wordmark b');
    const brandSubline = document.querySelector('.hp-wordmark span');
    const footer = document.querySelector('.hp-footer span');
    const portalLabel = document.querySelector('.hp-top > span:first-child');
    if (brandName && brandName.textContent !== 'CareConnect') brandName.textContent = 'CareConnect';
    if (brandSubline && brandSubline.textContent !== 'Better Health • Brighter Tomorrows') brandSubline.textContent = 'Better Health • Brighter Tomorrows';
    if (footer && footer.textContent !== '© 2026 CareConnect · Better Health • Brighter Tomorrows') footer.textContent = '© 2026 CareConnect · Better Health • Brighter Tomorrows';
    if (portalLabel && portalLabel.textContent !== 'Public health services portal') portalLabel.textContent = 'Public health services portal';
  }
  new MutationObserver(applyBrand).observe(document.querySelector('#app'), { childList: true, subtree: true });
  applyBrand();
})();

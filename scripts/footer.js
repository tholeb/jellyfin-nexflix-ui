/* Small footer under the home rows, with an easter egg behind its link.
   Add it with the JavaScript Injector plugin. Works with the theme or alone. */
(() => {
  if (window.nfFooter) return;
  window.nfFooter = true;

  const name = 'Jellyfin'; // your server's name

  // Hidden until the first row is there, so it does not jump down the page
  const style = document.createElement('style');
  style.textContent = `
    .nf-footer { display: none; padding: 2.5rem 1rem 1rem; text-align: center; font-size: .8rem; color: #8c8c8c; }
    .homeSectionsContainer:has(.card) + .nf-footer { display: block; }
    .nf-footer a { color: inherit; text-decoration: none; }
    .nf-footer a:is(:hover, :focus-visible) { color: #fff; text-decoration: underline; }`;
  document.head.append(style);

  function add() {
    const rows = document.querySelector('#indexPage:not(.hide) .homeSectionsContainer');
    if (!rows || rows.nextElementSibling?.matches('.nf-footer')) return;
    rows.insertAdjacentHTML('afterend', `<footer class="nf-footer">© ${name} ·
      <a href="https://www.youtube.com/watch?v=Kb4mL-kcZAk" target="_blank" rel="noopener noreferrer">Mentions légales</a></footer>`);
  }
  // Jellyfin builds the home page again on each visit
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
  add();
})();

// French titles for Home Screen Sections rows. Paste into JavaScript Injector.
// To rename another row, add a line: [/^Title shown now$/, 'New title'],
(() => {
  const titles = [
    [/^Hidden Gems$/, 'Pépites à découvrir'],
    [/^Finish These Collections$/, 'Collections à terminer'],
    [/^More from (?:Studio|Network) - (.+)$/, 'Plus de $1'],
    [/^Best of the (\d{4})s$/, 'Le meilleur des années $1'],
  ];
  const rename = () => {
    for (const el of document.querySelectorAll('.homeSectionsContainer .sectionTitle')) {
      const text = el.textContent.trim();
      const match = titles.find(([from]) => from.test(text));
      if (match) el.textContent = text.replace(...match);
    }
  };
  new MutationObserver(rename).observe(document.documentElement, { childList: true, subtree: true });
  rename();
})();

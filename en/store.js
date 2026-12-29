// Keep the existing analytics script responsible for consent, storage and events.
const promptPanel = document.querySelector('body > .mg-analytics-consent');
if (promptPanel) {
  const anchor = document.querySelector('.hero') ||
    document.querySelector(matchMedia('(max-width:700px)').matches ?
      '.apps article' : '.apps article:nth-child(2)');
  if (anchor) anchor.after(promptPanel);
}

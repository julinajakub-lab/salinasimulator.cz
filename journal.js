function setLanguage(lang) {
  document.documentElement.lang = lang;
  for (const element of document.querySelectorAll('[data-en]')) {
    element.dataset.cs ??= element.textContent;
    element.textContent = element.dataset[lang];
  }
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', button.dataset.lang === lang);
  }
}
for (const button of document.querySelectorAll('[data-lang]')) {
  button.onclick = () => {
    setLanguage(button.dataset.lang);
    try { localStorage.setItem('salina-lang', button.dataset.lang); } catch {}
  };
}
try { if (localStorage.getItem('salina-lang') === 'en') setLanguage('en'); } catch {}

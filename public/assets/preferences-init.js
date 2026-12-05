(() => {
 let language='id',theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
 try {
  const storedLanguage=localStorage.getItem('struk-language'),storedTheme=localStorage.getItem('struk-theme');
  if(['id','en'].includes(storedLanguage))language=storedLanguage;
  if(['light','dark'].includes(storedTheme))theme=storedTheme;
 } catch { /* Browser storage may be unavailable in private or restricted contexts. */ }
 document.documentElement.lang=language;
 document.documentElement.dataset.theme=theme;
})();

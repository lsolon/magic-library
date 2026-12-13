// Google Analytics só é carregado depois do aceite. Sem aceite, nada é enviado ao Google.
const KEY = 'ml_analytics';
const ID = 'G-HDZQMJFVH8';

export const analyticsChoice = () => localStorage.getItem(KEY) as 'granted' | 'denied' | null;

export function loadAnalytics() {
  const w = window as any;
  if (__DEMO__ || analyticsChoice() !== 'granted' || w.__mlAnalytics) return;
  w.__mlAnalytics = true;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () { w.dataLayer.push(arguments); };
  w.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  w.gtag('js', new Date());
  w.gtag('config', ID);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.appendChild(s);
}

export function chooseAnalytics(choice: 'granted' | 'denied') {
  localStorage.setItem(KEY, choice);
  if (choice === 'granted') return loadAnalytics();
  // Recusou depois de ter aceitado: apaga os cookies e recarrega sem o rastreador.
  if ((window as any).__mlAnalytics) {
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => n.startsWith('_ga')).forEach((n) => {
      for (const domain of ['', `; domain=.${location.hostname}`]) document.cookie = `${n}=; max-age=0; path=/${domain}`;
    });
    location.reload();
  }
}

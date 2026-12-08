// Ad banner for the Android build (Capacitor + AdMob). No-op in a browser.
import { ADMOB_BANNER_UNIT_ID } from './config.js';

export async function initAds() {
  const admob = window.Capacitor?.Plugins?.AdMob;
  if (!admob) return;
  try {
    await admob.initialize();
    await admob.showBanner({
      adId: ADMOB_BANNER_UNIT_ID,
      position: 'BOTTOM_CENTER',
      margin: 0,
      adSize: 'ADAPTIVE_BANNER',
      isTesting: true,
      npa: true,
    });
    document.documentElement.classList.add('has-ad-banner');
    document.documentElement.style.setProperty('--ad-h', '58px');
    await admob.addListener('bannerAdSizeChanged', (info) => {
      if (info && info.height) {
        document.documentElement.style.setProperty('--ad-h', `${info.height}px`);
      }
      window.dispatchEvent(new Event('resize'));
    });
    window.dispatchEvent(new Event('resize'));
  } catch (err) {
    console.warn('AdMob banner unavailable:', err);
  }
}

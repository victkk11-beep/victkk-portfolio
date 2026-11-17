/** @param {readonly string[]} languages */
export function chooseLanguage(languages = [], saved) {
  if (saved === 'zh' || saved === 'en') return saved;
  for (const value of languages) {
    const base = value.toLowerCase().split('-')[0];
    if (base === 'zh' || base === 'en') return base;
  }
  return 'en';
}
/** @param {readonly string[]} languages */
export function greetingFor(languages = [], saved = undefined) {
  if (saved === 'zh') return '你好';
  if (saved === 'en') return 'Hello';
  const greetings = {zh:'你好',en:'Hello',ja:'こんにちは',fr:'Bonjour',es:'Hola',de:'Hallo',it:'Ciao',ko:'안녕하세요',pt:'Olá',ru:'Привет',ar:'مرحبا',hi:'नमस्ते',tr:'Merhaba'};
  return greetings[languages[0]?.toLowerCase().split('-')[0]] || 'Hello';
}
export function greetingSequence(target) {
  const first = target === 'Hello' ? 'Bonjour' : 'Hello';
  const pool = ['Hello','Bonjour','Hola','Ciao','こんにちは','안녕하세요','Hallo','Olá','你好','Привет','مرحبا','नमस्ते','Merhaba'].filter(word => word !== target && word !== first);
  const offset = Math.floor(Math.random() * pool.length);
  return [first, ...pool.slice(offset), ...pool.slice(0, offset)].slice(0, 8).concat(target);
}
export function stored(storage, key, value) {
  try { const target = typeof storage === 'string' ? window[storage] : storage; if (value !== undefined) target.setItem(key, value); else return target.getItem(key); } catch { return null; }
}
export function navigationMode(currentWork, nextWork, isInternal, section) {
  if (currentWork && !nextWork && isInternal && !section) return 'back';
  return currentWork ? 'replaceState' : 'pushState';
}

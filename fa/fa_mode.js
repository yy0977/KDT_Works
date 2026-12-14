// FA 투자 여정 · 다크 · 라이트 토글(시안 · 12-11)
// 처음 = 다크 · 주소 끝 #light(#dark)로 열면 그 모드로 시작 · 단추로 고른 모드는 localStorage 에 기억
(function () {
  const KEY = 'fa-mode', root = document.documentElement;
  function apply(m) {
    root.classList.toggle('lt', m === 'lt');
    document.querySelectorAll('.mode [data-m]').forEach(b => {
      const on = b.dataset.m === m;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  let m = 'dk';
  try { const s = localStorage.getItem(KEY); if (s === 'lt' || s === 'dk') m = s; } catch (e) { /* 저장소를 못 쓰면 다크로 */ }
  if (/light/.test(location.hash)) m = 'lt'; else if (/dark/.test(location.hash)) m = 'dk';
  apply(m);
  document.addEventListener('click', e => {
    const b = e.target.closest('.mode [data-m]');
    if (!b) return;
    apply(b.dataset.m);
    try { localStorage.setItem(KEY, b.dataset.m); } catch (err) { /* 기억만 못 함 */ }
  });
})();

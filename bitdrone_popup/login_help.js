/* 빛드론 로그인 화면 도움 (2026-11-30 사장님 "4건 반영해", 고객 행동 bi-008)
   카페24는 비회원이 '바로 구매하기'를 누르면 로그인 화면(login.html?noMember=1)을 먼저 보여 줌.
   '비회원 구매'는 로그인 단추 아래 흰 단추라 '가입해야 사는구나'로 보고 나감(11-14·18·24 녹화).
   → 주문하러 온 로그인 화면(noMember=1)에서만: 맨 위에 '가입 없이 바로 주문하기' 상자(검은 단추 = 원래 '비회원 구매' 링크 그대로),
     원래 흰 '비회원 구매' 줄은 숨김, 로그인 칸 위에 '회원이신가요? 로그인하면 적립금 3%가 쌓여요.' 한 줄.
   그냥 로그인 화면(메뉴의 로그인)은 손대지 않음. 개인정보·쿠키 안 읽음. 빼면 원래대로.
   스크립트 태그: 표시 위치 MEMBER_LOGIN. */
(function () {
  if (location.pathname.indexOf('/member/login') < 0 || !/[?&]noMember=1/.test(location.search)) return;
  function go() {
    if (document.querySelector('.bh-guest')) return;
    var g = [].filter.call(document.querySelectorAll('a'), function (a) { return (a.innerText || '').replace(/\s/g, '') === '비회원구매' && /orderform/.test(a.getAttribute('href') || ''); })[0];
    var form = document.querySelector('form[id^="member_form"]') || (document.querySelector('.login__button') || {}).parentNode;
    if (!g || !form) return;
    var st = document.createElement('style');
    st.textContent = '.bh-guest{box-sizing:border-box;max-width:400px;border:2px solid #111;padding:18px 18px 16px;margin:0 auto 22px;background:#fff;text-align:left}' +
      '.bh-guest b{display:block;font-size:18px;color:#111;margin-bottom:4px}.bh-guest p{margin:0 0 12px;font-size:13.5px;line-height:1.55;color:#555}' +
      '.bh-guest a{display:block;height:52px;line-height:52px;background:#111;color:#fff!important;text-align:center;font-size:16px;font-weight:700;text-decoration:none}' +
      '.bh-guest small{display:block;margin-top:8px;font-size:12px;color:#888}.bh-mem{max-width:400px;margin:0 auto 8px;font-size:13.5px;color:#555;text-align:left}';
    document.head.appendChild(st);
    var box = document.createElement('div'); box.className = 'bh-guest';
    box.innerHTML = '<b>가입 없이 바로 주문하기</b><p>회원가입·로그인 없이 바로 주문서로 갑니다.</p>' +
      '<a href="' + g.getAttribute('href') + '">비회원으로 바로 주문하기</a><small>주문 조회는 주문번호와 비밀번호로 합니다.</small>';
    form.parentNode.insertBefore(box, form);
    var mem = document.createElement('p'); mem.className = 'bh-mem'; mem.textContent = '회원이신가요? 로그인하면 적립금 3%가 쌓여요.';
    form.parentNode.insertBefore(mem, form);
    g.style.display = 'none';
    var note = g.nextElementSibling; if (note && /비회원의 경우/.test(note.innerText || '')) note.style.display = 'none';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

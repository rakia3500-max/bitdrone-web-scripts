/* 빛드론(bit-drone.shop) 분류 목록 화면 크기 맞춤 (2026-11-16 사장님 "B안으로 반영")
 * 위 메뉴(15px)에 비해 목록 제목·하위 분류·상품 사진이 너무 커 보이던 것 정리. 디자인 파일 권한이 없어 스크립트로 넣는다.
 * 1) PC(1025px 이상): 분류 제목 32px → 24px, 하위 분류 이름 18px → 15px
 * 2) 넓은 PC(1440px 이상): 분류 목록 상품 한 줄 4개 → 5개 (사진 약 373px → 295px)
 * 휴대폰·태블릿(1024px 이하)과 첫 화면 진열은 그대로. 시안: 08_쇼핑몰/빛드론_목록크기_시안_2026-11-16/
 * 되돌리기: 이 스크립트 태그만 지우면 원래대로.
 */
(function () {
  if (document.getElementById('bd-list-size')) return;
  var css = [
    '@media (min-width:1025px){',
    ' .xans-product-headcategory h1,.xans-product-headcategory h2{font-size:24px!important;letter-spacing:-0.01em}',
    ' .xans-product-menupackage .menuCategory li a{font-size:15px!important}',
    '}',
    '@media (min-width:1440px){',
    ' .xans-product-listnormal .prdList.grid4>li{width:20%!important}',
    '}'
  ].join('\n');
  var st = document.createElement('style');
  st.id = 'bd-list-size';
  st.appendChild(document.createTextNode(css));
  (document.head || document.documentElement).appendChild(st);
})();

/* 2026-12-02 사장님 "둘 다 추천안 반영"(B안) — 목록 아래 페이지 화살표 정리
 * (12-01 녹화: 매빅2 시리즈 분류 66 마지막 쪽에서 '다음 페이지'를 여러 번 누르고 나감 — 넘길 곳 없는 화살표가 진하게 보였음)
 * 1) 주소가 #none(넘길 곳 없음)인 화살표(처음·이전·다음·끝)는 흐리게, 눌러도 반응 없게
 * 2) 1쪽뿐인 목록은 화살표 4개를 숨김(쪽 번호 1은 그대로)
 * 모든 빛드론 분류 목록에 적용. 시안: 08_쇼핑몰/오늘의발견_시안_2026-12-02/시안/list_paging_B.js
 * 되돌리기: 08_쇼핑몰/웹스크립트_이전_2026-11-16/bit_scripttags.py --revert 1794818356893891 (11-16 판으로)
 */
(function () {
  if (!document.getElementById('bd-pg-css')) {
    var st = document.createElement('style'); st.id = 'bd-pg-css';
    st.textContent = '.xans-product-normalpaging>a.bd-pg-off{opacity:.25!important;pointer-events:none!important;cursor:default!important}' +
      '.xans-product-normalpaging.bd-pg-one>a{display:none!important}';
    (document.head || document.documentElement).appendChild(st);
  }
  function pg() {
    [].forEach.call(document.querySelectorAll('.xans-product-normalpaging'), function (p) {
      [].forEach.call(p.children, function (a) {
        if (a.tagName !== 'A' || (a.getAttribute('href') || '') !== '#none') return;
        a.classList.add('bd-pg-off'); a.setAttribute('aria-disabled', 'true'); a.setAttribute('tabindex', '-1');
      });
      if (p.querySelectorAll('ol > li').length <= 1) p.classList.add('bd-pg-one');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pg); else pg();
})();

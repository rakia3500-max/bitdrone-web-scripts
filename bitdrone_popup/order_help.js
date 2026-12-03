/* 빛드론 주문서 도움 — 2026-12-03 사장님 "5개 다 반영"(오늘의 발견 D2)
   상담이 필요한 상품(옵션 글자에 '상담이 필요한')이 주문서에 들어 있으면 주문서 맨 위에 상담 안내 상자.
   12-02 녹화: 독4(796) 손님이 비회원 주문서까지 와서 1,837만 원이 그대로 찍힌 화면을 보고 2분 뒤 나감.
   개인정보·쿠키를 읽거나 밖으로 보내지 않음. 화면 글자만 더함. 되돌리기: 카페24 스크립트 태그(ORDER_ORDERFORM)에서 빼면 원래대로 */
(function () {
  if (window.__bdOrderHelp) return; window.__bdOrderHelp = 1;
  var KAKAO = 'https://pf.kakao.com/_xfExiyd/chat', TEL = '070-5176-7075';
  function put() {
    if (document.getElementById('bdo-consult')) return true;
    var body = document.body ? document.body.innerText || '' : '';
    if (!/상담이\s*필요한\s*제품/.test(body)) return false;
    var h = [].filter.call(document.querySelectorAll('h2,h3,h4,strong,span,div'), function (x) {
      return (x.innerText || '').trim() === '배송지' && x.children.length <= 2 && (x.offsetWidth || x.offsetHeight);
    })[0];
    if (!h) return false;
    var sec = h; while (sec.parentElement && sec.parentElement.getBoundingClientRect().width <= 950 && sec.parentElement !== document.body) sec = sec.parentElement;
    var first = [].filter.call(sec.children, function (c) { return c.getBoundingClientRect().height > 0; })[0] || sec.firstChild;
    var n = document.createElement('div'); n.id = 'bdo-consult';
    n.style.cssText = 'margin:16px;padding:14px 16px;border:2px solid #1B64DA;border-radius:8px;background:#F3F8FF;font-size:14px;line-height:1.7;color:#191F28;text-align:left';
    n.innerHTML = '<b style="font-size:15px">상담이 필요한 제품이 들어 있어요</b><br>' +
      '결제 전에 구성·설치·납기를 먼저 안내해 드려요. 견적서·세금계산서·납품 서류도 바로 보내 드립니다.<br>' +
      '<a href="tel:' + TEL + '" style="color:#191F28;font-weight:700;text-decoration:none">전화 ' + TEL + '</a> · ' +
      '<a href="' + KAKAO + '" target="_blank" rel="noopener" style="color:#1B64DA;font-weight:700;text-decoration:underline">카카오톡 상담</a>' +
      ' (평일 09:00~18:00) — 이대로 주문해도 확인 전화를 드립니다.';
    sec.insertBefore(n, first);
    return true;
  }
  function go() { var k = 0, t = setInterval(function () { if (put() || ++k > 20) clearInterval(t); }, 500); put(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

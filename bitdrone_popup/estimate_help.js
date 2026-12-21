/* 빛드론 견적서 도움 — 2026-12-21 (사장님 "우리 데이터 활용해서 넣을 수 없니")
   카페24 견적서(장바구니 → 견적서출력)가 사업자등록번호·직인 없이 나오고, 신청 창에 카페24 샘플 안내문이 그대로 보여서 화면에서 보완.
   1) /order/basket.html        상세의 '장바구니에 담고 견적서 바로 뽑기'(buy_help.js E)로 온 손님에게 '견적서출력' 단추를 한 번 짚어 줌
   2) /estimate/userform.html   개인정보 칸 맨 앞 카페24 샘플 안내문("** 본 양식은 … 샘플로 제공되는 서식 … **")만 지움 — 나머지 글자는 그대로
   3) /estimate/print.html      공급자 칸에 사업자등록번호 줄 + 대표자 옆 직인, 옛 익스플로러 도움말 → 지금 브라우저용, '파일다운로드' 글자 넘침
   개인정보·쿠키를 읽거나 밖으로 보내지 않음. 화면 글자·그림만 더함.
   한계: [이메일전송]·[파일다운로드]로 나가는 견적서는 카페24 서버가 만들어 여기서 더한 것이 안 들어갈 수 있음 → 관리자 설정이 정식.
   되돌리기: 카페24 스크립트 태그에서 이 파일만 빼면 원래대로 */
(function () {
  if (window.__bdEstHelp) return; window.__bdEstHelp = 1;
  var BIZ_NO = '861-86-00976';          // 빛드론 몰 아래 사업자 정보 줄과 같은 번호
  var STAMP = '';                       // 직인 그림 주소(비어 있으면 직인은 안 넣음)
  var p = location.pathname;

  function basket() {
    var t = 0; try { t = +sessionStorage.getItem('bdEst') || 0; sessionStorage.removeItem('bdEst'); } catch (e) {}
    if (!t || Date.now() - t > 10 * 60 * 1000) return;
    var b = [].filter.call(document.querySelectorAll('a,button'), function (x) { return /estimatePrint/.test(x.getAttribute('onclick') || '') && x.offsetParent; })[0];
    if (!b || document.querySelector('.bde-tip')) return;
    var css = document.createElement('style');
    css.textContent = '.bde-on{outline:3px solid #FFD43B!important;outline-offset:2px;position:relative}' +
      '.bde-tip{position:absolute;z-index:50;background:#191F28;color:#fff;font-size:13px;font-weight:700;line-height:1.4;padding:8px 12px;border-radius:6px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.2)}' +
      '.bde-tip:after{content:"";position:absolute;left:18px;bottom:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#191F28}';
    document.head.appendChild(css);
    b.classList.add('bde-on');
    b.scrollIntoView({ block: 'center' });
    var tip = document.createElement('div'); tip.className = 'bde-tip'; tip.textContent = '여기를 누르면 견적서가 열려요';
    document.body.appendChild(tip);
    function place() { var r = b.getBoundingClientRect(); tip.style.left = Math.max(8, r.left + window.pageXOffset) + 'px'; tip.style.top = (r.top + window.pageYOffset - tip.offsetHeight - 10) + 'px'; }
    place(); window.addEventListener('resize', place);
    function off() { tip.remove(); b.classList.remove('bde-on'); }
    b.addEventListener('click', off); setTimeout(off, 20000);
  }

  function userform() {
    var a = document.querySelector('.agree');
    if (!a) return;
    var h = a.innerHTML, n = h.replace(/^\s*\*\*\s*본 양식은[\s\S]*?\*\*\s*(?:<br\s*\/?>\s*)*/, '');
    if (n !== h && /개인정보의 수집/.test(n)) a.innerHTML = n;
  }

  function print() {
    var css = document.createElement('style');
    css.textContent = '.bde-seal{position:absolute;right:28%;top:50%;width:62px;height:62px;margin-top:-31px;opacity:.92;pointer-events:none;mix-blend-mode:multiply}' +
      '.xans-estimate-print .btnDownload{letter-spacing:-1px;white-space:nowrap}';
    document.head.appendChild(css);
    // 도움말: 익스플로러 메뉴 안내 → 지금 브라우저 안내
    [].forEach.call(document.querySelectorAll('.xans-estimate-print li'), function (li) {
      if (/익스플로러/.test(li.textContent)) li.textContent = '[인쇄하기]를 누르면 견적서만 인쇄됩니다. PDF로 보관하려면 인쇄 창에서 「PDF로 저장」을 고르세요.';
    });
    var tb = [].filter.call(document.querySelectorAll('table'), function (t) { var c = t.querySelector('caption'); return c && /공급자/.test(c.textContent); })[0];
    if (!tb || tb.querySelector('.bde-biz')) return;
    var head = tb.querySelector('th[rowspan]'), rows = tb.querySelectorAll('tbody tr');
    var first = rows[0];
    if (head && first) {
      // 사업자등록번호 줄을 맨 위에: '공급자' 칸(rowspan)을 새 줄로 옮겨 한 칸 늘림
      var tr = document.createElement('tr'); tr.className = 'bde-biz';
      head.setAttribute('rowspan', (+head.getAttribute('rowspan') || rows.length) + 1);
      tr.appendChild(head);
      var th = document.createElement('th'); th.setAttribute('scope', 'row'); th.textContent = '사업자등록번호';
      var td = document.createElement('td'); td.setAttribute('colspan', '3'); td.textContent = BIZ_NO;
      tr.appendChild(th); tr.appendChild(td);
      first.parentNode.insertBefore(tr, first);
    }
    if (STAMP) {
      var boss = [].filter.call(tb.querySelectorAll('th'), function (x) { return x.textContent.replace(/\s/g, '') === '대표자'; })[0];
      var cell = boss && boss.parentNode.querySelector('td');
      if (cell) {
        cell.style.position = 'relative';
        if (!/\(인\)/.test(cell.textContent)) cell.appendChild(document.createTextNode(' (인)'));
        var im = document.createElement('img'); im.className = 'bde-seal'; im.alt = '직인'; im.src = STAMP;
        cell.appendChild(im);
      }
    }
  }

  function run() {
    try {
      if (p.indexOf('/order/basket.html') === 0) basket();
      else if (p.indexOf('/estimate/userform.html') === 0) userform();
      else if (p.indexOf('/estimate/print.html') === 0) print();
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

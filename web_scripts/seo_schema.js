/* 구글용 구조화 데이터(JSON-LD) 주입 (2026-10-19, 2026-11-02 재고 판정 수정)
 * - 빛드론(카페24 스크립트태그) + 드론박스(고도몰 외부 스크립트) 공용. 호스트로 몰을 구분한다.
 * - 홈: Organization + WebSite(사이트 검색 SearchAction)
 * - 드론박스 상품 상세: Product(이름·이미지·설명·브랜드·SKU·가격·재고). 빛드론은 카페24가 이미 Product를 내보내므로 건너뜀.
 * - 값은 페이지에 이미 있는 것만 쓴다(og 메타, 고도몰 setGoodsPrice, 상세 구매 버튼). 없으면 넣지 않는다.
 * - 같은 종류의 JSON-LD가 이미 있으면 중복 주입하지 않는다.
 * - 11-02 수정: 재고는 '상세 구매 버튼 영역'(PC .btn_choice_box / 모바일 .detail_prd_btn)만 보고 판정한다.
 *   (예전: 페이지 어디든 class에 soldout이 있으면 품절 → 관련 상품 목록의 품절 상품 때문에 판매 중 상품이 품절로,
 *    모바일 '구매불가'(detail_prd_no_btn)는 못 잡아 살 수 없는 상품이 재고 있음으로 나갔다.)
 *   구매 가능/불가를 확실히 못 가리면 Product를 넣지 않는다. 가격 1,000원 미만(견적 문의 상품 10원 등)도 넣지 않는다.
 * - 12-24 추가: 드론박스 상세 설명 안에 남아 있는 Product 마이크로데이터(가격 없음)를 걷어 낸다.
 *   서치콘솔 제품 스니펫 "'offers', 'review' 또는 'aggregateRating'을 지정해야 합니다" 오류의 원인(상품 10개).
 *   상세 안 Article·HowTo·FAQPage 표시와 화면에 보이는 글은 건드리지 않는다. Product는 이 스크립트의 JSON-LD 하나만 남긴다.
 * - 12-30 추가: 빛드론 첫 화면·이용안내에 배송비·반품 기준(판매자 전체 기준). 값은 손님 화면 안내 글과 같게만 적는다.
 *   카페24가 내보내는 Organization 과 같은 @id 를 써서 한 회사로 합쳐지게 한다. 배송비·반품 규정이 바뀌면 여기도 고칠 것.
 */
(function () {
  var host = location.hostname, path = location.pathname;
  var isBit = /(^|\.)bit-drone\.shop$/.test(host);
  var isBox = /(^|\.)drone-box\.co\.kr$/.test(host);
  if (!isBit && !isBox) return;

  var SITE = isBit ? {
    name: '빛드론',
    url: 'https://bit-drone.shop/',
    desc: 'DJI 드론 전문 판매점 — 촬영용·산업용·측량용·농업용 드론과 오즈모 카메라',
    search: 'https://bit-drone.shop/product/search.html?keyword={search_term_string}'
  } : {
    name: '드론박스',
    url: 'https://www.drone-box.co.kr/',
    desc: 'DJI 정품 드론·오즈모 카메라와 농업·산업용 드론 부품 쇼핑몰',
    search: 'https://www.drone-box.co.kr/goods/goods_search.php?keyword={search_term_string}'
  };

  var MIN_PRICE = 1000; // 이보다 싼 값은 견적 문의용 표시 가격(10원 등)으로 보고 Product를 넣지 않는다

  function meta(sel) {
    var m = document.querySelector(sel);
    return m ? (m.getAttribute('content') || '').trim() : '';
  }
  function hasType(type) {
    var list = document.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < list.length; i++) {
      try {
        var d = JSON.parse(list[i].text || list[i].textContent || '');
        var arr = Array.isArray(d) ? d : [d];
        for (var j = 0; j < arr.length; j++) if (arr[j] && arr[j]['@type'] === type) return true;
      } catch (e) { /* 무시 */ }
    }
    return false;
  }
  function add(obj) {
    if (hasType(obj['@type'])) return;
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.setAttribute('data-seo-schema', obj['@type']);
    s.text = JSON.stringify(obj);
    (document.head || document.documentElement).appendChild(s);
  }
  function absUrl(u) {
    if (!u) return '';
    if (/^\/\//.test(u)) return 'https:' + u;
    if (/^https?:/.test(u)) return u;
    return location.origin + (u.charAt(0) === '/' ? '' : '/') + u;
  }

  /* 드론박스 상세의 구매 가능 여부: 'yes' | 'no' | '' (모름)
   * 관련 상품·추천 목록(item_soldout, goods_prd_soldout 등)은 보지 않는다. */
  function boxBuyState() {
    var area = document.querySelector('.btn_choice_box') ||      // PC 스킨: 바로 구매·장바구니 / 구매 불가 버튼 묶음
               document.querySelector('.detail_prd_btn') ||      // 모바일 스킨: 하단 구매 버튼 묶음
               document.querySelector('.js_goods_view_buy_btn');
    if (!area) return '';
    if (area.querySelector('.btn_add_soldout, .detail_prd_no_btn, .btn_soldout, .btn_soldOut')) return 'no';
    var txt = (area.textContent || '').replace(/\s+/g, '');
    if (/구매불가|품절|soldout/i.test(txt)) return 'no';
    if (area.querySelector('.btn_add_order, .detail_order_btn, .btn_add_cart, #cartBtn')) return 'yes';
    return '';
  }

  /* 상세 설명 안 Product 마이크로데이터 걷어 내기 (가격이 없어 구글이 '잘못된 제품'으로 셈).
   * Product 표시(itemscope·itemtype)와 그 바로 아래 itemprop 만 뗀다. 안쪽의 다른 항목(Article·HowTo·FAQPage)은 그대로. */
  function stripDetailProduct() {
    var list = document.querySelectorAll('[itemscope][itemtype*="schema.org/Product"]');
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      var props = el.querySelectorAll('[itemprop]');
      var own = [];
      for (var j = 0; j < props.length; j++) {
        var a = props[j].parentNode, mine = true;
        while (a && a !== el) { if (a.hasAttribute && a.hasAttribute('itemscope')) { mine = false; break; } a = a.parentNode; }
        if (mine) own.push(props[j]);
      }
      var hasOffer = false;
      for (var k = 0; k < own.length; k++) if (/^(offers|review|aggregateRating)$/.test(own[k].getAttribute('itemprop'))) hasOffer = true;
      if (hasOffer) continue; // 가격·후기가 제대로 붙은 Product 는 그대로 둔다
      for (var m = 0; m < own.length; m++) {
        if (own[m].tagName === 'META' && !own[m].hasAttribute('itemscope')) { if (own[m].parentNode) own[m].parentNode.removeChild(own[m]); }
        else own[m].removeAttribute('itemprop');
      }
      el.removeAttribute('itemscope');
      el.removeAttribute('itemtype');
      n++;
    }
    return n;
  }

  /* 빛드론 배송비·반품 기준 (상품 상세 '배송정보·교환 및 반품정보'와 이용안내 글 그대로) */
  function bitPolicies(org) {
    var won = function (v) { return { '@type': 'MonetaryAmount', value: v, currency: 'KRW' }; };
    var kr = { '@type': 'DefinedRegion', addressCountry: 'KR' };
    org['@id'] = 'https://bit-drone.shop/#organization';
    org.hasShippingService = {
      '@type': 'ShippingService', name: '택배 배송',
      description: '50,000원 이상 무료, 미만 3,500원. 도서·산간 일부 지역은 배송비가 추가될 수 있습니다.',
      fulfillmentType: 'https://schema.org/FulfillmentTypeDelivery',
      shippingConditions: [
        { '@type': 'ShippingConditions', shippingDestination: kr, orderValue: { '@type': 'MonetaryAmount', minValue: 0, maxValue: 49999, currency: 'KRW' }, shippingRate: won(3500) },
        { '@type': 'ShippingConditions', shippingDestination: kr, orderValue: { '@type': 'MonetaryAmount', minValue: 50000, currency: 'KRW' }, shippingRate: won(0) }
      ]
    };
    org.hasMerchantReturnPolicy = {
      '@type': 'MerchantReturnPolicy', applicableCountry: 'KR', returnPolicyCountry: 'KR',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 7,
      returnMethod: 'https://schema.org/ReturnByMail',
      returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
      itemDefectReturnFees: 'https://schema.org/FreeReturn',
      merchantReturnLink: 'https://bit-drone.shop/shopinfo/guide.html'
    };
    return org;
  }

  /* 드론박스 스킨 정보표(Product JSON-LD)에 description 이 없으면 그 페이지의 메타 설명을 그대로 넣는다. (2026-12-31) */
  function fillDescription() {
    var desc = meta('meta[name="description"]');
    if (!desc) return;
    var list = document.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < list.length; i++) {
      try {
        var d = JSON.parse(list[i].text || '');
        if (d && d['@type'] === 'Product' && !d.description) { d.description = desc; list[i].text = JSON.stringify(d); }
      } catch (e) { /* 무시 */ }
    }
  }

  function run() {
    if (isBit && path === '/shopinfo/guide.html') add(bitPolicies({ '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.url }));
    var isHome = isBit ? (path === '/' || path === '/index.html')
                       : (path === '/' || path === '/index.php' || /^\/main\/index\.php$/.test(path));
    if (isHome) {
      var org = { '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.url, description: SITE.desc };
      var logo = document.querySelector('img[alt*="로고"], img[alt*="logo" i], .logo img, #logo img, h1 img');
      if (logo && logo.src) org.logo = absUrl(logo.getAttribute('src'));
      if (isBit) bitPolicies(org);
      add(org);
      add({
        '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url,
        potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: SITE.search }, 'query-input': 'required name=search_term_string' }
      });
    }

    if (isBox && /\/goods\/goods_view\.php/.test(path)) {
      stripDetailProduct();
      fillDescription();
      var js = '';
      for (var i = 0; i < document.scripts.length; i++) if (!document.scripts[i].src) js += (document.scripts[i].text || '') + '\n';
      var price = (js.match(/['"]setGoodsPrice['"]\s*:\s*['"]([\d.]+)['"]/) || [])[1];
      var no = (js.match(/['"]setGoodsNo['"]\s*:\s*['"](\d+)['"]/) || [])[1] || (location.search.match(/goodsNo=(\d+)/) || [])[1];
      var name = meta('meta[property="og:title"]') || (document.title || '').trim();
      var img = absUrl(meta('meta[property="og:image"]'));
      var desc = meta('meta[name="description"]');
      var canon = document.querySelector('link[rel="canonical"]');
      var state = boxBuyState();
      if (name && price && parseFloat(price) >= MIN_PRICE && state) {
        var p = {
          '@context': 'https://schema.org', '@type': 'Product', name: name,
          offers: {
            '@type': 'Offer', price: String(Math.round(parseFloat(price))), priceCurrency: 'KRW',
            availability: state === 'yes' ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            url: canon ? canon.href : location.href,
            seller: { '@type': 'Organization', name: SITE.name }
          }
        };
        if (img) p.image = [img];
        if (desc) p.description = desc;
        if (no) p.sku = no;
        if (/^DJI\b/i.test(name)) p.brand = { '@type': 'Brand', name: 'DJI' };
        add(p);
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();

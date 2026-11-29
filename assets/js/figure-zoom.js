// 포스트 그림 확대/이동 초기화 (svg-pan-zoom)
// 대상: object로 임베드된 SVG 그림. 가로 100%로 맞춘 뒤 휠과 버튼으로 확대하고 끌어서 이동한다.
window.addEventListener('load', function () {
  function initPanZoom(objId) {
    var obj = document.getElementById(objId);
    if (!obj) return;
    var svg = obj.contentDocument && obj.contentDocument.documentElement;
    if (!svg || obj.__panzoom) return;
    try {
      svgPanZoom(svg, {
        controlIconsEnabled: true,
        fit: true,
        contain: true,
        minZoom: 0.5,
        maxZoom: 12,
        zoomScaleSensitivity: 0.25
      });
      obj.__panzoom = true;
    } catch (e) { /* 확대 실패해도 그림 자체는 표시된다 */ }
  }
  ['fig-timeline-obj', 'fig-company-map-obj'].forEach(function (id) {
    initPanZoom(id);
    var obj = document.getElementById(id);
    if (obj) obj.addEventListener('load', function () { initPanZoom(id); });
  });
});

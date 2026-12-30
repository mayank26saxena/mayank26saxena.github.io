// Previews: each button shows one state. data-c, data-m and data-t hold an element's class, position or text per state.
document.querySelectorAll('.pv').forEach(function (pv) {
  var buttons = pv.querySelectorAll('button');
  var each = function (k, i, f) { pv.querySelectorAll('[data-' + k + ']').forEach(function (el) { f(el, JSON.parse(el.dataset[k])[i]); }); };
  buttons.forEach(function (btn, i) {
    btn.addEventListener('click', function () {
      pv.dataset.state = i;
      buttons.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); });
      each('c', i, function (el, v) { el.setAttribute('class', v); });
      each('m', i, function (el, v) { el.style.transform = v; });
      each('t', i, function (el, v) { el.textContent = v; });
    });
  });
});

(function () {
  var root = document.documentElement;
  var themeButtons = document.querySelectorAll('[data-theme-toggle]');
  var themeIcons = document.querySelectorAll('[data-theme-icon]');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function syncTheme() {
    var isDark = root.dataset.theme !== 'light';
    themeIcons.forEach(function (icon) { icon.textContent = isDark ? '☀' : '☾'; });
    themeButtons.forEach(function (button) {
      button.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
    });
    if (themeMeta) themeMeta.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
  }

  themeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var next = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      try { localStorage.setItem('filime-theme', next); } catch (error) {}
      syncTheme();
    });
  });

  syncTheme();
}());

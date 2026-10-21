// Reuse the original buttons and their handlers. Desktop camera, pointer
// coordinates, renderer sizing and browser orientation are left untouched.
const menus = [];

function compactMenu(container, panel, id, label) {
  panel.id = id;
  panel.classList.add('desktopMenuPanel');
  const toggle = document.createElement('button');
  toggle.id = id + 'Toggle';
  toggle.type = 'button';
  toggle.className = 'desktopMenuToggle';
  toggle.setAttribute('aria-controls', id);
  const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  arrow.classList.add('desktopMenuArrow');
  arrow.setAttribute('viewBox', '0 0 32 32');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.setAttribute('focusable', 'false');
  const triangle = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  triangle.setAttribute('d', 'M21 7 L9 16 L21 25 Z');
  arrow.append(triangle);
  toggle.append(arrow);
  const setOpen = open => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', label + (open ? 'を閉じる' : 'を開く'));
  };
  setOpen(false);
  container.append(toggle);
  toggle.addEventListener('click', () => {
    const open = panel.hidden;
    for (const menu of menus) menu.setOpen(false);
    setOpen(open);
  });
  // Capture before the original start handlers stop event propagation.
  panel.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button && !button.disabled) setOpen(false);
  }, { capture: true });
  menus.push({ container, panel, toggle, setOpen });
}

function prepareDesktopMenus() {
  const bar = document.querySelector('.top-bar');
  const dock = document.querySelector('#battleStage .boardDock');
  if (!bar || !dock) return false;
  if (!document.getElementById('desktopTopMenu')) {
    compactMenu(bar, bar.querySelector(':scope > div'), 'desktopTopMenu', 'ゲームメニュー');
  }
  if (!document.getElementById('desktopBottomMenu')) {
    const panel = document.createElement('div');
    panel.append(...dock.children);
    dock.append(panel);
    compactMenu(dock, panel, 'desktopBottomMenu', '操作・履歴メニュー');
  }
  document.body.classList.add('desktopCompactUI');
  return true;
}

document.addEventListener('click', event => {
  for (const menu of menus) {
    if (!menu.container.contains(event.target)) menu.setOpen(false);
  }
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const open = menus.find(menu => !menu.panel.hidden);
  if (open) { open.setOpen(false); open.toggle.focus(); }
});
// boot.js imports the desktop renderer asynchronously; disconnect as soon as
// its original dock exists instead of observing DOM updates during gameplay.
if (!prepareDesktopMenus()) {
  const startupObserver = new MutationObserver(() => {
    if (prepareDesktopMenus()) startupObserver.disconnect();
  });
  startupObserver.observe(document.getElementById('battleStage'), { childList: true });
}

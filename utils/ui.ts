let toastTimer: number | undefined;

export function showToast(message: string, isError = false) {
  // 如果已有提示，先移除，避免叠加
  const old = document.getElementById('ext-share-toast');
  if (old) old.remove();
  if (toastTimer) window.clearTimeout(toastTimer);

  const toast = document.createElement('div');
  toast.id = 'ext-share-toast';
  toast.textContent = message;

  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '40px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: isError ? 'rgba(220, 38, 38, 0.9)' : 'rgba(0, 0, 0, 0.8)',
    color: '#fff',
    padding: '8px 16px',
    borderRadius: '6px',
    fontSize: '14px',
    fontFamily: 'system-ui, sans-serif',
    zIndex: '2147483647',
    pointerEvents: 'none', // 不挡鼠标点击
    opacity: '0',
    transition: 'opacity 0.2s ease',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
    whiteSpace: 'nowrap',
  });

  document.body.appendChild(toast);

  // 下一帧再改 opacity，触发淡入
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
  });

  toastTimer = window.setTimeout(() => {
    toast.style.opacity = '0';
    window.setTimeout(() => toast.remove(), 200);
  }, 1800);
}

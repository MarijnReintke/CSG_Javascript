document.addEventListener('keydown', (e) => {
  const win = nw.Window.get();

  if (e.key === 'Escape' && win.isFullscreen) {
    win.leaveFullscreen();
  } else if (e.key === 'F11') {
    e.preventDefault();
    win.toggleFullscreen();
  }
});

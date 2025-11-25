const pressBtn = document.getElementById('pressBtn');
const introWrap = document.getElementById('introWrap');
const introVideo = document.getElementById('introVideo');
const title911 = document.getElementById('title911');
setTimeout(() => {
  title911.classList.add('show');
}, 1000);
setTimeout(() => {
  pressBtn.style.opacity = '1';
  pressBtn.style.pointerEvents = 'auto';
  document.addEventListener('keydown', onEnterPress);
}, 2000);
function onEnterPress(e) {
  if (e.key === 'Enter') goToMenu();
}
pressBtn.addEventListener('click', goToMenu);
function goToMenu() {
  window.location.href = 'menu.html';
}

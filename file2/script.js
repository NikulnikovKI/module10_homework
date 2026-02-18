const screenInfoBtn = document.querySelector('.j-btn-screen-info');

screenInfoBtn.addEventListener('click', () => {
  const screenWidth = window.screen.width;
  const screenHeight = window.screen.height;
  const availableScreenWidth = window.screen.availWidth;
  const availableScreenHeight = window.screen.availHeight;

  alert(
    `Размеры экрана:\n` +
    `  Общая ширина: ${screenWidth}px\n` +
    `  Общая высота: ${screenHeight}px\n` +
    `Доступная ширина (без панелей): ${availableScreenWidth}px\n` +
    `Доступная высота (без панелей): ${availableScreenHeight}px`
  );
});

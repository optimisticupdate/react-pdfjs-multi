import 'custom-event-polyfill';

(() => {
  const throttle = (type: string, name: string) => {
    let running = false;
    const func = () => {
      if (running) {
        return;
      }
      running = true;
      requestAnimationFrame(() => {
        window.dispatchEvent(new CustomEvent(name));
        running = false;
      });
    };
    window.addEventListener(type, func);
  };

  throttle('resize', 'resizeAutoZoom');
})();

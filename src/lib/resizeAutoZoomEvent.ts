(() => {
  const throttle = (type: string, name: string) => {
    let running = false;
    const func = () => {
      if (running) {
        return;
      }
      running = true;
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event(name));
        running = false;
      });
    };
    window.addEventListener(type, func);
  };

  throttle('resize', 'resizeAutoZoom');
})();

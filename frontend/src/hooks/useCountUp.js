import { useEffect, useState } from 'react';

const useCountUp = (target, duration = 700) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame = null;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setValue(Math.floor(progress * target));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => frame && cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
};

export default useCountUp;

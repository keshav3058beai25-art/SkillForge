import { useState, useEffect } from 'react';

/**
 * useDebounce Hook
 * Delays updating the returned value until after `delay` ms have elapsed
 * since the last time `value` changed. Prevents excessive filtering or API calls.
 *
 * @template T
 * @param {T} value
 * @param {number} delay
 * @returns {T}
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;

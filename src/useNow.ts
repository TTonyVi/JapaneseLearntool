import { useEffect, useState } from 'react';

/** Thời điểm hiện tại, tự cập nhật định kỳ để số từ "đến hạn" đổi theo giờ mà không cần tải lại trang. */
export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

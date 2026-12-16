'use client';

import { useEffect, useState } from 'react';
import { getDeviceId } from 'device-uuid';

export function DeviceId() {
  const [id, setId] = useState<string | null>(null);

  useEffect(() => {
    getDeviceId('standard').then(setId); // null only if not in a browser
  }, []);

  return <p>Device ID: {id ?? '...'}</p>;
}

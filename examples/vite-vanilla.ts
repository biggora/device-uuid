import { DeviceUUID, getDeviceId } from 'device-uuid';

const id = await getDeviceId('minimal');
const info = new DeviceUUID().parse();

document.querySelector('#app')!.textContent =
  `${id} - ${info.browser} on ${info.os}${info.isMobile ? ' (mobile)' : ''}`;

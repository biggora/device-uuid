// Server-side: parse an explicit user-agent string. Do not use get()/getAsync() here.
import { DeviceUUID } from 'device-uuid';

const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1';
const info = new DeviceUUID().parse(ua);

console.log(info.browser, info.os, { isMobile: info.isMobile, isBot: info.isBot });

import {release} from './release-info.js';
const channel = {development:'Desarrollo',staging:'Pruebas',production:''}[release.environment];
const suffix = channel ? ` · ${channel}` : '';
for (const el of document.querySelectorAll('[data-release-version]')) el.textContent = `· v${release.version}${suffix}`;
for (const el of document.querySelectorAll('[data-release-info]')) el.textContent = `Versión ${release.version}${suffix} · revisión ${release.revision}`;

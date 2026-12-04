import {release} from './release-info.js';
const channel = {development:'Desarrollo',staging:'Pruebas',production:'Producción'}[release.environment];
for (const el of document.querySelectorAll('[data-release-version]')) el.textContent = `· v${release.version} · ${channel}`;
for (const el of document.querySelectorAll('[data-release-info]')) el.textContent = `Versión ${release.version} · ${channel} · revisión ${release.revision}`;

# SIGM · CR Alameda

Sistema Integral de Gestión Ministerial de Celebremos la Recuperación Alameda. Conserva la autoría y marca original de Lumina Digital Lab. Proyecto privado.

**Estado:** `1.1.0-alpha.2` (desarrollo). Producción actual indicada por coordinación: antigua V57, catalogada como `1.0.0` en este historial; no se comprobó el despliegue remoto ni se modificó Firebase.

## Inicio rápido (Windows, macOS, Linux)

1. Instalar Git, Node.js 22 o superior, Java (versión compatible con Firebase Emulator Suite; preferir JDK 21) y Firebase CLI (`npm install -g firebase-tools`).
2. Abrir una terminal en la raíz del repositorio. Ejecutar `npm test`.
3. Ejecutar `npm run dev` para compilar y arrancar Auth, RTDB y Hosting emulados. Abrir `http://localhost:5000` y la consola de emuladores `http://localhost:4000`.
4. Crear usuarios y datos ficticios en los emuladores. Consultar [TESTING.md](TESTING.md). Nunca importar datos ministeriales reales.

No hay dependencias npm locales. El SDK web de Firebase 10.12.0 se carga desde CDN como en V57; por ello la interfaz requiere red para cargarlo incluso con emuladores. `npm run build` crea un sitio local en `dist/`, no publica nada. Solo `dist/` es público cuando se despliega. No abrir `web/index.html` directamente, pues la configuración se genera al compilar.

## Estructura

- `web/`: aplicación y portal, recursos, calendario y PWA.
- `firebase/`: reglas de seguridad RTDB.
- `config/`: configuración web pública de producción y ejemplo de pruebas. No contiene claves privadas de servicio.
- `scripts/`: compilación por ambiente, arranque local y publicación explícita.
- `pruebas/`: pruebas de lógica y configuración.
- `.github/`: integración continua, solicitudes de cambios y plantillas.
- `docs/`: historial anterior, vista demostrativa y operación Git. Las guías históricas no son instrucciones de despliegue actuales.

## Documentación vigente

[Historial](CHANGELOG.md) · [Hoja de ruta](ROADMAP.md) · [Arquitectura](ARCHITECTURE.md) · [Seguridad](SECURITY.md) · [Publicación](DEPLOYMENT.md) · [Pruebas](TESTING.md) · [Flujo Git/GitHub](docs/GIT_WORKFLOW.md) · [Decisiones](docs/DECISIONS.md)

La versión preliminar incluye calendario de coordinación y vista de líderes. Comunicación, eventos y Google Sheets siguen pendientes. No se debe desplegar una alpha, beta ni RC en producción.

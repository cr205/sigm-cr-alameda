# Historial de cambios

El formato sigue SemVer: MAJOR.MINOR.PATCH y sufijos alpha, beta y rc. Las fechas documentan entregas locales, no despliegues.

## 1.1.2 — 2026-12-10

- Logo vectorial de Celebremos la Recuperación con fondo transparente, en naranja sobre fondos claros y en blanco sobre fondos oscuros.

## 1.1.1 — 2026-12-10

- Bienvenida institucional, acceso con contraseña visible opcional y mejor contraste de navegación.
- Identificación del entorno solo en pruebas y desarrollo.

## 1.1.0 - 2026-12-10

- Primera version estable del SIGM CR Alameda.
- Calendario ministerial, asignaciones, confirmaciones y administracion de usuarios.

## 1.1.0-beta.5 — 2026-12-10

- Lectura completa de usuarios desde Firebase sin depender de snapshots parciales; protección ante respuestas tardías y errores de recarga.

## 1.1.0-beta.4 — 2026-12-09

- Selector único del responsable, estado vacío explícito y nombre de invitado solo cuando corresponde.
- Conservación de asignaciones previas aun sin fichas disponibles.

## 1.1.0-beta.3 — 2026-12-09

- Selección de servidores desde fichas existentes; retiro del directorio separado de la interfaz.
- Compartir un viernes por WhatsApp y descargar tarjeta PNG.
- Calendario mensual restringido a coordinación y líderes de Grupo Abierto.

## 1.1.0-beta.2 — 2026-12-09

- Directorio con usuarios existentes visibles automáticamente, sin duplicar cuentas.
- Completar fichas reutiliza nombre, cuenta y función sugerida por el rol; conserva fichas existentes y permisos.

## 1.1.0-beta.1 — 2026-12-08

- Directorio ministerial privado de coordinación, con funciones y cuenta personal opcional.
- Asignación de lecciones y testimonios por nombre; confirmación manual cuando no hay cuenta.
- Conserva las asignaciones anteriores y la separación de datos publicados.

## 1.1.0-alpha.2 — 2026-12-04 (base técnica)

- Historial Git de la V57 y la V58 preliminar; ramas `main` y `develop` y etiquetas de referencia.
- Identificación de versión, canal y revisión en ambas interfaces, conservando la marca original.
- Configuración separada para DEV (emuladores), STAGING (proyecto Firebase independiente) y PROD (Firebase actual).
- Compilación aislada; Hosting solo recibe `dist/`. Reglas y documentación quedan fuera de la raíz pública.
- Comandos de publicación con proyecto explícito; el comando de producción rechaza versiones preliminares y exige rama main, tag coincidente, árbol limpio y confirmación.
- Pruebas automáticas de calendario y aislamiento; flujo CI para GitHub y plantillas de trabajo.
- No se modifica el modelo de datos ni las reglas del calendario respecto de alpha.1. No se ejecuta ningún despliegue.
- Pendientes: probar emuladores, revisión de reglas y UI, configurar proyecto staging, repositorio remoto y aprobación. Comunicación y Eventos se pospone a alpha.3 para cerrar esta base técnica primero.

## 1.1.0-alpha.1 — 2026-12-04 (antes V58 preliminar)

- Calendario 2027: 48 viernes, alternancia de equipos, invitado pastoral provisional y tres encuentros en continuidad.
- Borrador de coordinación, publicación mensual, vista de líderes y confirmación propia.
- Nuevos nodos RTDB: `calendario_coordinacion`, `calendario_lideres`, `calendario_asignaciones`.
- Pruebas de lógica y persistencia simulada; no se validó contra Firebase real ni emuladores.

## 1.0.0 — referencia histórica (antes V57)

- Base recibida de asistencia, participantes, grupos, usuarios, estadísticas y portal.
- Etiqueta de equivalencia histórica; no implica que esta copia se verificó byte a byte con el sitio desplegado.
- Historial anterior en `docs/legacy/`. No inventamos commits para versiones no recibidas.

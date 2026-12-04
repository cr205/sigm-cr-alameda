# Operación y publicación

**No desplegar esta versión alpha en producción.** Firebase se mantiene como hosting, Realtime Database y Authentication.

## 1. Preparar DEV

Instalar Node.js 22+, Git, Firebase CLI (`npm install -g firebase-tools`) y Java compatible con los emuladores. Ejecutar `npm test` y `npm run dev`. Los emuladores usan `demo-sigm`, no requieren crear proyecto real. Verificar que el pie muestre Desarrollo y que el proyecto de los emuladores sea demo-sigm.

## 2. Crear STAGING (una vez)

En https://console.firebase.google.com/ crear un proyecto nuevo, por ejemplo `sigm-cr-staging` si está disponible. No reutilizar producción. Crear Hosting, Realtime Database y Authentication (proveedores requeridos), registrar una aplicación web y habilitar dominios autorizados del proyecto de prueba. Copiar sus valores de configuración web a `config/staging.local.json` a partir de `config/staging.example.json`; el archivo se ignora en Git. No usar una cuenta de servicio ni token en ese archivo. Configurar solo datos ficticios y acceso de pruebas, restringir permisos administrativos. Comprobar cuotas y costos del nuevo proyecto. Si no se dispone de un proyecto adicional, continuar en DEV; no simular staging apuntando a PROD.

Autenticar Firebase CLI con `firebase login`, verificar proyectos con `firebase projects:list`, ejecutar `npm test`, `npm run build -- staging` para validar, y **solo cuando se desee publicar a ese proyecto de prueba** `npm run deploy:staging`. El script pasa el ID de proyecto explícitamente y rechaza referencias conocidas a producción. Verificar el dominio antes de ingresar credenciales y probar roles. No usar previews de Hosting en producción para pruebas de datos.

## 3. Promoción de una versión estable

Flujo: feature/fix → revisión y CI → develop → staging → beta/RC → aprobación → main → tag estable. Antes de una entrega, actualizar `VERSION`, `package.json`, `CHANGELOG.md` y pruebas, registrar qué cambió y riesgos. No usar números de versión reciclados. Para producción, el comando requiere una versión estable, rama `main`, árbol limpio, etiqueta `v<version>` en HEAD y confirmación explícita. Las etiquetas y `main` deben corresponder a código aprobado. La rama main inicial conserva la referencia V57; no se debe desplegar directamente ese histórico.

Checklist (registrar responsable, fecha y resultado):

- [ ] Pruebas automáticas y de emulador aprobadas.
- [ ] Pruebas en staging y verificación de roles aprobadas.
- [ ] Respaldo RTDB exportado y protegido; reglas vigentes y release de Hosting registrados; accesos administrativos verificados. Las copias RTDB NO respaldan las cuentas Auth.
- [ ] Compatibilidad histórica y cambios de datos revisados; recuperación ensayada.
- [ ] Coordinación aprueba explícitamente la publicación y ventana de cambio.
- [ ] Tag estable creado y registrado en GitHub.

Para una futura versión estable, autenticarse y verificar explícitamente proyecto `asistencia-cr-alameda`; solo entonces ejecutar `npm run deploy:production -- --confirm-production`. El script construye para producción y usa `firebase deploy --only hosting,database --project asistencia-cr-alameda`. El script no prueba automáticamente la existencia del respaldo o la aprobación humana; son obligaciones del checklist. Hosting y reglas son operaciones distintas: puede haber publicación parcial; verificar ambos resultados, y no asumir atomicidad.

## 4. Verificación y recuperación

Probar inicio de sesión, asistencia, grupos, informes, portal y calendario con cuentas autorizadas, revisar versión en ambos pies, reglas publicadas y errores. En caso de fallo, detener cambios y restaurar la versión anterior de Hosting desde el historial de Firebase y las reglas anteriores revisadas desde Git (no confiar en revertir solo Hosting). Si hay cambios de datos, evaluar recuperación selectiva; no sobreescribir toda la base con un respaldo sin autorización y sin contemplar cambios posteriores. Documentar el incidente y emitir nueva versión PATCH.

No se ha creado el proyecto de staging ni se ha ejecutado un despliegue, migración o respaldo de producción en esta entrega. La consola y permisos pertenecen a la organización.

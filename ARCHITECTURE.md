# Arquitectura técnica

## Plataforma actual (se mantiene)

- Frontend estático HTML/CSS/JavaScript, aplicación instalable PWA, portal separado de participantes.
- Firebase Hosting: proyecto de producción `asistencia-cr-alameda`, URL `https://asistencia-cr-alameda.web.app/`.
- Firebase Realtime Database (RTDB): persistencia existente. No se migra a Firestore, SQL ni otro proveedor.
- Firebase Authentication: usuarios y sesiones. Se conservan la sesión separada del portal, el SDK existente y las reglas recibidas.
- GitHub será el repositorio remoto privado; Git local ya conserva referencias de origen.

## Aislamiento de ambientes

| Ambiente | Hosting | Datos y autenticación | Proyecto |
|---|---|---|---|
| DEV | Emulador local :5000 | RTDB :9000, Auth :9099 | `demo-sigm`, sin recursos reales |
| STAGING | Firebase Hosting independiente | RTDB y Auth independientes, solo datos ficticios | Por crear y configurar |
| PROD | Firebase Hosting actual | RTDB y Auth actuales | `asistencia-cr-alameda` |

Una vista previa de Hosting que use el proyecto productivo NO aísla los datos. La configuración web se genera a partir del ambiente al compilar; no hay selector por URL ni fallback a PROD. Un build de DEV solo funciona en localhost/127.0.0.1; staging y producción solo en sus dominios Firebase estándar. Para dominios personalizados habrá que agregar una autorización explícita. La carpeta `dist/` es la única raíz pública.

## Componentes y datos

La lógica existente de recuperación permanece en `web/index.html`; el portal en `web/participante.html`. El calendario sigue en `web/assets/calendario58.js` para reducir el riesgo de renombrar lógica legacy; los nombres internos no son números de release. El calendario separa borradores, meses publicados y respuestas personales. Las reglas se conservan sin cambios respecto de alpha.1, pendientes de pruebas de integración. No se generan datos automáticamente ni se ejecutan migraciones con esta entrega.

## Evolución

Mantener módulos desacoplados, adaptar integraciones tras una revisión de permisos y evitar acoplar Google Sheets o WhatsApp directamente a los registros privados. Antes de una futura migración de proveedor, definir modelo, exportación, pruebas, costos, autenticación, equivalencia de permisos, plan de continuidad y reversión; no cambiar infraestructura por anticipado.

Referencias: https://firebase.google.com/docs/projects/multiprojects y https://firebase.google.com/docs/emulator-suite/connect_rtdb

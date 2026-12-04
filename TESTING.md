# Pruebas y criterios de aceptación

## Automáticas locales

`npm test` ejecuta las pruebas de calendario (fechas, secuencia, cambios de agenda, notas privadas, guardado/publicación/confirmación simulados) y de release (SemVer, bloqueo de alpha, configuración staging, compilación DEV y aislamiento). `npm run build -- development` verifica la preparación del sitio. GitHub Actions ejecutará ambas tareas al conectar el repositorio remoto. No se ha ejecutado CI remota.

## Integración con Firebase (pendiente)

1. Ejecutar `npm run dev` (Firebase CLI y Java necesarios). Abrir el emulador UI en `http://localhost:4000`. Crear usuarios ficticios de coordinación, líder abierto, líder cerrado, bienvenida, ministerio solo lectura, participante y sin rol.
2. Crear roles en el nodo de prueba `usuarios` con la estructura y claves de V57, desde el emulador. Usar contraseñas exclusivas de prueba. No copiar la base de producción ni usar sus credenciales.
3. Probar matriz de permisos mediante interfaz y llamadas directas al SDK con identidades de prueba; la segunda prueba es necesaria para detectar accesos aunque la UI no los muestre.

| Caso | Resultado esperado |
|---|---|
| Coordinación: iniciar calendario, editar, publicar, retirar mes | Permitido |
| Líder: leer borrador privado o editar calendario | Denegado |
| Líder: leer mes publicado y confirmar su propia asignación | Permitido según rol |
| Líder: ver/alterar respuesta ajena | Denegado |
| Ministerio solo lectura: confirmar asignación | Denegado |
| No autenticado / sin rol: acceder a nodos privados | Denegado |
| Participante: ver datos de otro usuario | Denegado según reglas de portal |
| Datos de asistencia, grupos, estadísticas y roles previos | Sin regresiones |
| PWA: actualización de versión, caché y cierre de sesión | Sin mezcla de versiones ni datos |

Además validar con distintos tamaños de pantalla, fechas de Mendoza, impresión y reprogramación. Probar publicación y respuestas concurrentes; alpha.1 tiene el límite conocido de última publicación prevaleciente. No habilitar producción hasta solucionar hallazgos críticos.

## Registro de esta entrega

Pruebas de Node y build DEV realizadas localmente, sin datos reales. Firebase CLI no está disponible en el entorno de preparación, por lo que no se ejecutó Emulator Suite ni pruebas de integración, ni pruebas visuales de esta nueva estructura. Tampoco se verificó el entorno productivo remoto. El módulo de calendario sigue siendo preliminar.

# Seguridad y confidencialidad

Los datos de recuperación, asistencia, testimonios, contacto y asignaciones son información de acceso restringido. No usar registros reales en desarrollo, staging, tickets, logs o repositorio. No compartir datos por enlaces públicos, ni copiar bases a chats o cuentas no autorizadas.

## Controles

- Repositorio privado, acceso mínimo necesario y autenticación multifactor para cuentas administrativas.
- Firebase Authentication más reglas RTDB: ocultar un botón NO constituye seguridad. Validar reglas de lectura, escritura y acceso entre roles en el emulador antes de aprobar una versión.
- Separar proyectos y credenciales. La configuración web pública de Firebase no es una clave privada de cuenta de servicio; su presencia no sustituye las reglas de seguridad. Nunca incluir tokens, contraseñas, archivos de cuenta de servicio, exportaciones RTDB ni credenciales privadas de Google Sheets en Git.
- Las reglas anteriores contienen una cuenta de coordinación privilegiada codificada por correo. Se preservó para no bloquear el acceso de producción; requiere revisión de seguridad específica, gestión de la cuenta y eventual migración planificada, no un cambio unilateral. Crear roles de prueba con identidades ficticias desde la consola del entorno aislado.
- Evitar contraseñas de ejemplo de las guías antiguas. Estas guías son históricas, no recomendaciones vigentes.
- Las vistas de líderes solo deben exponer el mes publicado y la respuesta propia; nunca notas privadas ni datos innecesarios de participantes.
- No publicar documentos, copias de seguridad ni reglas como archivos del sitio. `dist/` contiene exclusivamente frontend.
- WhatsApp: mensajes individuales voluntarios, revisados por un usuario y sin información privada de recuperación; no implementar extracción de conversaciones ni accesos no oficiales.

## Reporte de incidentes

Informar en privado a coordinación/administración técnica. No adjuntar información identificable de participantes en un issue. Si se expone una credencial, revocarla/rotarla y revisar el historial Git; borrar un archivo de la última versión no borra el historial. Limitar accesos si hay un incidente y conservar evidencia segura.

## Antes de producción

Revisión de permisos, reglas con emulador, pruebas funcionales, respaldo cifrado con acceso restringido y recuperación ensayada. Los scripts ayudan a reducir errores, pero un administrador con Firebase CLI aún puede desplegar directamente; no utilizar comandos legacy. CI actual no certifica reglas ni seguridad integral.

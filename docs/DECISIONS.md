# Registro de decisiones técnicas

## ADR-001 — 2026-12-04 — Conservar Firebase
Decisión de coordinación: mantener Firebase Hosting, Realtime Database y Authentication hasta evaluar una alternativa. Usar ambientes separados dentro de Firebase; sin migración ni cambios de datos. Estado: aprobada; staging pendiente de creación.

## ADR-002 — 2026-12-04 — SemVer y Git
Adoptar SemVer, conservar V57 como v1.0.0 histórico y V58 preliminar como v1.1.0-alpha.1. Usar alpha.2 para la infraestructura técnica y mover Comunicación y Eventos a alpha.3. Ramas main/develop, PR y CI de validación, sin despliegue automático. Repositorio remoto privado pendiente de acceso. Estado: aplicado localmente; numeración concreta adoptada como decisión técnica.

## ADR-003 — 2026-12-04 — Compilación aislada
Publicar únicamente dist, generar configuración y metadatos por ambiente, usar emuladores con proyecto demo-sigm y exigir un proyecto staging real separado antes de publicarlo. Bloqueo de prereleases en el script de producción. Estado: implementado y probado en Node; integración con Firebase pendiente.

## ADR-004 — 2026-12-04 — Preservación de la marca
El nombre de producto SIGM CR Alameda identifica la aplicación; se conserva la autoría visible Lumina Digital Lab de la V57 original. No se redibujan logos ni se altera la autoría. Estado: aplicado.

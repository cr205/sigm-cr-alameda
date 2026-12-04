# Gestión Git y GitHub

## Política

- `main`: código estable aprobado. Inicialmente conserva la referencia histórica V57, no verificada contra hosting remoto.
- `develop`: integración y versiones preliminares.
- `feature/<tema>` y `fix/<tema>`: ramas de trabajo a partir de develop; revisión y pull request hacia develop.
- `hotfix/<tema>`: corrección urgente desde main, con pruebas y nueva versión PATCH; integrar también en develop.
- Commits descriptivos: `feat(calendario): ...`, `fix(asistencia): ...`, `docs: ...`, `test: ...`, `chore: ...`.
- Tags anotados e inmutables `v1.0.0`, `v1.1.0-alpha.1`, `v1.1.0-alpha.2`; futuras releases se etiquetan después de validación. Historial original conservado solo desde V57, sin fingir versiones previas.
- Actualizar documentación, `VERSION` y `package.json` juntos. En GitHub, crear Releases para versiones etiquetadas, marcar las preliminares y no confundirlas con despliegues de producción.

## Subir el historial inicial a GitHub (una sola vez)

Crear un repositorio **privado y vacío**, nombre sugerido `sigm-cr-alameda`, propiedad de la organización o una cuenta bajo su control. No inicializar con README ni licencia para evitar conflictos. No subir el RAR antiguo ni respaldos de la base. El ZIP de trabajo no incluye `.git`; usar el archivo `SIGM_CR_Alameda.git.bundle` para conservar commits y tags:

```sh
git clone -b develop SIGM_CR_Alameda.git.bundle SIGM_CR_Alameda
cd SIGM_CR_Alameda
git branch main origin/main
git remote remove origin
git remote add origin https://github.com/TU-ORGANIZACION/sigm-cr-alameda.git
git push -u origin main develop
git push origin --tags
```

Reemplazar la URL por la del repositorio real. Si `main` ya existe localmente, omitir la creación de rama. Configurar `main` como rama predeterminada, restringir escritura y borrado, exigir revisión y checks cuando el plan del repositorio lo admita. En GitHub Free los repositorios privados pueden tener limitaciones de protección de ramas; si no está disponible, aplicar el procedimiento de revisión manual y restringir colaboradores. Habilitar GitHub Actions para los checks. No hay workflow de despliegue automático ni credenciales de Firebase en Actions.

El bundle se creó con una identidad técnica de registro local; configurar nombre y email propios para futuros commits. GitHub remoto y permisos todavía no están configurados. Referencia: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches

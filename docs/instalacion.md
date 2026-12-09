# Instalación de NEXO

Gestor elegido: npm
Motivo: npm viene incluido con Node.js, así que no requiere instalar otra herramienta, y es el gestor que usa la base del taller (su README indica npm install y npm ci). Cada aplicación conserva su lockfile de npm, package-lock.json, para que todas las instalaciones resuelvan exactamente las mismas versiones. pnpm o Yarn serían válidos, pero agregar otro gestor obligaría a cambiar el lockfile y no aporta una ventaja necesaria para este proyecto.

Instalación reproducible con npm: npm ci
Equivalente en pnpm: pnpm install --frozen-lockfile
Equivalente en Yarn moderno: yarn install --immutable

Versión de Node utilizada: v24.19.0

## Dos aplicaciones, dos package.json

- Raíz: laboratorio Vite, con React 18. Instalar con npm ci en la raíz.
- apps/web: aplicación Next.js, con su propio package.json, su package-lock.json y React 19. Instalar con npm ci dentro de apps/web.

No se mezclan (sin workspaces) porque usan versiones distintas de React: compartir node_modules podría cargar la versión equivocada o duplicada. Además, así apps/web se puede publicar por separado. El gestor sigue siendo uno solo: npm.

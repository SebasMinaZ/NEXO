# Instalación de NEXO

Gestor elegido: npm
Motivo: npm viene incluido con Node.js, así que no requiere instalar otra herramienta, y es el gestor que usa la base del taller (su README indica npm install y npm ci). El proyecto conserva un solo lockfile, package-lock.json, para que todas las instalaciones resuelvan exactamente las mismas versiones. pnpm o Yarn serían válidos, pero agregar otro gestor obligaría a cambiar el lockfile y no aporta una ventaja necesaria para este proyecto.

Instalación reproducible con npm: npm ci
Equivalente en pnpm: pnpm install --frozen-lockfile
Equivalente en Yarn moderno: yarn install --immutable

Versión de Node utilizada: v24.19.0
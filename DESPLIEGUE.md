# Guía de despliegue — PWA, Vercel y Play Store

La app ya quedó convertida en **PWA** y con **analítica de Vercel** integrada, sin cambiar
nada de la calculadora. Esta guía cubre los pasos manuales que faltan (hosting y publicación).

> Resumen técnico: la función de IA estaba sin usar (código muerto), así que la app es 100%
> estática. NO se despliega `server.ts` ni se necesita `GEMINI_API_KEY`.

---

## 1. Desplegar en Vercel (gratis, HTTPS)

La forma más rápida sin Git:

```bash
npm i -g vercel
vercel login          # inicia sesión (en esta terminal puedes usar:  ! vercel login )
vercel                # primer deploy de prueba (preview)
vercel --prod         # deploy de producción → te da la URL https://<proyecto>.vercel.app
```

Vercel detecta Vite y usa la config de `vercel.json` (build `vite build`, salida `dist/`).
No hace falta configurar variables de entorno.

> Alternativa con Git (recomendada a futuro para deploys automáticos):
> `git init` → subir a GitHub → "Import Project" en vercel.com.

## 2. Activar la analítica (Vercel Web Analytics)

1. Abre el proyecto en **vercel.com → pestaña Analytics**.
2. Pulsa **Enable** en *Web Analytics* (plan Hobby/free, sin costo).
3. Listo. A los pocos minutos de recibir visitas verás: visitantes, páginas vistas,
   países, dispositivos y referrers. Suficiente para saber **si se usa y cuánto**.

El código ya está integrado (`inject()` en `src/main.tsx`). Límite del plan free:
~2.500 eventos/mes. Si algún día lo superas, lo sabrás en el panel.

## 3. Verificar que la PWA funciona

En la URL de Vercel, con Chrome de escritorio:
- DevTools → **Application → Manifest**: debe verse "Tejemática" con sus iconos.
- DevTools → **Application → Service Workers**: debe aparecer activo.
- Debe salir el icono de **Instalar** en la barra de direcciones.
- **Lighthouse** → categoría PWA: "installable".

En móvil: abrir la URL → menú → **"Añadir a pantalla de inicio"**. Debe abrir a pantalla
completa y funcionar sin conexión tras la primera carga.

## 4. Generar la app Android para Play Store (PWABuilder / TWA)

1. Entra a **https://www.pwabuilder.com** y pega tu URL `https://<proyecto>.vercel.app`.
2. Revisa que el reporte marque OK el **Manifest** y el **Service Worker**.
3. Pulsa **Package For Stores → Android → Google Play**.
4. Descarga el `.zip`. Contiene:
   - `app-release-bundle.aab` → **esto es lo que subes a Play**.
   - `signing.keystore` (+ contraseñas en un archivo) → **GUÁRDALO con cuidado**: lo
     necesitarás para TODA futura actualización. Si lo pierdes, no podrás actualizar la app.
   - `assetlinks.json` → para el paso 5.

## 5. Verificar el dominio (Digital Asset Links)

Para que la app abra **sin la barra del navegador**:

1. Copia el `assetlinks.json` que te dio PWABuilder a esta ruta del proyecto:
   `public/.well-known/assetlinks.json`
2. Redeploy: `vercel --prod`
3. Comprueba que quede accesible:
   ```bash
   curl https://<proyecto>.vercel.app/.well-known/assetlinks.json
   ```
   Debe devolver el JSON. (El `vercel.json` ya está configurado para no redirigir
   `/.well-known/`.)

## 6. Publicar en Google Play Console

Con tu cuenta de desarrollador ya existente:

1. **Crear app** → nombre "Tejemática" (o el que prefieras), idioma español.
2. Completar la **ficha de Play**: descripción (puedes reusar la de `metadata.json`),
   icono 512×512 (usa `public/pwa-512x512.png`), capturas de pantalla (toma 2-3 del
   teléfono), categoría (p. ej. *Estilo de vida* o *Productividad*).
3. **Política de privacidad**: es obligatoria. Como usas analítica, necesitas una URL con
   una política simple (puedes generar una gratis y alojarla, o añadir una página al sitio).
4. Subir el **`.aab`** en *Testing interno* primero para probarlo en tu teléfono.
5. Cuando funcione bien → promover a **Producción** y enviar a revisión.

---

## Archivos añadidos/modificados en esta conversión

- `vite.config.ts` — plugin `vite-plugin-pwa` (manifest + service worker).
- `index.html` — `theme-color`, iconos, `lang="es"`.
- `src/main.tsx` — `inject()` de `@vercel/analytics`.
- `public/` — iconos de la app (`pwa-*.png`, `apple-touch-icon.png`, `favicon-32x32.png`).
- `vercel.json` — build estático + rewrite SPA.
- `package.json` — deps `vite-plugin-pwa` y `@vercel/analytics`.
- **Sin cambios**: la calculadora (`src/App.tsx`, `src/components/*`). `server.ts` queda
  en el repo pero no se despliega.

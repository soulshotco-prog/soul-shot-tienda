# Soul Shot Clothing Co. · Tienda

Ecommerce de Soul Shot (solo México, MXN). La aplicación vive en `tienda/`.

## Arranque

```bash
cd tienda
npm install
npm run dev      # http://localhost:3000
npm test         # pruebas de precios y del desfile
npm run build    # compilación de producción
```

## Dónde cambiar cosas (hasta que exista el panel privado)

- **Foto, precio, talla o existencias:** `tienda/lib/catalogo.ts`. Las fotos van en `tienda/public/img/productos/` con sufijos `-640.webp` y `-1200.webp`.
- **Envío y cupones:** `tienda/lib/precios.ts` (`ENVIO_ESTANDAR`, `UMBRAL_ENVIO_INCLUIDO`, `CUPONES_PRUEBA`).
- **Ofertas:** apagadas. No hay ninguna oferta activa ni la sección Ofertas en el menú.
- **Videos del desfile:** `tienda/public/media/`. Sustituir `desfile-pista-tecnica-16x9.mp4` y `-9x16.mp4` por el montaje real de 960 cuadros a 24 fps y actualizar `FUENTES` en `tienda/components/Desfile.tsx`.

## Modo

`TIENDA_MODO=prueba` (por defecto) permite cupones y datos de prueba. `produccion` los bloquea. Ver `tienda/.env.example`.

Ver `ESTADO.md` para el avance y el siguiente paso.

# Estado · Soul Shot tienda

Actualizado: 2026-12-18. Fuente: PDF "El giro / Encargo para Claude Duet" (26 págs.).

## Hecho y comprobado

- Firma: archivo original convertido a negro #000000 sobre blanco #FFFFFF con suavizado; cuatro esquinas comprobadas en 255. Enlaza a inicio con nombre accesible "Soul Shot Clothing Co. · Inicio".
- Portada con Legend, precio, "Ver playera" y "Ver desfile". Escritorio: modelo al 56 % del ancho y texto a la izquierda. Móvil: banda blanca inferior con producto, precio y acción.
- Showroom: reproductor sincronizado con el tiempo del medio (requestVideoFrameCallback, con respaldo en currentTime). Línea de compra bajo el escenario: nombre, precio, Elegir talla, anterior, pausa, siguiente, Ver todas. Al abrir talla o bolsa se pausa y se conserva diseño, variante e instante; al cerrar solo se reanuda si se reproducía antes. Pausa al ocultar la pestaña. Respaldo con fotos si el video falla. Formato propio 16:9 y 9:16.
- Catálogo: Playeras, Hoodies, Nuevos drops y Colecciones por línea. Cuadrícula de 2 columnas en móvil y 4 en escritorio. Agregar rápido con selector accesible.
- Ficha: ¿cómo se ve? (foto con zoom), ¿cómo me queda? (talla sin preseleccionar, agotados explicados, guía Soul Fit), ¿cuánto cuesta recibirla? (envío). Color con nombre y marca de selección; si invalida la talla, se avisa. URL por color. Barra inferior móvil cuando el botón principal sale de pantalla. Acordeones con aria-expanded. "Misma gráfica, otro corte" entre Legend playera y hoodie.
- Bolsa: panel desde la derecha en 240 ms, foco al título, Escape cierra y devuelve el foco, cambiar cantidad, talla y color, quitar y recuperar, se conserva al recargar, protección contra doble pulsación.
- Pago como invitado: datos mínimos, autocompletado, errores junto al campo, resumen calculado en servidor, cobertura por código postal, cupón, clave de idempotencia.
- Precios en centavos en servidor (`lib/precios.ts`): 25 pruebas automáticas pasan (`npm test`), incluidos los totales del PDF: $948, $1,399, $1,598, $2,198, $1,259.10 y $949.
- Desfile: pruebas de los cuadros 0, 59, 60, 84, 120, 155, 179, 180, 236 y 239 de cada pase, ventanas centrales, talla abierta en 9.90 s y bucle del cuarto al primero.
- Vista previa sin indexar (X-Robots-Tag noindex).

## Pruebas ejecutadas (2026-12-18)

- `npm test`: 25 de 25 pasan (precios y lógica del desfile).
- `npx tsc --noEmit` y `npm run build`: sin errores.
- Navegador Chromium sin interfaz (`tienda/pruebas-navegador/`): 55 de 55 pasan. Resultado en `tienda/PRUEBAS-NAVEGADOR.txt`. Incluye talla abierta a 9.90 s en cada transición con espera de 8 s, bucle, pausa al ocultar pestaña, color que invalida talla, doble pulsación, bolsa al recargar, zona extendida, cupón, errores junto al campo, teclado, acordeón, movimiento reducido, controles de 44 px.
- Capturas a 360, 390, 768 y 1440 px: sin desborde horizontal.
- No medido: LCP, INP y CLS de campo, lector de pantalla real, Safari.

## Provisional (identificado en la vista previa)

- El desfile usa una **pista técnica sin modelo** (set vacío, marca central, contador de cuadros). Sirve para probar la sincronía. No es video de modelo ni 3D.
- Fotos de producto: referencias de campaña de la espalda, con marca de agua.
- Precios, colores (negro y negro deslavado por verificar) y existencias: de prueba.

## Pendiente

1. **Higgsfield** (espera autorización y créditos): saldo 10 créditos. Pase P01 10 s 16:9: MAGI-2 25 créditos, Seedance 2.5 borrador 480p 30, Seedance 2.5 720p 70. Fotograma maestro: 1 crédito.
2. **3D real del modelo:** falta malla con esqueleto, patrón y medidas verificadas de la playera y arte DTF limpio para UV. Sin eso no se construye.
3. **Stripe** en modo de prueba (tarjeta, Apple Pay/Google Pay, SPEI) con webhook firmado e idempotente.
4. **Supabase:** base de datos, panel privado con roles, reservas atómicas de lisas y transfers, pedidos y reembolsos.
5. Textos legales, medidas Soul Fit, gramaje (300 g / 400 g: confirmar si es por pieza o g/m²), licencia de la línea Geek, foto de frente y macro.
6. Medición (eventos) apagada hasta tener consentimiento.

## Despliegue

- La sesión no puede crear repositorios en GitHub (permiso de la integración). Falta que el propietario cree `soul-shot-tienda` privado y vacío; luego se sube el código a una rama `vista-previa` y Vercel arma una vista previa protegida. No se publica a producción sin su sí.

## Siguiente paso

Revisar la vista previa con el propietario. Con su sí: generar el piloto P01 en Higgsfield y conectar Stripe en modo de prueba y Supabase.

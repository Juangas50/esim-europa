# Plan de pruebas del wallet (entorno LOCAL)

Pensado para ejecutarlo a mano o con Claude en Chrome. **Solo contra http://localhost:3000** (Supabase local).
Nunca contra producción: las pruebas crean y anulan pedidos y recargas.

Usuarios (contraseña `Prueba1234!`): `prepago@ruta34.test`, `postpago@ruta34.test`, `admin@ruta34.test`.
Estado inicial (`bash scripts/local-db.sh`): agencia prepago con **$500.00**; planes S $25 / M $40 / L $65 / Data 10 $18.
Para volver al estado inicial: `bash scripts/local-db.sh`.

Los correos no se envían (clave de Resend de mentira). El mensaje `Email error` en la consola de `npm run dev` es esperado.

## A. Agencia PREPAGO (`prepago@ruta34.test`)

| # | Qué hacer | Resultado esperado |
|---|-----------|--------------------|
| A1 | Entrar en /login. | Va a `/pedidos/nuevo`. Arriba a la derecha: **SALDO $500.00**. El menú tiene "Mi wallet". Los títulos tienen tamaño normal. |
| A2 | Sin escribir nada, mirar el botón. | "Vender eSIM · $25.00" desactivado. "Datos completos 0 de 5". Texto "Falta: nombre, apellido, pasaporte, email, fecha de nacimiento." |
| A3 | Escribir `abc` en Email y salir del campo. | Error bajo el campo: "Revisa el email…". Con fecha de nacimiento de hace 10 años: "El titular debe ser mayor de 18 años." |
| A4 | Elegir **Plan M**. Rellenar: Camila / Ortiz / AAB123456 / nacimiento 1990-05-14 / camila@ejemplo.com. | Resumen: Saldo actual $500.00, Se descuenta **-$40.00**, Saldo después **$460.00**. Botón activo. |
| A5 | Pulsar "Vender eSIM". | Aviso verde "Venta R34-XXXXXX registrada". Saldo arriba **$460.00**. El formulario se vacía y el cursor vuelve a "Nombre". Abajo, en "Últimas ventas", primera fila: Plan M, $40.00, **Pendiente**, con botón Cancelar. |
| A6 | Pulsar Cancelar y confirmar. | Aviso "Pedido … cancelado. Se devolvieron $40.00". Saldo **$500.00**. Estado **Cancelado**, sin botón. |
| A7 | Ir a "Mi wallet". | Movimientos: Recarga +$500.00; Venta -$40.00; Devolución por cancelación +$40.00. Cada uno con saldo resultante. |
| A8 | Vender **Plan L** 7 veces seguidas (con datos distintos o los mismos). | Saldo: 435, 370, 305, 240, 175, 110, **45**. Al llegar a $45.00 el saldo se pone ámbar y aparece el aviso "Saldo bajo". |
| A9 | Con saldo $45.00, elegir **Plan L**. | Salta una ventana "Saldo insuficiente… Faltan $20.00". El plan aparece marcado "Saldo insuficiente". Plan S ($25) sigue pudiendo venderse. |

## B. ADMIN (`admin@ruta34.test`)  — salir de la sesión de la agencia antes

| # | Qué hacer | Resultado esperado |
|---|-----------|--------------------|
| B1 | /admin/pedidos: abrir un pedido pendiente de la agencia prepago. | En el detalle: PVP agencia, Precio acordado, **Costo Vodafone** y **Margen RUTA34** (por ejemplo, Plan L: 65 − 39 = $26.00). |
| B2 | En ese pedido: "Cambiar estado" → "Empezar a gestionar". | Aviso "En gestión. La agencia ya no puede cancelar…". Estado "En gestión". |
| B3 | En otro pedido pendiente: "Cambiar estado" → "Anular pedido…". Escribir `corto`. | El botón "Anular y devolver saldo" sigue desactivado (mínimo 10 caracteres). |
| B4 | Escribir un motivo largo y confirmar. | Aviso "Pedido anulado. Se devolvió el saldo a la agencia." Estado cancelado. |
| B5 | Intentar poner "Cancelar" por el desplegable en un pedido de agencia. | No existe esa opción (solo "Anular pedido…"). |
| B6 | /admin/tarifas. | Cada tarifa muestra "Costo Vodafone (USD, interno)": 14.5 / 23 / 39 / 9. Cambiar uno y salir del campo: aviso "Costo de Vodafone guardado". |
| B7 | /admin/agencias → Viajes Sur → pestaña **Wallet**. Recargar 100 con referencia `TRF-TEST`. | Aviso "Recarga de $100.00 registrada. Falta adjuntar la factura de Qonto". Saldo sube $100. |
| B8 | En esa recarga: "Falta la factura de Qonto: adjuntar" → número `2026-0099`, fecha de hoy → Guardar. | Aviso "Factura adjuntada". La recarga muestra "Factura 2026-0099". |

## C. Agencia PREPAGO otra vez

| # | Qué hacer | Resultado esperado |
|---|-----------|--------------------|
| C1 | /pedidos/nuevo → Últimas ventas, o /pedidos. | El pedido de B2 dice "En gestión: ya no se puede cancelar" y **no tiene botón Cancelar**. |
| C2 | Ver el pedido de B4. | Cancelado. El saldo subió en el precio del plan anulado. |
| C3 | /wallet. | Aparece "Devolución por anulación" y la recarga de B7 con "Factura 2026-0099". Saldo = suma de todos los movimientos. |
| C4 | Buscar en cualquier pantalla de la agencia la palabra "Vodafone". | **No aparece en ninguna parte.** |

## D. Agencia POSTPAGO (`postpago@ruta34.test`)

| # | Qué hacer | Resultado esperado |
|---|-----------|--------------------|
| D1 | Entrar. | **No hay** saldo arriba ni "Mi wallet" en el menú. |
| D2 | Ir a http://localhost:3000/wallet. | Redirige a `/pedidos/nuevo`. |
| D3 | Vender un plan. | El resumen dice "Se factura a fin de mes", sin "Saldo actual / después". La venta funciona y el pedido tiene botón Cancelar. |
| D4 | Cancelar ese pedido. | Aviso "Pedido … cancelado." sin mención de devolución. |

## E. Arreglos posteriores a la 2ª ronda (probar SIEMPRE)

Estos casos cubren cambios que no se habían probado todavía. Se hacen como admin (E3, E5) y como agencia prepago (E1, E4).

| # | Qué hacer | Resultado esperado |
|---|-----------|--------------------|
| E1 | Agencia prepago → "Mis pedidos" con un pedido "En gestión". Ventana de ancho normal (1280 px). | La tabla **cabe sin desplazarse en horizontal**. Se lee "En gestión: ya no se puede cancelar". El tipo (Prepago/DataOnly) aparece bajo el nombre de la tarifa; ya no hay columna "Tipo". |
| E2 | Admin → pedido de agencia que ya está "En gestión" → "Cambiar estado". Luego en uno ya cancelado. | En el primero **no aparece** "Empezar a gestionar". En el cancelado **no aparece** "Anular pedido…". |
| E3 | Admin → Agencias → Gestionar (Viajes Sur) → pestaña **Precios**. **Sin hacer clic en ningún campo.** | Los campos de "Precio acordado" y "PVP" **muestran los valores guardados** (por ejemplo 25 y 39 en Plan S), no están vacíos. El margen es PVP menos precio acordado. |
| E4 | Agencia prepago: tras una venta, salir del campo "Nombre" sin escribir nada. | **No** aparece el error rojo. Con saldo justo (por ejemplo $45) y Plan L elegido, tras vender otro plan se abre el aviso de saldo insuficiente. |
| E5 | Admin → /admin/pedidos al entrar. | Lista pedidos (el filtro por defecto es "Tramitar"; con "Todos" salen todos). Sin errores en la consola del servidor (`npm run dev`). |

## F. Correcciones de la 3ª ronda (probar SIEMPRE)

| # | Qué hacer | Resultado esperado |
|---|-----------|--------------------|
| F1 | **Saldo en vivo (Realtime).** Abre la agencia prepago en una ventana de incógnito (en `/pedidos/nuevo`) y el admin en otra. Como admin, recarga $50 a esa agencia. **Sin tocar la ventana de la agencia.** | El saldo de arriba de la agencia **sube $50 solo**, en unos segundos, sin recargar la página. |
| F2 | Agencia prepago: rellena todo, escribe el email y vende **pulsando Enter dentro del campo Email**. | El formulario se vacía y **ningún campo se pone en rojo**. |
| F3 | Cierra sesión con "Cerrar sesión" (si el indicador de Next.js tapa el botón, ciérralo o usa la ventana más ancha). | Va a `/login` y la consola **no muestra** "Failed to fetch". Al volver a `/pedidos/nuevo` pide iniciar sesión otra vez. |
| F4 | Admin → /admin/pedidos → un pedido de agencia **cancelado/anulado**. | No hay desplegable de estado: pone "Cancelado: sin cambios". |
| F5 | Admin → Agencias → Gestionar. | La pestaña activa ("Precios") se ve con texto oscuro y subrayado dorado. |
| F6 | Agencia: tras cancelar la venta recién hecha, y en postpago. | El aviso verde "Venta … registrada" desaparece al cancelarla. El botón de postpago dice "Vender eSIM · $precio". |

## G. Quitar saldo, fecha/hora/vendedor y dashboard (4ª iteración)

Requiere `bash scripts/local-db.sh` (aplica la migración 20261205000001 y carga un pedido web de ejemplo).

| # | Qué hacer | Resultado esperado |
|---|-----------|--------------------|
| G1 | Admin → Agencias → Viajes Sur → Wallet → "Ajustar saldo". Elige **Quitar saldo**, monto `20`, motivo `corto`. | "Revisar ajuste" está **desactivado** (el motivo necesita 10+ caracteres). |
| G2 | Mismo formulario con motivo `Error de carga de prueba` → "Revisar ajuste". | Sale "Vas a quitar $20.00. El saldo pasará de $X a $(X−20)". |
| G3 | Pulsa "Confirmar ajuste". | Aviso "Ajuste registrado". El saldo baja exactamente 20 y en "Movimientos" aparece "Ajuste" con -20.00. |
| G4 | Quitar saldo con un monto **mayor que el saldo**. | Mensaje rojo "No puedes quitar más que el saldo actual" y no se puede continuar. |
| G5 | **Añadir saldo** 5 con motivo largo. | El saldo sube 5; aparece otro "Ajuste" con +5.00. |
| G6 | Agencia prepago → "Mi wallet". | Aparecen los dos "Ajuste" con su importe y saldo resultante, **sin ningún motivo**. |
| G7 | Admin → /admin/pedidos. | La lista muestra fecha **y hora** bajo cada referencia y una columna **Precios** (Agencia paga / Vodafone / Margen / PVP agencia) en los pedidos de agencia. En el detalle, "F. compra" lleva hora. |
| G8 | Admin → Agencias → Gestionar → pestaña **Pedidos**. | Arriba un resumen (Ventas, Facturado a la agencia, Costo Vodafone, Margen RUTA34). La tabla trae Fecha y hora, Vendedor y los precios. |
| G9 | Agencia → "Mis pedidos" con un pedido **nuevo** (vende uno). | Bajo la referencia sale la fecha y hora; bajo el cliente "Vendió: <nombre del usuario>". |
| G10 | Admin → Dashboard. | Las tarjetas se llaman "Pedidos de agencias" y "Pedidos web". **"Pedidos web" cuenta 1** y aparece el aviso "1 pedido(s) para tramitar". |

## Cómo informar

Para cada prueba: **OK** o **FALLA**, qué se esperaba, qué se vio, y una captura si falla. No corregir el código: solo informar.

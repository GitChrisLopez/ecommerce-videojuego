---
name: GameStore Mobile
description: El sistema de la tienda GameStore adaptado a una app de clientes compacta e instalable.
colors:
  page: "#f5f6f8"
  surface: "#ffffff"
  surface-soft: "#f8f9fb"
  ink: "#151821"
  muted-ink: "#414757"
  muted: "#6c7381"
  line: "#e5e7ec"
  line-strong: "#d1d5de"
  accent: "#4b4fd8"
  accent-hover: "#3b3fc4"
  accent-soft: "#ededff"
  success: "#147d55"
  danger: "#b93838"
  danger-surface: "#fff3f3"
  danger-line: "#efc8c8"
typography:
  headline:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "clamp(1.8rem, 7vw, 2.4rem)"
    fontWeight: 700
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1.1rem"
    fontWeight: 700
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
rounded:
  control: "0.6rem"
  button: "0.7rem"
  card: "0.85rem"
  card-roomy: "0.95rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    rounded: "{rounded.button}"
    padding: "0.7rem 1rem"
    height: "2.8rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0.7rem 1rem"
    height: "2.8rem"
  input-text:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.65rem 0.75rem"
    height: "2.85rem"
  product-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "0.9rem"
    padding: "0.65rem"
  mobile-navigation:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    padding: "0.45rem 0.35rem"
  status-chip:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent}"
    rounded: "0.4rem"
    padding: "0.28rem 0.48rem"
  library-key-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "0.85rem"
---

# Design System: GameStore Mobile

## Overview

**Creative North Star: “Biblioteca primero”**

La PWA reutiliza los colores, la tipografía y los controles del portal GameStore. Al iniciar sesión, abre la biblioteca de keys. Tienda, Biblioteca, Carrito y Cuenta están disponibles desde la navegación inferior.

Las pantallas agrupan la información con superficies blancas y bordes finos. El texto es compacto para facilitar la consulta en pantallas pequeñas. Los campos mantienen un foco visible y la barra inferior respeta el área segura del dispositivo.

**Características:**
- Mismos colores y tipografía del portal.
- Filas compactas para catálogo, pedidos y keys.
- El índigo marca selección y acciones principales.

## Colors

La paleta usa un fondo gris frío, superficies blancas, tinta oscura y un acento índigo. Verde y rojo indican estados.

### Primary
- **Índigo GameStore** (`colors.accent`): enlaces, botones principales y selección.
- **Índigo de interacción** (`colors.accent-hover`): estado hover de acciones y contorno de foco.
- **Lavado índigo** (`colors.accent-soft`): selección y fondos de énfasis suave.

### Neutral
- **Lienzo gris** (`colors.page`): fondo general de la aplicación.
- **Superficie blanca** (`colors.surface`): tarjetas, formularios y navegación.
- **Superficie suave** (`colors.surface-soft`): campos y controles secundarios.
- **Tinta** (`colors.ink`): títulos, nombres de juegos y keys.
- **Tinta secundaria** (`colors.muted-ink`): etiquetas y texto de apoyo con énfasis.
- **Texto secundario** (`colors.muted`): descripción, metadatos y destinos inactivos.
- **Borde fino y borde fuerte** (`colors.line`, `colors.line-strong`): separación de tarjetas y contornos de controles.

### Status
- **Verde** (`colors.success`): disponibilidad y conexión correcta.
- **Rojo** (`colors.danger`): errores de validación y acciones destructivas.
- **Fondo y borde de error** (`colors.danger-surface`, `colors.danger-line`): paneles de error.

**Regla del índigo.** Reserva el índigo para acciones, enlaces, foco y selección. El verde y el rojo conservan su significado de estado.

## Typography

**Display Font:** Inter, con las fuentes sans serif del sistema como alternativa.

**Body Font:** Inter, con la misma lista de alternativas.

**Label/Mono Font:** la pila monospace del sistema para mostrar keys; las etiquetas usan Inter.

La interfaz usa una familia sans serif. Los títulos llevan tracking negativo; las instrucciones y descripciones usan tamaños compactos y altura de línea abierta.

### Hierarchy
- **Título de página** (700, normalmente `clamp(1.8rem, 7vw, 2.4rem)`): títulos como “Mis keys” y “Carrito”. Formularios y detalles usan tamaños cercanos algo menores.
- **Título de sección** (700, normalmente `1.1rem`): encabezados de tarjetas y estados.
- **Texto base** (400, `1rem`; texto de apoyo normalmente `0.84–0.9rem`): instrucciones, descripciones y explicaciones.
- **Etiqueta** (700, normalmente `0.68–0.8rem`): campos, metadatos y navegación.
- **Key** (monospace, `0.86rem`): códigos con números tabulares y ajuste de línea.

## Layout

La cabecera, el contenido y el pie usan un ancho máximo de `76rem` y márgenes laterales de `1rem`. Hasta `720px`, se ocultan la navegación de escritorio y el pie, se reduce la cabecera y aparece una barra fija de cuatro destinos. El contenido deja espacio inferior para esa barra y para el área segura del dispositivo.

Entre `760px` y `780px`, catálogo, detalle, carrito y checkout pasan a dos columnas cuando el contenido lo permite. Las filas de productos se compactan en anchos de hasta `360px`. Los espacios más repetidos en filas y controles van de `0.6rem` a `0.85rem`; las secciones principales usan cerca de `1–1.5rem`. No hay una escala de espaciado declarada en el código.

**Regla de navegación inferior.** Mantén la barra fija sobre el área segura del dispositivo y deja el mismo espacio al final del contenido desplazable.

## Elevation & Depth

Las superficies no usan sombras en reposo. El fondo gris, las superficies blancas y los bordes separan los grupos. Los campos aplican un anillo índigo al recibir foco. La variable de sombra está declarada, pero no la consumen los componentes móviles.

**Regla de superficie por borde.** Separa tarjetas y paneles con un borde neutral. Usa el anillo índigo para señalar foco.

## Shapes

Los campos usan esquinas cercanas a `0.6rem`; los botones, `0.7rem`; las tarjetas, `0.85–0.95rem`. Las etiquetas y las miniaturas usan radios menores. Los bordes suelen medir `1px`; los bordes discontinuos aparecen en estados vacíos o no disponibles. Las variables de radio del archivo global no se usan desde los componentes móviles, así que estos valores describen estilos repetidos en pantalla.

## Components

### Buttons
- Los botones compartidos tienen altura mínima de `2.8rem`, padding de `0.7rem 1rem` y radio de `0.7rem`.
- El botón principal usa fondo índigo y texto blanco; al pasar el cursor oscurece el fondo y sube `1px`.
- El botón secundario usa fondo blanco, borde gris fuerte y texto oscuro.
- El foco de teclado usa un contorno de `3px` con separación de `3px`. Los controles deshabilitados bajan su opacidad a `0.55` y dejan de desplazarse.

### Chips
- Las etiquetas de estado usan fondo índigo suave, texto índigo, radio de `0.4rem` y padding corto.
- La clasificación de edad usa borde neutral y texto secundario.
- La navegación activa y los métodos de pago seleccionados usan el mismo fondo índigo suave.

### Cards / Containers
- Las tarjetas usan fondo blanco y borde fino de `1px`, sin sombra.
- El padding habitual va de `0.65rem` a `1rem`.
- Las filas de catálogo ponen la portada junto al nombre, la descripción, el stock y el precio. A `360px` o menos se reduce la columna de portada.

### Inputs / Fields
- Los campos usan fondo blanco, borde gris fuerte y radio de `0.6rem`; los de texto tienen altura mínima cercana a `2.85rem`.
- El foco tiene un contorno índigo visible. Búsqueda y precio agregan un anillo de fondo índigo suave.
- Un campo inválido cambia el borde a rojo y muestra el mensaje junto al control. Los errores generales usan fondo y borde rojos claros.

### Navigation
- En escritorio, la barra superior permanece visible y usa fondo blanco; el destino activo muestra fondo índigo suave y texto índigo.
- En móvil, una barra fija de cuatro columnas presenta Tienda, Biblioteca, Carrito y Cuenta con iconos SVG y etiquetas compactas.

### Library Key Row
Las filas blancas con borde muestran el nombre del juego sobre el valor monospace. Los controles Mostrar, Ocultar y Copiar quedan junto a la key para conservar una lectura cómoda en pantallas estrechas.

## Do's and Don'ts

### Do:
- **Do** reutilizar la paleta, tipografía y controles del portal GameStore.
- **Do** agrupar el contenido con superficies blancas y bordes finos.
- **Do** mantener visible el foco y el espacio de la navegación inferior.
- **Do** mostrar las keys en monospace, con ajuste de línea.

### Don't:
- **Don't** agregar otro color de marca; la interfaz usa índigo para interacción y colores semánticos para estados.
- **Don't** convertir la variable de sombra sin uso en una regla de elevación.
- **Don't** depender solo del color para explicar un error; debe mantenerse el mensaje textual.

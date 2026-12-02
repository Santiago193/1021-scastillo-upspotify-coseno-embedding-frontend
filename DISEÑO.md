# UPSpotify - Diseño del Frontend

## Reglas Generales
- No se usan emojis en ninguna parte del sistema
- Se usan imagenes JPG o logos sin fondo (PNG con transparencia)
- Los assets se colocan en `src/assets/`

---

## Paleta de Colores

| Elemento            | Color      | Uso                                              |
|---------------------|------------|--------------------------------------------------|
| Fondo principal     | #0A0A0A    | Fondo de toda la app                             |
| Superficie          | #181818    | Cards, navbar, reproductor                       |
| Superficie elevada  | #282828    | Cards en hover                                   |
| Acento principal    | #B026FF    | Botones principales, elementos activos, ondas    |
| Texto principal     | #FFFFFF    | Titulos y textos importantes                     |
| Texto secundario    | #A0A0A0    | Artista, subtitulos, textos de apoyo             |

> NOTA: El morado neon (#B026FF) se usa con moderacion, solo en botones
> principales, elemento activo del toggle y animaciones. El resto de la
> interfaz es negro y gris oscuro, estilo Spotify/Deezer.

---

## Assets necesarios
| Asset                    | Descripcion                              | Estado    |
|--------------------------|------------------------------------------|-----------|
| Icono nota musical       | Caracter CSS en circulo morado, splash y navbar | LISTO (CSS) |
| Icono vista carrusel     | PNG sin fondo, toggle de resultados      | PENDIENTE |
| Icono vista lista        | PNG sin fondo, toggle de resultados      | PENDIENTE |
| Icono lupa               | PNG sin fondo, tab busqueda clasica      | PENDIENTE |
| Icono cerebro o chispa   | PNG sin fondo, tab busqueda con IA       | PENDIENTE |

---

## Vistas

### 1. Splash Screen (Bienvenida)

**Flujo:**
```
[Pantalla Welcome] --> [click "Comenzar"] --> [Loader con ondas] --> [Home]
```

**Pantalla Welcome:**
- Fondo negro #000000 con glow radial morado centrado detrás del logo (efecto de halo neon)
- Ícono de nota musical en un círculo morado sólido (#B026FF) centrado en la parte superior
  - El círculo tiene un resplandor/blur neon morado hacia afuera
  - No es un asset PNG separado, es un elemento CSS con un carácter de nota musical
- Título grande en negrita: "UPSpotify" (fuente display, blanco #FFFFFF)
- Frase debajo del título: "La música que amas, a una búsqueda de distancia." (texto secundario #A0A0A0, centrado)
- Botón "Comenzar" con icono de flecha a la derecha
  - Forma pill (bordes completamente redondeados), fondo morado sólido (#B026FF)
  - Texto blanco, flecha → al lado derecho del texto
  - Hover: la flecha se desliza hacia la derecha y el botón se ilumina con brillo neon morado
  - Click: el botón se transforma en un círculo (el texto desaparece, el botón se redondea) y desde ahí arranca el loader de ondas ripple

**Pantalla Loader (después del click en Comenzar):**
- Transición suave desde la pantalla welcome
- Animación ripple: círculos que se expanden desde el centro hacia afuera en morado neon
- En el centro: mismo ícono de nota musical del círculo morado
- Texto debajo: "Preparando tu experiencia musical..."
- Duración: ~2.5 segundos
- Al terminar: navega automáticamente al Home

---

### 2. Home Page

**Navbar:**
- Logo UPSpotify a la izquierda (asset pendiente)
- Nombre "UPSpotify" junto al logo
- Sin elementos a la derecha, navbar limpio

**Hero (centro):**
- Titulo grande: "¿Que quieres escuchar hoy?"
- Barra de busqueda con boton buscar y boton de microfono
  - El boton de microfono navega a la vista de Speech Recognition
- Toggle de modo de busqueda debajo de la barra:
  - Tab "Clasica": icono de lupa + texto "Clasica", usa modelo coseno vectorial
  - Tab "Busqueda con IA": icono cerebro o chispa PNG sin fondo + texto "Busqueda con IA", usa embedding de LLM
  - Tab activo: resaltado en morado neon (#B026FF) con brillo
  - Tab inactivo: color gris (#A0A0A0)
  - Transicion suave al cambiar de tab
  - Por defecto: tab "Clasica" activo

**Seccion inferior:**
- Primera vez (sin historial en localStorage):
  - Seccion "Canciones Populares" con cards de canciones
- Con historial en localStorage:
  - Seccion "Basado en tus busquedas" (el frontend envia los IDs/nombres guardados en localStorage al backend, el backend calcula y devuelve recomendaciones)
  - Seccion "Canciones Populares"

**Logica de localStorage:**
- Se guardan las canciones que el usuario ha visto o buscado
- En cada carga del Home, si hay historial se envia al backend para obtener recomendaciones personalizadas
- El backend recibe la lista, calcula similitud y devuelve sugerencias
- Sin base de datos, el frontend es la memoria del usuario

---

### 3. Resultados de Busqueda

**Flujo:**
```
Home (busqueda o voz) --> Resultados (Top 10)
```

**Encabezado:**
- Texto: "Resultados para: [consulta]"
- Toggle de vista: icono carrusel | icono lista (assets pendientes)

**Vista Carrusel (por defecto):**
- Efecto 3D Carousel / Cover Flow
- Card central: grande y brillante (activa)
- Cards adyacentes: escaladas y oscurecidas, parcialmente visibles
- Navegacion:
  - Mobile: deslizar con el dedo
  - Desktop: flechas a los lados

**Vista Lista (toggle):**
- Lista vertical de las 10 canciones
- Misma informacion que las cards

**Contenido de cada card:**
- Nombre de la cancion
- Artista
- Puntaje de similitud
- Boton "Reproducir" -> navega a la vista Reproductor

---

### 4. Vista Reproductor

**Flujo:**
```
Resultados (click "Reproducir") --> Vista Reproductor
```

**Pantalla:**
- Fondo negro #000000
- Parte superior:
  - Nombre de la cancion (titulo grande)
  - Artista (texto secundario)
- Parte central:
  - Letra completa de la cancion (scrolleable)
  - La letra se resalta o desplaza segun la reproduccion (PENDIENTE: depende del metodo de reproduccion elegido)
- Controles estilo Spotify en la parte inferior fija:
  - Boton retroceder cancion
  - Boton play/pausa (el principal, mas grande)
  - Boton avanzar cancion
  - Barra de progreso de la cancion
  - Reproduccion via YouTube embed (youtube_id guardado en MongoDB)
- Seccion "Recomendaciones" debajo de los controles:
  - 3 cards de canciones similares (diferentes al Top 10)
  - Cada card: nombre, artista, boton "Reproducir"
- Boton de volver atras en la esquina superior izquierda

---

### 5. Vista Speech Recognition (Busqueda por voz)

**Flujo:**
```
Home (click microfono) --> Vista Speech Recognition --> (voz a texto) --> Resultados
```

**Pantalla:**
- Fondo negro #000000
- Titulo grande centrado: "Busca tu cancion con tu voz"
- Boton circular grande en el centro con ondas ripple animadas en morado neon (#B026FF)
  - Estado inactivo: boton estatico esperando click
  - Estado escuchando: ondas ripple activas alrededor del boton
- Texto debajo del boton:
  - Antes de grabar: "Toca para comenzar a escuchar"
  - Mientras graba: "Escuchando..."
  - Al detectar texto: muestra el texto reconocido
- Card inferior que aparece con la consulta detectada y boton para confirmar busqueda
- Boton de volver atras en la esquina superior izquierda

**Logica:**
- Usa Web Speech API del navegador (sin backend, nativo del browser)
- Convierte la voz del usuario en texto
- Ese texto se usa como consulta para la busqueda normal
- No identifica canciones por audio, solo convierte voz a texto

---

## Endpoints (FastAPI)

> NOTA: El dataset aun esta pendiente. Se usa mock data en el frontend hasta que el backend este listo.

### Estructura base de una cancion
```json
{
  "id": "string",
  "titulo": "string",
  "artista": "string",
  "album": "string",
  "genero": "string",
  "fragmento": "string",
  "youtube_id": "string",
  "similitud": 0.00
}
```

> PENDIENTE: confirmar campos adicionales cuando se tenga el dataset

### Busqueda clasica (TF-IDF + coseno vectorial)
| Metodo | Endpoint           | Entrada                                            | Salida                        |
|--------|--------------------|----------------------------------------------------|-------------------------------|
| POST   | /search            | { "query": "string" }                              | lista de 10 canciones         |
| POST   | /recommend         | { "id": "string", "excluir": ["string"] }          | lista de 3 canciones          |
| GET    | /popular           | -                                                  | primeras 20 canciones         |
| POST   | /recommend/history | { "ids": ["string"] }                              | lista de canciones            |

### Busqueda con IA (Embedding LLM)
| Metodo | Endpoint                | Entrada                                            | Salida                        |
|--------|-------------------------|----------------------------------------------------|-------------------------------|
| POST   | /search/ai              | { "query": "string" }                              | lista de 10 canciones         |
| POST   | /recommend/ai           | { "id": "string", "excluir": ["string"] }          | lista de 3 canciones          |
| POST   | /recommend/history/ai   | { "ids": ["string"] }                              | lista de canciones            |

> PENDIENTE: definir que LLM se usara para los embeddings (GPT, LLaMA, DeepSeek, etc.)

---

## Flujo General de Navegacion

```
Splash (Welcome)
    |
    | click "Comenzar"
    v
Splash (Loader ~2.5s)
    |
    | automatico
    v
Home
    |                        |
    | busqueda texto          | click microfono
    v                        v
    |               Speech Recognition
    |                        |
    |                        | voz a texto
    |_________________________|
                |
                v
        Resultados (Top 10)
                |
                | click "Reproducir"
                v
        Vista Reproductor
        (letra + controles + 3 recomendaciones)
```

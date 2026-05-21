# ⚡ Orbit Shift

**Orbit Shift** es un juego arcade cyberpunk en **HTML5 + Canvas** con **JavaScript Vanilla**. Controla dos esferas (azul y roja) que orbitan un eje central y esquiva bloques que caen desde arriba.

<div align="center">
  <img src="https://img.shields.io/badge/estado-jugable-brightgreen" alt="Estado">
  <img src="https://img.shields.io/badge/plataforma-web-blue" alt="Plataforma">
  <img src="https://img.shields.io/badge/estilo-cyberpunk-ff00f0" alt="Estilo">
</div>

---

## 🎮 Mecánica

- Dos esferas conectadas por un eje invisible giran alrededor del centro de la pantalla.
- Bloques rectangulares caen desde arriba en distintos patrones con huecos.
- Debes rotar las esferas para que pasen a través de los huecos sin chocar.
- Cada bloque esquivado suma **1 metro de distancia**.
- Velocidad de caída aumenta progresivamente hasta un tope máximo.

## 🕹️ Controles

| Tecla        | Acción             |
|--------------|--------------------|
| `←` / `A`    | Rotar anti-horario |
| `→` / `D`    | Rotar horario      |
| `Espacio`    | Iniciar / Reiniciar |

## ❤️ Vidas y Dificultad

- Empiezas con **3 vidas**. Cada colisión resta una.
- Al perder todas las vidas, la partida termina y se guarda tu **récord** en el navegador.
- La velocidad sube automáticamente cada ~7 segundos, con un máximo de **6.0 px/frame**.
- La rotación de las esferas es constante a **0.08 rad/frame** para mantener el control predecible.

## 🧱 Patrones de Bloques

El juego alterna entre 3 configuraciones de obstáculos:

1. **Muro central** — Pared en el centro, los huecos están a los lados.
2. **Muros laterales** — Paredes desde los bordes, el hueco está en el centro.
3. **Muro aleatorio** — Pared que cubre un lado, el hueco está en el lado opuesto.

## 🏆 Puntuación

- La distancia se mide en metros (`m`).
- El récord más alto se guarda automáticamente en **LocalStorage**.
- Al cerrar y volver a abrir el juego, tu mejor marca se mantiene.

## 🚀 Cómo jugar

1. Clona o descarga el repositorio.
2. Abre `index.html` en tu navegador.
3. Presiona `Espacio` para comenzar.

```bash
git clone https://github.com/pabloreboredo16/orbit-shift.git
cd orbit-shift
# Abre index.html en tu navegador favorito
```

## 🛠️ Tecnologías

- **HTML5** — Estructura y canvas.
- **CSS3** — Estética neon y animaciones de glow.
- **JavaScript (Vanilla)** — Lógica completa del juego, física, colisiones y renderizado 2D.

---

<div align="center">
  <sub>Hecho con ⚡ por pabloreboredo16</sub>
</div>

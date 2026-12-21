# Project Rules: STUDY CARE - My Academic Universe

## 1. Identidad del Proyecto
- **Nombre:** STUDY CARE - My Academic Universe
- **Desarrollado por:** TechRep SRL
- **Propósito:** Agenda escolar digital interactiva basada en el método "Skincare de Productividad" para estudiantes de secundaria.
- **Idioma:** Español (100% interfaz, voz, alertas y contenidos).

## 2. Arquitectura y Stack Tecnológico
- **Estructura Plana (Zero-Build):** Archivos en la raíz (`index.html`, `styles.css`, `app.js`, `project_rules.md`) para despliegue directo en GitHub + Vercel.

## 3. Estándares de Diseño y UX (TechRep SRL)
- **Intro Animada:** Pantalla inicial `BIENVENIDO` con líneas SVG movibles.
- **Paleta de 6 Tonos Pastel:** Rosa, Lila, Celeste, Menta, Durazno y Vainilla.
- **Horario Escolar Editable:** Cuadrícula en blanco de Lunes a Sábado con 8 bloques (7 periodos + receso).
- **Galería de Fotos:** Subida desde el celular con compresión automática.
- **Chibis Doodle/Manhwa Hablantes (1 o 2 independientes):** Avatares vectoriales SVG con cuerpo blanco minimalista, poses dinámicas, expresiones exageradas, peinados estilo manhwa, opción de sticker propio, arrastre libre por bordes y voz hablada mediante Web Speech API (`speechSynthesis`).
- **Responsividad & Footer:** 100% compatible con iOS/Android. Footer obligatorio: `Copyright 2027. By TechRep SRL. All rights reserved.`

## 4. Almacenamiento Local
- Todo se guarda en `localStorage` bajo la clave `study_care_universe_v3`.

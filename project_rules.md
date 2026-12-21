# Project Rules: STUDY CARE - My Academic Universe

## 1. Identidad del Proyecto
- **Nombre:** STUDY CARE - My Academic Universe
- **Desarrollado por:** TechRep SRL
- **Propósito:** Agenda escolar digital interactiva basada en el método "Skincare de Productividad" para estudiantes de secundaria.
- **Idioma:** Español (100% interfaz, alertas y contenidos).

## 2. Arquitectura y Stack Tecnológico
- **Estructura Plana (Zero-Build):** Todos los archivos residen en la raíz del repositorio (`index.html`, `styles.css`, `app.js`, `project_rules.md`) para despliegue directo en GitHub + Vercel.

## 3. Estándares de Diseño, Animación y UX (TechRep SRL)
- **Intro Animada:** Pantalla inicial con la palabra `BIENVENIDO` formada por líneas SVG animadas con movimiento flotante continuo antes de ingresar.
- **Paleta de 6 Tonos Pastel:** Rosa Pastel, Lila Dreamy, Celeste Cielo, Menta Fresca, Durazno Suave y Vainilla Crema.
- **Horario Escolar Editable:** Cuadrícula en blanco de Lunes a Sábado con 8 bloques diarios (7 periodos de clase + 1 receso) editable por cada estudiante.
- **Galería de Fotos Local:** Subida de imágenes desde la biblioteca del celular con compresión automática en Canvas para almacenamiento eficiente en `localStorage`.
- **Mascota Chibi Flotante Interactiva:** Avatar chibi personalizable (cabello, outfit, accesorio y expresión) acoplado a los bordes de la pantalla, arrastrable (Touch & Mouse) y con reacciones animadas y sonoras al tocarlo o moverlo.
- **Responsividad & Footer:** 100% compatible con iOS y Android. Footer obligatorio: `Copyright 2027. By TechRep SRL. All rights reserved.`

## 4. Almacenamiento Local
- Todo se guarda en el navegador mediante `localStorage` bajo la clave `study_care_universe_v2`.

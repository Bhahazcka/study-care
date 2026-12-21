# Project Rules: STUDY CARE - My Academic Universe

## 1. Identidad del Proyecto
- **Nombre:** STUDY CARE - My Academic Universe
- **Desarrollado por:** TechRep SRL
- **Propósito:** Agenda escolar digital interactiva basada en el método "Skincare de Productividad" (Limpieza, Hidratación, Serum, Protección, Beauty Sleep) para estudiantes de secundaria.
- **Idioma:** Español (100% interfaz, alertas y contenidos).

## 2. Arquitectura y Stack Tecnológico
- **Estructura Plana (Zero-Build):** Todos los archivos deben residir en la raíz del repositorio para despliegue directo en GitHub + Vercel sin pasos de compilación (`npm` o bundlers prohibidos).
- **Archivos del Proyecto:**
  - `index.html`: Estructura semántica completa y vistas modulares.
  - `styles.css`: Estilos CSS variables para temas pastel dinámicos, animaciones suaves y diseño Mobile-First.
  - `app.js`: Lógica en Vanilla JavaScript (ES6+), gestión de estado con `localStorage`, temporizador Pomodoro y sintetizador de audio Web Audio API.
  - `project_rules.md`: Este documento de especificaciones.

## 3. Estándares de Diseño y UX (TechRep SRL)
- **Responsividad:** 100% compatible con dispositivos móviles (iOS Safari, Android Chrome) y escritorio. Sin desbordamientos horizontales (`overflow-x: hidden`).
- **Estética:** Juvenil, femenina, amigable y limpia. Soporte para 4 temas pastel intercambiables en tiempo real (Rosa Pastel, Lila Dreamy, Celeste Cielo, Menta Fresca).
- **Audio:** Efectos de sonido agradables generados mediante Web Audio API (sin dependencias de archivos `.mp3` externos) con interruptor global de silencio.
- **Footer Obligatorio:** Todas las vistas principales deben mostrar exactamente: `Copyright 2027. By TechRep SRL. All rights reserved.`

## 4. Reglas de Privacidad y Almacenamiento
- **Almacenamiento Local:** Toda la información del perfil (nombre, curso, horario, avatar, temas), tareas, proyectos, exámenes, hábitos y puntos se guarda exclusivamente en `localStorage` bajo la clave `study_care_universe_v1`.
- **Cero APIs Externas:** No se utilizan bases de datos externas ni envío de datos a terceros.

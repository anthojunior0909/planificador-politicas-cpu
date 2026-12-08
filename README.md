# 💻 Simulador de Sistemas Operativos

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=black)
![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![License](https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge)

Aplicación web interactiva desarrollada para la enseñanza y experimentación de conceptos fundamentales de **Sistemas Operativos**: algoritmos de planificación de CPU y resolución de los 5 problemas clásicos de concurrencia mediante primitivas reales de sincronización (*Mutex FIFO* y *Semáforos de Dijkstra*).

---

## ✨ Módulos Implementados

### 1. Planificación de CPU
- **Algoritmos:** FCFS, SPN/SJF, Prioridades (No Expulsivo), SRT (Expulsivo) y Round Robin (con *quantum* configurable).
- **Entrada de Datos:** Formulario manual con validación inline, carga masiva `.txt`/`.csv` y conjunto de ejemplo en un clic.
- **Visualización y Métricas:** Diagrama de Gantt con zoom y pantalla completa, Pila Vertical de cola paso a paso, y tabla de resultados con utilización de CPU, Tiempo de Espera Medio ($\bar{T}_E$) y Tiempo de Retorno Medio ($\bar{T}_R$).

### 2. Laboratorio de Concurrencia y Sincronización
Simulación interactiva (manual y con modo **Auto-Play / Paso a Paso / Reiniciar**) con consola de eventos en vivo e inspector del espacio de memoria / TCB:
1. **Productor - Consumidor:** Buffer circular con semáforos reales (`empty`, `full`) y `Mutex` FIFO.
2. **Lectores - Escritores:** Lectura concurrente, escritura exclusiva con cola FIFO y preservación de datos personalizados.
3. **Filósofos Comensales:** 5 cubiertos modelados como `Mutex`, prevención asimétrica de interbloqueo y modo de demostración + recuperación de *Deadlock*.
4. **El Barbero Dormilón:** Sala de espera finita con semáforos `customers`/`barber`, atención FIFO y métricas de atendidos/rechazados.
5. **El Problema de los Fumadores:** Coordinación Agente–Fumadores mediante semáforos individuales sin corrupción de estado.

---

## 🚀 Instalación, Desarrollo y Pruebas

```bash
npm install
npm run dev        # Servidor de desarrollo
npm run test:run   # Suite de pruebas unitarias e integración (Vitest 5)
npm run lint       # Verificación estática con ESLint
npm run build      # Compilación de producción
```

---

## 📄 Formato de Carga Masiva (.txt / .csv)

```text
ID, TLL, Servicio, Prioridad
A, 0, 5, 2
B, 1, 3, 1
C, 2, 6, 3
```

---

## 🎓 Contexto Académico

- **Institución:** Universidad Nacional del Altiplano (UNAP - Puno)
- **Escuela Profesional:** Ingeniería de Sistemas
- **Curso:** Sistemas Operativos — Quinto Semestre (2026-II)
- **Desarrollado por:** Anthony Junior Quispe Cruz

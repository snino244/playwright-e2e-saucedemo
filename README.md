# Playwright E2E · Saucedemo

![Playwright E2E](https://github.com/snino244/playwright-e2e-saucedemo/actions/workflows/playwright.yml/badge.svg)

Suite de pruebas **end-to-end** con **Playwright + TypeScript** sobre [Saucedemo](https://www.saucedemo.com), una tienda de práctica.

Es un proyecto personal y público. Replica la arquitectura que uso a diario como QA Automation en productos en producción, **sin código ni datos de ninguna empresa**.

> **48 pruebas** · 3 navegadores (Chromium, Firefox, WebKit) · corren solas en cada push con **GitHub Actions**.

---

## Qué prueba

| Área | Qué valida | Por qué importa |
|---|---|---|
| **Login** | Usuario válido, bloqueado, contraseña incorrecta, campos vacíos, ruta protegida sin sesión | Si el login falla, nadie compra. El mensaje de error no revela si el usuario existe. |
| **Catálogo** | Cantidad de productos y ordenamiento por precio y nombre | El cliente encuentra lo que busca. |
| **Carrito** | Agregar, quitar, contador, persistencia al recargar | Un carrito que se vacía solo es una venta perdida. |
| **Checkout** | Compra de punta a punta y campos obligatorios | Es el flujo que genera ingresos. |
| **Regla de negocio** | `total = suma de productos + 8 % de impuesto` | La pantalla puede verse bien y la cuenta estar mal. Eso cuesta plata. |
| **Bugs conocidos** | Defecto documentado como prueba (`test.fail`) | El bug queda visible en el reporte sin romper el pipeline. |

## Decisiones de diseño

- **Page Object Model + fixtures.** Las páginas (`pages/`) se inyectan como fixtures, así que cada prueba se lee como un caso de uso y no como una lista de selectores.
- **Ambientes por `STAGE`.** Toda la configuración vive en `tests/helpers/env.ts`. Ninguna prueba lee `process.env` ni tiene URLs fijas: para cambiar de ambiente basta con cambiar `STAGE`.
- **Login una sola vez.** `auth.setup.ts` inicia sesión y guarda el estado (`storageState`). Los demás proyectos lo reutilizan, así que ninguna prueba paga el costo de volver a autenticarse.
- **Selectores estables.** Se usa `getByTestId` sobre los atributos `data-test`, no clases CSS que cambian con el diseño.
- **Pruebas independientes.** Cada prueba arranca con su propio contexto y no depende del orden. Por eso corren en paralelo.
- **Bugs como pruebas.** `tests/bugs/` documenta un defecto real del sitio con `test.fail()`. El día que lo arreglen, la prueba se pone en rojo ("unexpected pass") para que nadie olvide convertirla en una prueba de regresión normal.
- **Secretos fuera del código.** Las credenciales vienen de variables de entorno y, en CI, de los *secrets* del repositorio. Las de este demo son públicas, pero el patrón es el mismo de un proyecto real.

## Estructura

```
.
├── .github/workflows/playwright.yml   # CI: push, PR, ejecución manual y nocturna
├── Dockerfile                         # mismo resultado en cualquier máquina
├── playwright.config.ts               # proyectos: setup → auth → chromium/firefox/webkit
├── pages/                             # Page Objects
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
└── tests/
    ├── auth.setup.ts                  # inicia sesión una vez y guarda el estado
    ├── helpers/
    │   ├── env.ts                     # única fuente de configuración
    │   └── fixtures.ts                # Page Objects como fixtures + datos de prueba
    ├── auth/        login.spec.ts
    ├── inventory/   sorting.spec.ts
    ├── cart/        cart.spec.ts
    ├── checkout/    checkout.spec.ts
    └── bugs/        known-bugs.spec.ts
```

## Cómo correrlo

Requisitos: Node.js 18 o superior.

```bash
npm install
npx playwright install --with-deps   # primera vez: descarga los navegadores
cp .env.example .env                 # opcional: los valores por defecto ya funcionan
```

```bash
npm test                 # toda la suite, 3 navegadores
npm run test:chromium    # solo Chromium
npm run test:smoke       # solo las pruebas críticas (@smoke)
npm run test:headed      # viendo el navegador
npm run test:debug       # paso a paso con Playwright Inspector
npm run report           # abre el reporte HTML
```

### Con Docker

```bash
docker build -t playwright-e2e .
docker run --rm --ipc=host --env-file .env playwright-e2e
docker run --rm --ipc=host playwright-e2e npx playwright test --project=chromium
```

`--ipc=host` evita que Chromium se caiga por falta de memoria compartida.

## CI con GitHub Actions

`.github/workflows/playwright.yml`:

- Corre en cada **push** y **pull request** a `main`, a mano (`workflow_dispatch`) y **todas las noches** como regresión.
- Valida tipos con TypeScript antes de ejecutar las pruebas.
- En CI: 2 reintentos, `forbidOnly` activo y anotaciones de errores directamente en el PR.
- Sube el **reporte HTML** como artefacto por 30 días, con trazas, capturas y video de los fallos.

## Próximos pasos

- Pruebas de API para validar el backend sin pasar por la interfaz.
- Pruebas de regresión visual en las páginas críticas.
- Reporte publicado en GitHub Pages.

---

**Sebastian Camilo Niño Aponte** · QA Automation · [LinkedIn](https://www.linkedin.com/in/sebastian-camilo-ni%C3%B1o-aponte-b7a1491b7/)

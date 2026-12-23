# Banda del Bosque — Guía para el Desarrollador (Google Play)

Proyecto web progresivo (PWA) construido con **React 19 + TypeScript + Vite + Tailwind CSS v4 + `vite-plugin-pwa`**.  
Todo el progreso se guarda localmente en `localStorage` bajo la clave `banda_del_bosque_save_v1` (sin servidor ni base de datos obligatoria).

---

## 1. Requisitos e instalación

```bash
npm install
npm run dev      # Servidor local (puerto 3000)
npm run lint     # Verificación de tipos TypeScript (tsc --noEmit)
npm run build    # Compila la versión de producción en dist/
```

---

## 2. Estructura principal

- `src/App.tsx`: navegación principal, estado global y desbloqueo automático de animalitos por nivel.
- `src/data/gameData.ts`: 16 canciones guiadas, 10 animalitos de la banda, instrumentos y paquetes de la tienda.
- `src/data/i18n.ts`: textos en 8 idiomas / 14 países.
- `src/utils/levels.ts`: cálculo de XP y niveles (1–7).
- `src/utils/storage.ts`: carga/guardado seguro en `localStorage`.
- `src/services/googlePlayBilling.ts`: integración con **Google Play Billing** mediante **Digital Goods API + W3C Payment Request API** (puente oficial para Android TWA / PWABuilder).
- `src/components/`: pantallas de Inicio, Instrumentos, Juegos (`Sigue la Melodía`, `¿Quién suena?`, `Modo Dúo`), La Banda, Tienda, Cofre Diario, Hora de Dormir, Rincón de Papás, Control Parental y Política de Privacidad.
- `public/`: íconos PWA (`pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`, `favicon.ico`).
- `vite.config.ts`: configuración del `manifest` y Service Worker (`Workbox`).

---

## 3. Publicación en Google Play (TWA / `.aab`)

### A. Pantalla completa sin barra del navegador (`assetlinks.json`)
1. Crear la app en **Google Play Console** y subir el `.aab` (si ya existe el `.zip` de PWABuilder, **usar siempre el mismo `signing.keystore` y `signing-key-info.txt`** para futuras actualizaciones).
2. Obtener el **nombre del paquete** (`package_name`) y la huella **SHA-256** en:  
   *Play Console → Configuración → Integridad de la app → Firma de app de Google Play*.
3. Colocar el archivo en:  
   `public/.well-known/assetlinks.json`
4. Volver a compilar (`npm run build`) y desplegar la web en la misma URL HTTPS configurada en el TWA.

### B. Productos dentro de la app (Google Play Billing)
En `src/services/googlePlayBilling.ts` ya están preparados los IDs exactos (productos administrados de compra única, no consumibles):

- `pack_instrumentos`
- `pack_escenario`
- `pack_completo`
- `pack_cumpleanos`
- `pack_navidad`
- `pack_primavera`

Crea productos con esos **mismos IDs** en *Play Console → Monetización → Productos integrados en la aplicación*. En navegadores normales funciona en modo prueba (sandbox); dentro del TWA con **Digital Goods / Play Billing** habilitado en PWABuilder se activa el cobro real de Google Play.

### C. Formularios obligatorios de Google Play
- **App / Juego**: Juego → Música → Gratis.
- **Público objetivo / Familias**: marcar las edades infantiles (4+). La app ya incluye **Control Parental** (puerta matemática) y **Restaurar compras**.
- **Anuncios**: No contiene anuncios.
- **Seguridad de datos**: no recolecta ni comparte datos personales con terceros.
- **Política de privacidad**: publicar una URL pública accesible con el mismo texto incluido en `src/components/PrivacyPolicyModal.tsx`.
- **Recursos gráficos**: ícono `512×512` (`public/pwa-512x512.png`), gráfico destacado `1024×500` y capturas de teléfono y tablet.
- **Cuentas personales nuevas**: requieren **prueba cerrada con mínimo 12 evaluadores durante 14 días** antes de pasar a Producción.

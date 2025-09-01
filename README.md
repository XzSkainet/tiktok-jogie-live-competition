# 🎯 TikTok Live Connector

Una aplicación completa para conectar y capturar eventos en tiempo real de TikTok Live streams usando Node.js, Socket.IO y la librería `tiktok-live-connector`.

## ✨ Características

- **🔌 Conexión en tiempo real** a streams de TikTok Live
- **💬 Captura de eventos**: Chat, regalos, likes, follows, shares, joins
- **🛡️ Sistema anti-ban**: Rate limiting inteligente y reconexión automática
- **🌐 Interfaz web moderna**: Dashboard en tiempo real con filtros
- **📊 Estadísticas live**: Viewers, likes totales, eventos recibidos
- **🔄 Reconexión automática** con backoff exponencial
- **⚡ Notificaciones toast** para feedback inmediato

## 🚀 Instalación

### Prerrequisitos
- Node.js >= 16.0.0
- npm o yarn

### Pasos de instalación

1. **Clonar o descargar el proyecto**
   ```bash
   git clone <tu-repo-url>
   cd tiktok-live-project
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Iniciar el servidor**
   ```bash
   npm start
   ```

4. **Abrir en el navegador**
   ```
   http://localhost:3000
   ```

## 📁 Estructura del Proyecto

```
tiktok-live-project/
├── package.json              # Configuración del proyecto
├── server.js                 # Servidor Express + Socket.IO
├── connection/
│   └── tiktokConnection.js   # Lógica de conexión TikTok
├── public/
│   ├── index.html           # Interfaz web
│   ├── css/
│   │   └── style.css        # Estilos de la aplicación
│   └── js/
│       └── main.js          # Lógica del cliente
└── README.md
```

## 🔧 Uso

### Conectar a un Stream

1. Ingresa el username de TikTok (sin @)
2. Click en "Connect" o presiona Ctrl+Enter
3. Espera la conexión (puede tomar 10-30 segundos)
4. Los eventos aparecerán en tiempo real

### Filtros Disponibles

- **All**: Todos los eventos
- **💬 Chat**: Solo mensajes de chat
- **🎁 Gifts**: Solo regalos enviados
- **❤️ Likes**: Solo likes/taps
- **👥 Joins**: Solo usuarios uniéndose
- **🤝 Follows**: Solo nuevos follows
- **📤 Shares**: Solo shares del stream

### Atajos de Teclado

- `Ctrl + Enter`: Conectar
- `Escape`: Desconectar
- `Doble click` en eventos: Limpiar lista

## 🛡️ Características Anti-Ban

### Rate Limiting Inteligente
- **Máximo 1 conexión cada 2-3 minutos**
- **Límite de 10 intentos por hora**
- **Validación antes de cada intento**

### Reconexión Automática
- **Backoff exponencial**: 3s → 6s → 12s → 24s → 48s
- **Máximo 5 intentos** de reconexión
- **Modo especial** para rate limits (pausa de 1 minuto)
- **Detención automática** si IP está bloqueada

### Configuración Defensiva
- Timeouts altos (30 segundos)
- Sin procesamiento de datos iniciales
- Intervalo de polling reducido (5 segundos)
- Manejo robusto de errores

## 📊 API Endpoints

### GET `/api/status`
Obtiene el estado actual de la conexión:

```json
{
  "status": "ok",
  "connection": {
    "isConnected": false,
    "isConnecting": false,
    "currentUsername": null,
    "connectionAttempts": 3,
    "reconnectAttempts": 0,
    "canConnect": true
  },
  "timestamp": "2025-01-XX..."
}
```

## 🔌 Socket.IO Events

### Cliente → Servidor

- `connectToTikTok`: `{ username: string }`
- `disconnectFromTikTok`: Sin datos
- `getStatus`: Sin datos

### Servidor → Cliente

- `connected`: Conexión exitosa
- `disconnected`: Desconectado
- `connectionError`: Error de conexión
- `tiktokEvent`: Evento de TikTok Live
- `connectionStatus`: Estado actualizado

## 🎭 Estructura de Eventos

### Chat Message
```javascript
{
  type: 'chat',
  user: {
    uniqueId: 'username',
    nickname: 'Display Name',
    profilePicture: 'https://...',
    badges: [{ name: 'Moderator' }]
  },
  message: 'Hello everyone!',
  timestamp: 1701234567890
}
```

### Gift Event
```javascript
{
  type: 'gift',
  user: { /* user object */ },
  giftId: 5655,
  giftName: 'Rose',
  giftType: 1,
  repeatCount: 5,
  repeatEnd: false,
  diamondCount: 1,
  isStreaking: true,
  timestamp: 1701234567890
}
```

### Like Event
```javascript
{
  type: 'like',
  user: { /* user object */ },
  likeCount: 5,
  totalLikeCount: 12845,
  timestamp: 1701234567890
}
```

## ⚠️ Limitaciones y Consideraciones

1. **No es una API oficial** - Basado en ingeniería inversa
2. **Funciona solo con Node.js** - No compatible con navegadores directamente
3. **El streamer debe estar LIVE** - No funciona con streams offline
4. **Rate limits de TikTok** - Respeta los límites para evitar bloqueos
5. **Dependiente de cambios de TikTok** - Puede requerir actualizaciones

## 🔄 Versionado

- **tiktok-live-connector**: ^2.0.7-beta1 (TypeScript)
- Compatible con versiones anteriores mediante eventos legacy

## 🐛 Resolución de Problemas

### "Rate limit exceeded"
- Espera 2-3 minutos entre intentos de conexión
- Verifica que no hayas excedido 10 intentos por hora

### "Connection timeout"
- Verifica tu conexión a internet
- El streamer debe estar actualmente en vivo
- Intenta con un username diferente

### "IP or region blocked"
- Usa una VPN para cambiar tu IP
- Espera 1-2 horas antes de reintentar
- Contacta al administrador del servidor

### "User is not live"
- Verifica que el streamer esté transmitiendo en vivo
- Intenta con @username en lugar de solo username
- Verifica que el username sea correcto

## 🚀 Desarrollo

### Modo de desarrollo
```bash
npm run dev
```

### Variables de entorno
```bash
PORT=3000  # Puerto del servidor (opcional)
```

## 📝 Licencia

MIT License - Ver el archivo LICENSE para más detalles.

## 🤝 Contribuciones

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## ⭐ Soporte

Si encuentras útil este proyecto, por favor dale una estrella ⭐ en GitHub!

Para reportar bugs o solicitar features, abre un [Issue](../../issues).

---

**Nota**: Este proyecto está hecho con fines educativos y de desarrollo. Úsalo responsablemente y respeta los términos de servicio de TikTok.
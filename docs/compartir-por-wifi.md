# Compartir RUMBO por Wi-Fi

1. Abre una terminal en la carpeta del proyecto.
2. Inicia Vite escuchando en la red local:

   ```sh
   npm run dev -- --host 0.0.0.0
   ```

3. Ejecuta `ipconfig` y localiza la IPv4 de tu adaptador Wi-Fi.
4. Desde otro dispositivo conectado a la misma red, abre `http://IP-LOCAL:5173` (por ejemplo, `http://192.168.1.35:5173`).
5. Mantén abierta la terminal. Si Windows pregunta, permite el acceso en redes privadas.

Para detener el servidor, pulsa `Ctrl+C`.

> Supabase permite redirecciones solo a los orígenes incluidos en Authentication → URL Configuration. Para probar Auth desde otro dispositivo, añade también la URL local de esa IP; localhost por sí solo no cubre el acceso desde la red.

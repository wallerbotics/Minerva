# 🦉 Minerva · la app para lectores empedernidos

App para iOS, Android y Web hecha con **Expo (React Native)** y **Firebase**.

**Probala en la web:** https://wallerbotics.github.io/Minerva/

## Qué hace
- **Cuenta propia:** registro con nombre y foto opcional, inicio de sesión y perfil editable (Firebase Auth).
- **Biblioteca personal:** agregás tus PDF y se guardan solo en tu dispositivo (IndexedDB en la web, carpeta de la app en el celular). Los podés leer sin conexión.
- **Lector:** abre el PDF dentro de la app (web e iOS) o con el lector del sistema (Android).
- **Chats:** Club general, **salas por libro** (se abren desde la biblioteca), **chats privados** y **grupos**, con texto, emojis e imágenes livianas (Firestore). Contador de mensajes sin leer.
- **Burbuja flotante estilo Messenger:** se arrastra, se pega al borde, se cierra soltándola sobre la X y abre una ventanita de chat encima de cualquier pantalla.
- **"Estoy leyendo…":** al abrir un libro, tu perfil muestra qué estás leyendo.

## Stack
Expo SDK 52 · React Native 0.76 · React Navigation 7 · Firebase Auth + Firestore · expo-document-picker · expo-image-picker / image-manipulator

## Correrla
```bash
npm install
npm run web      # o: npm run android / npm run ios
npm run build:web
```

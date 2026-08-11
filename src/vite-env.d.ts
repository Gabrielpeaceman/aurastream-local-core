// src/vite-env.d.ts
/// <reference types="vite/client" />
declare module "*.css";

// Declare WebTorrent structure to turn off implicit any errors across the build pipeline
declare module 'webtorrent' {
  const WebTorrent: any;
  export default WebTorrent;
}

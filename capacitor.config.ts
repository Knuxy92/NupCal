import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.nupcal.app",
  appName: "NupCal",
  webDir: "public",
  server: {
    url: "https://nup-cal.vercel.app",
    androidScheme: "https",
    allowNavigation: ["nup-cal.vercel.app"],
    errorPath: "offline.html",
  },
};

export default config;

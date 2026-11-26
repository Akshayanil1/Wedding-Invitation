import type { MetadataRoute } from "next";
import { invite } from "@/config/invite";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: invite.couple.display,
    short_name: invite.couple.display,
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#FAF7F2",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}

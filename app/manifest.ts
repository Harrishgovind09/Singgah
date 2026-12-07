import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SINGGAH Johor",
    short_name: "SINGGAH",
    start_url: "/",
    display: "standalone",
    background_color: "#f9f6ee",
    theme_color: "#10243c",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev-mode build/route indicator renders a small badge in the bottom
  // corner of the viewport. In screen-capture mode (rec=1) it bleeds into the
  // recorded frame as a stray glyph — a dead giveaway — so disable it.
  devIndicators: false,
};

export default nextConfig;

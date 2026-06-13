// iPhone 15 Pro / 14 Pro logical point grid (@3x native). All simulated
// chrome is laid out on this grid so screenshots match real-device captures.
export const SCREEN_WIDTH = 393;
export const SCREEN_HEIGHT = 852;

// Safe areas (UIKit values for the Dynamic Island devices)
export const STATUS_BAR_HEIGHT = 54;
export const HOME_AREA_HEIGHT = 34;

// Dynamic Island cutout
export const ISLAND_WIDTH = 126;
export const ISLAND_HEIGHT = 37;
export const ISLAND_TOP = 11;

// System keyboard incl. QuickType bar and home area (UIKit reports 336pt)
export const KEYBOARD_HEIGHT = 336;

// The system font stack: -apple-system resolves to the real SF Pro on
// Apple hardware, which is the same binary font iOS renders with.
export const SF_FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif';

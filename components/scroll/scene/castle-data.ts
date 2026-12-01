/* Data tied to /public/hero/castle.jpg (1200×896). Window positions are fractions of the photo. */
export const CASTLE = { width: 1200, height: 896 } as const;
export const CASTLE_BLUR = "data:image/webp;base64,UklGRpgAAABXRUJQVlA4IIwAAAAwBQCdASoYABIAPp1Cm0klo6KhMBgIALATiWUAAC+rkiYRm+Qsw5k2r9jvHVtxUKBRAAD+9ZZYoA+7d23h9EdqJeXpdMYFCQpxlRMIIdDKXkQy1nsY6/raYPJjt3BiauVqNT0v87Jf219UOP7iHIMhax+qaJh/ZJU6qLo7QlAQbvBv9u2QvwT/EwAAAA==";
export const WINDOWS: readonly [number, number][] = [
  // Tall spire
  [0.668, 0.225], [0.674, 0.225],
  // Central gable
  [0.609, 0.298], [0.614, 0.298],
  [0.603, 0.335], [0.611, 0.335], [0.620, 0.335], [0.628, 0.335],
  [0.603, 0.362], [0.611, 0.362], [0.621, 0.362], [0.629, 0.362],
  // Right hall & turrets
  [0.643, 0.308], [0.651, 0.308], [0.671, 0.310], [0.678, 0.310],
  [0.643, 0.340], [0.651, 0.340], [0.671, 0.336], [0.679, 0.336],
  [0.689, 0.352], [0.696, 0.352], [0.713, 0.358], [0.742, 0.365],
  // Left rampart & turret
  [0.556, 0.364], [0.566, 0.364], [0.578, 0.370], [0.587, 0.355],
];

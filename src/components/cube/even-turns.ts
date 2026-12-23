const LOTTIE_DEGREES_AT_EQUAL_STEPS = [
  0, 0.2, 0.8, 2.2, 4.5, 8.5, 15.2, 25.2, 45, 64.8, 74.8, 81.5, 85.5, 87.8, 89.2, 89.8, 90,
]

/** Undoes the easing inside the Lottie file, so our own animation decides the speed. */
export function evenTurns(turns: number): number {
  const whole = Math.floor(turns)
  const degrees = (turns - whole) * 90
  const next = LOTTIE_DEGREES_AT_EQUAL_STEPS.findIndex((value) => value > degrees)
  const from = LOTTIE_DEGREES_AT_EQUAL_STEPS[next - 1] ?? 0
  const to = LOTTIE_DEGREES_AT_EQUAL_STEPS[next] ?? 90
  return whole + (next - 1 + (degrees - from) / (to - from)) / (LOTTIE_DEGREES_AT_EQUAL_STEPS.length - 1)
}

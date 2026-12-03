export const toSorted = <T>(array: readonly T[], compare: (a: T, b: T) => number): T[] => {
  return array.toSorted(compare)
}

export const isLastIndex = (array: readonly unknown[], index: number): boolean => {
  return index === array.length - 1
}

export const lastIndex = (array: readonly unknown[]): number => {
  return array.length - 1
}

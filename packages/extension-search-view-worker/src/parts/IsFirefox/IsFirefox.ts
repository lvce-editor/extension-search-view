export const getIsFirefox = (): boolean => {
  // navigator is missing in some runtimes (for example Node.js based tests), so it is optional here.
  const globalWithNavigator: { readonly navigator?: { readonly userAgent: string } } = globalThis
  return globalWithNavigator.navigator?.userAgent.toLowerCase().includes('firefox') ?? false
}

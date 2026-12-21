const hasEntries = (value: unknown): boolean => {
  if (Array.isArray(value)) {
    return value.length > 0
  }
  if (value && typeof value === 'object') {
    return Object.keys(value).length > 0
  }
  return false
}

export const getMcpServer = (extension: unknown): boolean => {
  if (extension === null || typeof extension !== 'object' || !('mcpServers' in extension)) {
    return false
  }
  return hasEntries(extension.mcpServers)
}

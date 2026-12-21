/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import { expect, test } from '@jest/globals'
import { getMcpServer } from '../src/parts/GetMcpServer/GetMcpServer.ts'

test.each([
  { description: 'null', expected: false, extension: null },
  { description: 'non-object', expected: false, extension: 'abc' },
  { description: 'missing mcpServers', expected: false, extension: { id: 'test' } },
  { description: 'empty array', expected: false, extension: { mcpServers: [] } },
  { description: 'empty object', expected: false, extension: { mcpServers: {} } },
  { description: 'null mcpServers', expected: false, extension: { mcpServers: null } },
  { description: 'string mcpServers', expected: false, extension: { mcpServers: 'server' } },
  { description: 'non-empty array', expected: true, extension: { mcpServers: [{ id: 'server' }] } },
  { description: 'non-empty object', expected: true, extension: { mcpServers: { server: { command: 'node' } } } },
])('getMcpServer - $description', ({ expected, extension }) => {
  expect(getMcpServer(extension)).toBe(expected)
})

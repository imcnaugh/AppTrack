import { createServer } from 'http'
import { randomUUID } from 'crypto'
import { NodeStreamableHTTPServerTransport } from '@modelcontextprotocol/node'
import { McpServer } from '@modelcontextprotocol/server'
import { z } from 'zod'

const MCP_PORT = 3050

let mcpServer = null
let httpServer = null

export async function startMcpServer() {
    if (httpServer) return

    const server = new McpServer({
        name: 'test-mpc-server',
        version: '1.0.0',
    })

    const transport = new NodeStreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
    })

    server.registerTool(
        'hello-world',
        {
            description: 'says hello',
            inputSchema: {
                name: z.string().describe('Name of the person to say hello to'),
            },
        },
        async ({ name }) => {
            return {
                type: 'text',
                text: `Hello, ${name}!`,
            }
        }
    )

    mcpServer = server
    await mcpServer.connect(transport)

    httpServer = createServer((req, res) => {
        transport.handleRequest(req, res)
    })

    httpServer.listen(MCP_PORT, () => {
        console.log(`MCP server listening on http://localhost:${MCP_PORT}/mcp`)
    })
}

export function stopMcpServer() {
    httpServer?.close()
    httpServer = null
    mcpServer = null
}

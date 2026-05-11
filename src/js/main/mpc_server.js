import http from 'node:http'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js'
import { dialog } from 'electron'

const MCP_PORT = 3050

let mcpServer = null
let httpServer = null

export function startMcpServer() {
    if (httpServer) return

    mcpServer = new McpServer({ name: 'AppTrack-Mcp', version: '1.0.0' })

    httpServer = http.createServer(async (req, res) => {
        if (req.url !== '/sse') {
            res.writeHead(404)
            res.end()
            return
        }

        const { response } = await dialog.showMessageBox({
            type: 'question',
            buttons: ['Allow', 'Deny'],
            message: 'An agent is requesting access to AppTrack',
        })

        if (response !== 0) {
            res.writeHead(403)
            res.end()
            return
        }

        const transport = new SSEServerTransport('/sse', res)
        await mcpServer.connect(transport)
    })

    httpServer.listen(MCP_PORT, 'localhost')
}

export function stopMcpServer() {
    if (!httpServer) return
    httpServer.close()
    httpServer = null
    mcpServer = null
}

import 'dotenv/config'
import http from 'node:http'
import { app } from './app.js'
import { createSocketServer } from './lib/socket.js'
import { setIo } from './lib/io.js'

const server = http.createServer(app)
const io = createSocketServer(server)
setIo(io)

const port = process.env.PORT || 4000

server.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`)
})

import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.routes.js'
import profileRoutes from './routes/profile.routes.js'
import institutionRoutes from './routes/institution.routes.js'
import mentorshipRoutes from './routes/mentorship.routes.js'
import jobsRoutes from './routes/jobs.routes.js'
import opportunitiesRoutes from './routes/opportunities.routes.js'
import forumRoutes from './routes/forum.routes.js'
import eventsRoutes from './routes/events.routes.js'
import messagesRoutes from './routes/messages.routes.js'
import adminRoutes from './routes/admin.routes.js'
import notificationsRoutes from './routes/notifications.routes.js'
import uploadsRoutes from './routes/uploads.routes.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

export const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }))
app.use(express.json())
app.use('/uploads', express.static('uploads'))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/institution', institutionRoutes)
app.use('/api/mentorship', mentorshipRoutes)
app.use('/api/jobs', jobsRoutes)
app.use('/api/opportunities', opportunitiesRoutes)
app.use('/api/forum', forumRoutes)
app.use('/api/events', eventsRoutes)
app.use('/api/messages', messagesRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/notifications', notificationsRoutes)
app.use('/api/uploads', uploadsRoutes)

app.use(notFound)
app.use(errorHandler)

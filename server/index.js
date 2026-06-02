import express from 'express';
import cors from 'cors';
import { initDB, seedAdmin } from './models/db.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import urlRoutes from './routes/urls.js';
import categoryRoutes from './routes/categories.js';
import auditRoutes from './routes/audit.js';
import { authMiddleware } from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/urls', urlRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/audit', authMiddleware, auditRoutes);

// Static files for production
app.use(express.static('../client/dist'));

// Init DB and start
initDB();
seedAdmin();

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

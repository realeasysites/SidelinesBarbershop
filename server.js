// Sidelines Barbershop — entry point. Routes live in routes/, helpers in lib/.
const path = require('path');
const express = require('express');

const adminRoutes = require('./routes/admin');
const publicRoutes = require('./routes/public');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));

// Admin first, so /admin always asks for the password before any static file is served.
app.use(adminRoutes);
app.use('/api', publicRoutes);

app.use(express.static(path.join(__dirname, 'public'), {
  extensions: ['html'],
  maxAge: '1h',
}));

app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', '404.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Sidelines Barbershop running on :${PORT}`));

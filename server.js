const express = require('express');
const cors = require('cors');
require('dotenv').config();

const mysql = require('mysql2');
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'location_films'
});

connection.connect(err => {
  if (err) console.error('Erreur DB ❌ :', err);
  else console.log('Connexion DB réussie ✅');
});

// ✅ Import des routes (une seule fois)
const filmRoutes = require('./routes/film.routes');
const userRoutes = require('./routes/user.routes');
const rentalRoutes = require('./routes/rental.routes'); // <-- Déclaré ici

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Pour servir les fichiers HTML/CSS/JS

// ✅ Configuration des routes (une seule fois)
app.use('/api/films', filmRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rentals', rentalRoutes); // <-- Utilisé ici

app.listen(PORT, () => {
  console.log(`Serveur en marche sur http://localhost:${PORT}`);
});
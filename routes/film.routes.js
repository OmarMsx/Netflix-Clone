const express = require('express');
const router = express.Router();
const db = require('../config/database');
const filmController = require('../controllers/film.controller');

router.get('/', (req, res) => {
  db.query('SELECT * FROM films', (err, rows) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur.', error: err });
    res.json(rows);
  });
});
router.get('/:id', filmController.getFilmById);

module.exports = router;

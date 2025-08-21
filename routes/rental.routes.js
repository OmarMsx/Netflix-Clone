const express = require('express');
const router = express.Router();
const rentalController = require('../controllers/rental.controller');

// ➕ Route pour louer un film
router.post('/', rentalController.rentFilm);

// 👤 Voir les films loués par un utilisateur
router.get('/user/:id', rentalController.getRentalsByUser);

// 🔁 Retourner un film
router.put('/:id/return', rentalController.returnFilm);

module.exports = router;

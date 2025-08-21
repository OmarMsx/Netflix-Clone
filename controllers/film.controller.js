const Film = require('../models/film.model');
getAllFilms: (req, res) => {
    Film.findAll((err, results) => {
        if (err) {
            console.error('Erreur SQL:', err);
            return res.status(500).json({ 
                message: "Erreur lors de la récupération des films",
                error: err 
            });
        }
        res.status(200).json(results);
    });
},
exports.getFilmById = (req, res) => {
    const filmId = parseInt(req.params.id);
    
    if (isNaN(filmId)) {
        return res.status(400).json({
            success: false,
            message: "ID de film invalide"
        });
    }

    Film.findById(filmId, (err, film) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Erreur serveur",
                error: err.message
            });
        }

        if (!film) {
            return res.status(404).json({
                success: false,
                message: `Film avec l'ID ${filmId} non trouvé`
            });
        }

        // Formatage des données pour le frontend
        const response = {
            id: film.id,
            title: film.title,
            year: film.year,
            genre: film.genre,
            director: film.director,
            image: film.image,
            trailer: film.trailer,
            details: {
                language: film.language,
                country: film.country,
                actors: film.actors
            }
        };

        res.status(200).json({
            success: true,
            data: response
        });
    });
};
const db = require('../config/database');

const Film = {
    findAll: (callback) => {
        findAll: (callback) => {
            const sql = "SELECT * FROM films"; 
            db.query(sql, callback);
          }
    },

    findById: (id, callback) => {
        const sql = `
            SELECT 
                id,
                title,
                annee_sortie AS year,
                langue_originale AS language,
                genre,
                pays_productions AS country,
                acteurs AS actors,
                realisateurs AS director,
                imgPath AS image,
                trailer,
                IFNULL(available_copies, 5) AS available_copies
            FROM 
                films 
            WHERE 
                id = ?`;
        
        db.query(sql, [id], (err, results) => {
            if (err) {
                console.error('SQL Error in findById:', err);
                return callback(err, null);
            }
            callback(null, results[0] || null);
        });
    },
    decreaseAvailableCopies: (filmId, callback) => {
        const sql = "UPDATE films SET available_copies = available_copies - 1 WHERE id = ? AND available_copies > 0";
        db.query(sql, [filmId], (err, result) => {
            if (err) {
                console.error('Erreur decreaseAvailableCopies:', err);
                return callback(err);
            }
            callback(null, result);
        });
    },

    increaseAvailableCopies: (filmId, callback) => {
        const sql = "UPDATE films SET available_copies = available_copies + 1 WHERE id = ?";
        db.query(sql, [filmId], (err, result) => {
            if (err) {
                console.error('Erreur increaseAvailableCopies:', err);
                return callback(err);
            }
            callback(null, result);
        });
    }
};

module.exports = Film;
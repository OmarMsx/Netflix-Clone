const db = require('../config/database');

const Rental = {
  rentFilm: (data, callback) => {
    const sqlInsert = "INSERT INTO rentals (user_id, film_id, rental_date) VALUES (?, ?, NOW())";
    const sqlUpdate = "UPDATE films SET available_copies = available_copies - 1 WHERE id = ?";

    db.query(sqlInsert, [data.user_id, data.film_id], (err) => {
      if (err) {
        console.log("Erreur INSERT :", err);
        return callback(err);
      }

      db.query(sqlUpdate, [data.film_id], (err) => {
        if (err) {
          console.log("Erreur UPDATE :", err);
        }
        callback(err);
      });
    });
  },

  getRentalsByUser: (userId, callback) => {
    const sql = `
      SELECT rentals.*, films.title, films.trailer, films.imgPath
      FROM rentals
      JOIN films ON rentals.film_id = films.id
      WHERE rentals.user_id = ?
    `;
    db.query(sql, [userId], callback);
  },

  returnFilm: (rentalId, callback) => {
    const sqlGetFilm = "SELECT film_id FROM rentals WHERE id = ?";
    db.query(sqlGetFilm, [rentalId], (err, result) => {
      if (err) return callback(err);

      if (result.length === 0) {
        return callback(new Error("Location non trouvée"));
      }

      const filmId = result[0].film_id;
      const sqlReturn = "UPDATE rentals SET return_date = NOW() WHERE id = ?";
      const sqlUpdateStock = "UPDATE films SET available_copies = available_copies + 1 WHERE id = ?";

      db.query(sqlReturn, [rentalId], (err) => {
        if (err) return callback(err);
        db.query(sqlUpdateStock, [filmId], callback);
      });
    });
  },

  countActiveRentalsByUser: (userId, callback) => {
    const sql = "SELECT COUNT(*) AS count FROM rentals WHERE user_id = ? AND return_date IS NULL";
    db.query(sql, [userId], callback);
  },

  isFilmAlreadyRented: (userId, filmId, callback) => {
    const sql = "SELECT * FROM rentals WHERE user_id = ? AND film_id = ? AND return_date IS NULL";
    db.query(sql, [userId, filmId], callback);
  },

  getAvailableCopies: (filmId, callback) => {
    const sql = "SELECT available_copies FROM films WHERE id = ?";
    db.query(sql, [filmId], callback);
  }
};

module.exports = Rental;

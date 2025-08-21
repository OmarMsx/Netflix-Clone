const db = require('../config/database');

exports.rentFilm = (req, res) => {
  const { user_id, film_id } = req.body;

  if (!user_id || !film_id) {
    return res.status(400).json({ message: 'Champs manquants.' });
  }

  // 1. Vérifier si l'utilisateur a déjà loué ce film
  const checkExistingSql = 'SELECT * FROM rentals WHERE user_id = ? AND film_id = ? AND return_date IS NULL';
  db.query(checkExistingSql, [user_id, film_id], (err, existing) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur.', error: err });
    
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Vous avez déjà une location active pour ce film.' });
    }

    // 2. Vérifier si le film existe et gérer available_copies manquant
    const checkFilmSql = `
      SELECT 
        id,
        IFNULL(available_copies, 5) AS available_copies 
      FROM films 
      WHERE id = ?
    `;
    
    db.query(checkFilmSql, [film_id], (err, result) => {
      if (err) return res.status(500).json({ message: 'Erreur serveur.', error: err });
      if (result.length === 0) return res.status(404).json({ message: 'Film non trouvé.' });
      
      const availableCopies = result[0].available_copies;
      if (availableCopies <= 0) return res.status(400).json({ message: 'Plus de copies disponibles.' });

      // 3. Créer la location
      const rentSql = 'INSERT INTO rentals (user_id, film_id, rental_date) VALUES (?, ?, NOW())';
      db.query(rentSql, [user_id, film_id], (err) => {
        if (err) return res.status(500).json({ message: 'Erreur lors de la location.', error: err });

        // 4. Mettre à jour le stock (avec gestion de colonne manquante)
        const updateSql = `
          UPDATE films 
          SET available_copies = IFNULL(available_copies, 5) - 1 
          WHERE id = ?
        `;
        
        db.query(updateSql, [film_id], (err) => {
          if (err) {
            console.error('Erreur mise à jour copies:', err);
            // Annuler la location si la mise à jour échoue
            const cancelRentalSql = 'DELETE FROM rentals WHERE user_id = ? AND film_id = ? ORDER BY id DESC LIMIT 1';
            db.query(cancelRentalSql, [user_id, film_id]);
            return res.status(500).json({ message: 'Erreur mise à jour copies.', error: err });
          }

          res.json({ message: '🎉 Film loué avec succès !' });
        });
      });
    });
  });
};

exports.getRentalsByUser = (req, res) => {
  const userId = req.params.id;

  const sql = `
    SELECT 
      rentals.id AS rental_id,
      rentals.rental_date,
      rentals.return_date,
      films.id AS film_id,
      films.title,
      films.genre,
      films.annee_sortie,
      films.realisateurs,
      films.imgPath,
      films.trailer,
      IFNULL(films.available_copies, 5) AS available_copies
    FROM rentals
    JOIN films ON rentals.film_id = films.id
    WHERE rentals.user_id = ?
    ORDER BY rentals.rental_date DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur.', error: err });
    res.json(results);
  });
};

exports.returnFilm = (req, res) => {
  const rentalId = req.params.id;

  const sql = `
    UPDATE rentals r
    JOIN films f ON r.film_id = f.id
    SET r.return_date = NOW(),
        f.available_copies = IFNULL(f.available_copies, 5) + 1
    WHERE r.id = ? AND r.return_date IS NULL
  `;

  db.query(sql, [rentalId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur.', error: err });
    if (result.affectedRows === 0) return res.status(400).json({ message: "Film déjà retourné ou ID invalide" });
    res.json({ message: "✅ Film retourné avec succès !" });
  });
};
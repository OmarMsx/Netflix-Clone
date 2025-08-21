const db = require('../config/database');
const bcrypt = require('bcrypt');

const userController = {
  register: (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Champs manquants" });
    }

    db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
      if (err) return res.status(500).json({ message: "Erreur serveur" });

      if (results.length > 0) {
        return res.status(409).json({ message: "Email déjà utilisé" });
      }

      bcrypt.hash(password, 10, (err, hash) => {
        if (err) return res.status(500).json({ message: "Erreur de cryptage" });

        const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
        db.query(sql, [name, email, hash], (err) => {
          if (err) return res.status(500).json({ message: "Erreur à l'inscription" });
          res.status(201).json({ message: "Inscription réussie" });
        });
      });
    });
  },

  login: (req, res) => {
    const { email, password } = req.body;

    db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
      if (err) return res.status(500).json({ message: "Erreur serveur" });

      if (results.length === 0) {
        return res.status(401).json({ success: false, message: "Email incorrect" });
      }

      const user = results[0];

      bcrypt.compare(password, user.password, (err, match) => {
        if (err) return res.status(500).json({ message: "Erreur serveur" });

        if (!match) {
          return res.status(401).json({ success: false, message: "Mot de passe incorrect" });
        }

        res.status(200).json({
          success: true,
          user: {
            id: user.id,
            name: user.name,
            email: user.email
          }
        });
      });
    });
  },

  getUserById: (req, res) => {
    const userId = req.params.id;

    const sql = `
      SELECT id, name, email, DATE_FORMAT(created_at, '%Y-%m-%d') AS date_inscription
      FROM users
      WHERE id = ?
    `;

    db.query(sql, [userId], (err, results) => {
      if (err) return res.status(500).json({ message: "Erreur serveur" });

      if (results.length === 0) {
        return res.status(404).json({ message: "Utilisateur non trouvé" });
      }

      res.status(200).json(results[0]);
    });
  }
};

module.exports = userController;

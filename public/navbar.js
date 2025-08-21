document.addEventListener('DOMContentLoaded', () => {
    const userName = localStorage.getItem('userName') || 'Utilisateur';
    const userId = localStorage.getItem('userId');
  
    if (!userId) {
      alert("Tu dois être connecté.");
      window.location.href = "login.html";
      return;
    }
  
    const navbar = document.createElement('div');
    navbar.style.display = 'flex';
    navbar.style.justifyContent = 'space-between';
    navbar.style.alignItems = 'center';
    navbar.style.padding = '10px 20px';
    navbar.style.backgroundColor = '#000'; // ✅ barre noire
    navbar.style.color = 'white';
    navbar.style.position = 'sticky';
    navbar.style.top = '0';
    navbar.style.zIndex = '1000';
  
    const bienvenue = document.createElement('div');
    bienvenue.innerHTML = `🎬 Bonjour <strong>${userName}</strong>`;
    navbar.appendChild(bienvenue);
  
    const links = document.createElement('div');
    links.innerHTML = `
      <a href="films.html" style="margin-right: 15px; color: white; text-decoration: none;">Catalogue</a>
      <a href="mes-films.html" style="margin-right: 15px; color: white; text-decoration: none;">Mes Films</a>
      <a href="profil.html" style="margin-right: 15px; color: white; text-decoration: none;">Profil</a>
      <button onclick="logout()" style="padding: 6px 12px; background-color: #dc3545; color: white; border: none; border-radius: 5px;">Déconnexion</button>
    `;
    navbar.appendChild(links);
  
    document.body.insertBefore(navbar, document.body.firstChild);
  });
  
  function logout() {
    localStorage.clear();
    alert("Déconnexion réussie.");
    window.location.href = "login.html";
  }
  
// Configuration
const API_URL = 'http://localhost:3000';

// Éléments DOM
const sections = {
    home: document.getElementById('home-section'),
    form: document.getElementById('form-section'),
    list: document.getElementById('list-section')
};

// Navigation
document.getElementById('home-link').addEventListener('click', () => showSection('home'));
document.getElementById('reserver-link').addEventListener('click', () => showSection('form'));
document.getElementById('liste-link').addEventListener('click', () => {
    showSection('list');
    loadReservations();
});
document.getElementById('btn-commencer').addEventListener('click', () => showSection('form'));

// Formulaire
const form = document.getElementById('reservation-form');
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Validation simple
    const nom = document.getElementById('nom').value.trim();
    const email = document.getElementById('email').value.trim();
    const date = document.getElementById('date').value;
    const heure = document.getElementById('heure').value;
    const service = document.getElementById('service').value;
    
    if (!nom || !email || !date || !heure) {
        showMessage('form-message', '❌ Tous les champs marqués * sont obligatoires', 'error');
        return;
    }
    
    const reservation = { nom, email, date, heure, service };
    
    try {
        const response = await fetch(`${API_URL}/reservations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reservation)
        });
        
        if (response.ok) {
            showMessage('form-message', '✅ Rendez-vous réservé avec succès !', 'success');
            form.reset();
            // Optionnel : redirection automatique vers la liste
            setTimeout(() => {
                showSection('list');
                loadReservations();
            }, 1500);
        } else {
            showMessage('form-message', '❌ Erreur lors de la réservation', 'error');
        }
    } catch (error) {
        showMessage('form-message', '❌ Problème de connexion au serveur', 'error');
    }
});

// Rafraîchir la liste
document.getElementById('btn-refresh').addEventListener('click', loadReservations);

// Fonctions utilitaires
function showSection(sectionName) {
    Object.keys(sections).forEach(key => {
        sections[key].classList.add('hidden-section');
        sections[key].classList.remove('active-section');
    });
    sections[sectionName].classList.remove('hidden-section');
    sections[sectionName].classList.add('active-section');
}

async function loadReservations() {
    const container = document.getElementById('reservations-container');
    container.innerHTML = '<p>Chargement...</p>';
    
    try {
        const response = await fetch(`${API_URL}/reservations`);
        const reservations = await response.json();
        
        if (reservations.length === 0) {
            container.innerHTML = '<p>Aucune réservation pour le moment.</p>';
            return;
        }
        
        container.innerHTML = reservations.map(res => `
            <div class="reservation-card">
                <strong>${res.nom}</strong> - ${res.service}<br>
                📅 ${res.date} à ${res.heure}<br>
                📧 ${res.email}
            </div>
        `).join('');
    } catch (error) {
        container.innerHTML = '<p class="error">Impossible de charger les réservations</p>';
    }
}

function showMessage(elementId, message, type) {
    const msgDiv = document.getElementById(elementId);
    msgDiv.textContent = message;
    msgDiv.className = `message ${type}`;
    setTimeout(() => {
        msgDiv.textContent = '';
        msgDiv.className = 'message';
    }, 3000);
}
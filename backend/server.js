const http = require('http');
const fs = require('fs');
const path = require('path');

// Stockage des réservations (tableau JavaScript)
let reservations = [];

// Fonction pour servir les fichiers statiques (HTML, CSS, JS)
function serveStaticFile(res, filePath, contentType) {
    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end('<h1>404 - Fichier non trouvé</h1>');
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(data);
        }
    });
}

// Création du serveur
const server = http.createServer((req, res) => {
    // Gestion des CORS (pour autoriser le frontend)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // ROUTE GET - Récupérer toutes les réservations
    if (req.method === 'GET' && req.url === '/reservations') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(reservations));
        return;
    }

    // ROUTE POST - Ajouter une réservation
    if (req.method === 'POST' && req.url === '/reservations') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const newReservation = JSON.parse(body);
                // Validation basique
                if (!newReservation.nom || !newReservation.email || !newReservation.date || !newReservation.heure) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Champs manquants' }));
                    return;
                }
                // Ajout d'un ID unique
                newReservation.id = Date.now();
                reservations.push(newReservation);
                res.writeHead(201, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, reservation: newReservation }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Données invalides' }));
            }
        });
        return;
    }

    // Servir les fichiers HTML/CSS/JS (frontend)
    if (req.method === 'GET') {
        let filePath = '';
        let contentType = '';

        if (req.url === '/') {
            filePath = path.join(__dirname, 'index.html');
            contentType = 'text/html';
        } else if (req.url === '/style.css') {
            filePath = path.join(__dirname, 'style.css');
            contentType = 'text/css';
        } else if (req.url === '/script.js') {
            filePath = path.join(__dirname, 'script.js');
            contentType = 'application/javascript';
        } else {
            filePath = path.join(__dirname, req.url);
            contentType = 'text/plain';
        }

        serveStaticFile(res, filePath, contentType);
        return;
    }

    // Route non trouvée
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 - Page non trouvée</h1>');
});

// Démarrage du serveur
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
    console.log(`📝 Les réservations sont stockées en mémoire (tableau)`);
});
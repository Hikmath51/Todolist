
require('dotenv').config();

const express = require('express');
const { ParseServer } = require('parse-server');
const ParseDashboard = require('parse-dashboard');
const path = require('path');
const emailAdapter = require('./config/emailAdapter');

const app = express();

app.use(express.json());

const parseServerAPI = new ParseServer({
    appId: process.env.APP_ID,
    masterKey: process.env.MASTER_KEY,
    databaseURI: process.env.DATABASE_URI,
    serverURL: process.env.SERVER_URL,

    cloud: path.join(__dirname, './cloud/main.js'),

    allowClientClassCreation: true,

    enforcePrivateUsers: false,

    emailAdapter: {
        module: path.resolve(__dirname, './config/emailAdapter'),
        options: {
          fromAddress: 'hikmathamadou@gmail.com',
          domain: 'http://localhost:1337/parse'
        }
    },

    publicServerURL: 'http://localhost:1337/parse',

    appName: 'Todo',
    
    verifyUserEmails: true,

    preventLoginWithUnverifiedEmail:true,
    emailVerifyTokenValidityDuration: 24,
});

const dashboard = new ParseDashboard({
    apps: [{
        appId: process.env.APP_ID,
        masterKey: process.env.MASTER_KEY,
        serverURL: process.env.SERVER_URL,
        appName: 'TodoList'
    }], 
    users: [{
        "user": "admin",
        "pass":"12345"
    }]
});

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'initialized' });
});

async function startServer() {
    try {
        await parseServerAPI.start();

        app.use('/parse', parseServerAPI.app);
        app.use('/dashboard', dashboard);

        app.listen(process.env.PORT, () => {
            console.log(`Serveur lancé sur http://localhost:${process.env.PORT}`);
        });

    } catch (error) {
        console.error('Erreur lors du démarrage:', error);
    }
}

startServer();
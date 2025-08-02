require('dotenv').config();
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const { AppID } = require('ibmcloud-appid');

const app = express();
const appID = new AppID();

app.use(express.static('public'));
app.use(session({ secret: 'secret123', resave: false, saveUninitialized: true }));
app.use(passport.initialize());
app.use(passport.session());

(async () => {
  await appID.init(passport, {
    clientId: process.env.APPID_CLIENT_ID,
    secret: process.env.APPID_SECRET,
    discoveryEndpoint: process.env.APPID_DISCOVERY_ENDPOINT,
    redirectUri: process.env.REDIRECT_URI,
  });

  app.get('/login', passport.authenticate(AppID.DEFAULT_PROFILE_STRATEGY));

  app.get('/callback', passport.authenticate(AppID.DEFAULT_PROFILE_STRATEGY, {
    failureRedirect: '/error'
  }), (req, res) => {
    res.redirect('/dashboard');
  });

  app.get('/dashboard', (req, res) => {
    if (!req.user) return res.redirect('/login');
    res.send('<h1>Hello, ${req.user.name}</h1><p>Email: ${req.user.email}</p><a href="/logout">LOGOUT</a>');
  });

  app.get('/logout', (req, res) => {
    req.logout(() => res.redirect('/'));
  });

  app.get('/error', (req, res) => {
    res.send('Login failed!');
  });

  app.listen(3000, () => console.log('App running on http://localhost:3000'));
})();
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const { WebAppStrategy } = require('ibmcloud-appid');

const app = express();

app.use(session({
  secret: 'some-secret',
  resave: true,
  saveUninitialized: true
}));

app.use(passport.initialize());
app.use(passport.session());

passport.use(new WebAppStrategy({
  clientId: process.env.APPID_CLIENT_ID,
  secret: process.env.APPID_SECRET,
  tenantId: process.env.APPID_TENANT_ID,
  oauthServerUrl: process.env.APPID_OAUTH_SERVER_URL,
  redirectUri: "http://localhost:3000/redirect"
}));

// Debug: check .env values are loading
console.log("clientId:", process.env.APPID_CLIENT_ID);

app.get('/', (req, res) => res.send('Home Page'));

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
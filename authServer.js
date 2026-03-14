const express = require('express');
const app = express();
const jwt = require('jsonwebtoken');
require('dotenv').config();
app.use(express.json());

let refreshTokens = []; // this will store the refresh tokens in memory, in a real application you should store them in a database

app.post("/token", (req, res) => {
    const refreshToken = req.body.token;
    if(refreshToken == null) return res.sendStatus(401);
    if(!refreshTokens.includes(refreshToken)) return res.sendStatus(403); // if the refresh token is not in the list of refresh tokens
    jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
        if(err) return res.sendStatus(403);
        const accessToken = generateAccessToken({ name: user.name });
        res.json({ accessToken: accessToken });
    });
});

app.delete("/logout", (req, res) => {
    refreshTokens = refreshTokens.filter(token => token !== req.body.token); // remove the refresh token from the list of refresh tokens
    res.sendStatus(204);
});

app.post("/login", (req, res) => {
    // Authenticate User
    const username = req.body.username;
    const user = { name: username }

    const accessToken = generateAccessToken(user);
    const refreshToken = jwt.sign(user, process.env.REFRESH_TOKEN_SECRET); 
    refreshTokens.push(refreshToken); // add the refresh token to the list of refresh tokens

    res.json({ accessToken: accessToken , refreshToken: refreshToken }); // convert the access token to json format 
});

function generateAccessToken(user) {
    return jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '30s' }); 
    // jwt.sign() takes three parameters, the first one is payload which is the user object, the second one is the secret key which is stored in the .env file, and the third one is the options which is the expiration time of the token
}

app.listen(4000, () => {
    console.log('Server is running on port 4000');   
});
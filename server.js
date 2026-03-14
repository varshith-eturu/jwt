const express = require('express');
const app = express();
const jwt = require('jsonwebtoken');
require('dotenv').config();
app.use(express.json());
const posts = [
    {
        username: 'Kyle',
        title: 'Post 1'
    },
    {
        username: 'jane',
        title: 'Post 2'
    }
]

app.get('/posts',authenticateToken, (req, res) => {

    res.json(posts.filter(post => post.username === req.user.name)); // filter the posts based on the username of the user who is logged in
});


function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // split the token from the header and get the second part which is the token itself
    if(token == null) return res.sendStatus(401); // if there is no token

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if(err) return res.sendStatus(403); // have token but it is not valid
        req.user = user;
        next();
    });
}

app.listen(3000, () => {
    console.log('Server is running on port 3000');   
});
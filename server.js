const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/auth")
.then(() => console.log("database connected"))
.catch(err => console.log(err));

app.listen(3000, () => console.log("http://localhost:3000"));

module.exports = app;

const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

// Task 2: Get all books
public_users.get("/books", (req, res) => {
    return res.status(200).json(books);
});

// Task 7: Register a new user
public_users.post("/register", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    if (isValid(username)) {
        return res.status(409).json({
            message: "User already exists"
        });
    }

    users.push({
        username: username,
        password: password
    });

    return res.status(200).json({
        message: "User successfully registered"
    });
});

// Task 1: Get book list
public_users.get("/", (req, res) => {
    return res.status(200).json(books);
});

// Task 3: Get book by ISBN
public_users.get("/isbn/:isbn", (req, res) => {
    const isbn = req.params.isbn;

    if (books[isbn]) {
        return res.status(200).json(books[isbn]);
    }

    return res.status(404).json({
        message: "Book not found"
    });
});

// Task 4: Get books by author
public_users.get("/author/:author", (req, res) => {
    const author = req.params.author;

    const result = Object.values(books).filter(
        book => book.author &&
        book.author.toLowerCase() === author.toLowerCase()
    );

    return res.status(200).json(result);
});

// Task 5: Get books by title
public_users.get("/title/:title", (req, res) => {
    const title = req.params.title;

    const result = Object.values(books).filter(
        book => book.title &&
        book.title.toLowerCase() === title.toLowerCase()
    );

    return res.status(200).json(result);
});

// Task 6: Get book reviews
public_users.get("/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;

    if (books[isbn]) {
        return res.status(200).json(
            books[isbn].reviews || {}
        );
    }

    return res.status(404).json({
        message: "Book not found"
    });
});

module.exports.general = public_users;

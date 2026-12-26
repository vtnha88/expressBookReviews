
const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");

const regd_users = express.Router();

let users = [];

// Check whether username already exists
const isValid = (username) => {
    return users.some(user => user.username === username);
};

// Check username and password
const authenticatedUser = (username, password) => {
    return users.some(
        user =>
            user.username === username &&
            user.password === password
    );
};

// Task 8: Login
regd_users.post("/login", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    if (authenticatedUser(username, password)) {
        const accessToken = jwt.sign(
            { username: username },
            "access",
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            message: "User successfully logged in",
            accessToken: accessToken
        });
    }

    return res.status(401).json({
        message: "Invalid username or password"
    });
});

// Task 9: Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;

    // Support review and username from query or body
    const username = req.body.username || req.query.username;
    const review = req.body.review || req.query.review;

    if (!books[isbn]) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    if (!username || !review) {
        return res.status(400).json({
            message: "Username and review are required"
        });
    }

    // Only allow the logged-in user to modify their own review
    if (req.user.username !== username) {
        return res.status(403).json({
            message: "You can only modify your own review"
        });
    }

    if (!books[isbn].reviews) {
        books[isbn].reviews = {};
    }

    books[isbn].reviews[username] = review;

    return res.status(200).json({
        message: "Review added or updated successfully",
        reviews: books[isbn].reviews
    });
});

// Task 10: Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.query.username;

    if (!books[isbn]) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    if (!username || !books[isbn].reviews ||
        !books[isbn].reviews[username]) {
        return res.status(404).json({
            message: "Review not found"
        });
    }

    // Only allow the logged-in user to delete their own review
    if (req.user.username !== username) {
        return res.status(403).json({
            message: "You can only delete your own review"
        });
    }

    delete books[isbn].reviews[username];

    return res.status(200).json({
        message: "Review deleted successfully"
    });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;

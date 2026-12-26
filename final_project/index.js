
const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');

const customer_routes =
    require('./router/auth_users.js').authenticated;

const genl_routes =
    require('./router/general.js').general;

const app = express();

app.use(express.json());

// Session configuration
app.use("/customer", session({
    secret: "fingerprint_customer",
    resave: true,
    saveUninitialized: true
}));

// JWT Authentication middleware
app.use("/customer/auth/*", function auth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Invalid authorization format"
        });
    }

    jwt.verify(token, "access", (err, decoded) => {
        if (err) {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        req.user = decoded;
        next();
    });
});

// Customer routes
app.use("/customer", customer_routes);

// Public routes
app.use("/", genl_routes);

const PORT = 5000;

app.listen(PORT, () => {
    console.log("Server is running");
});

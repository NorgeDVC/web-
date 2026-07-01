const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

// Registro y verificación
router.post('/register', authController.register);
router.post('/verify-register', authController.verifyRegister);

// Login y verificación OTP
router.post('/login', authController.login);
router.post('/verify-login', authController.verifyLogin);

// Ruta protegida
router.get('/perfil', authMiddleware, authController.perfil);

module.exports = router;

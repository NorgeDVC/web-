// backend/controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generarToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '2h' }
  );
};

// REGISTRO
exports.register = async (req, res) => {
  try {
    console.log('📝 Registro solicitado:', req.body.email);
    const { nombre, email, password } = req.body;

    const existe = User.findByEmail(email);
    if (existe) {
      return res.status(400).json({ msg: 'El email ya está registrado' });
    }

    const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS));
    const hashedPassword = await bcrypt.hash(password, salt);

    const nuevo = User.createUser({
      nombre,
      email,
      password: hashedPassword
    });

    await User.generateAndSendOTP(email, 'register');

    // Devolvemos el OTP (útil para pruebas locales)
    const otps = require('../data/otps.json');
    const generatedOtp = otps.find(o => o.email === email && o.type === 'register')?.code;

    res.status(201).json({
      msg: 'Usuario registrado. Revisa tu correo (o consola) para el OTP.',
      email: email,
      requiresVerification: true,
      otp: generatedOtp
    });
  } catch (error) {
    console.error('Error en register:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// VERIFICAR REGISTRO
exports.verifyRegister = async (req, res) => {
  try {
    const { email, otp } = req.body;
    console.log('🔍 Verificando registro:', email);

    const user = User.findByEmail(email);
    if (!user) {
      return res.status(400).json({ msg: 'Usuario no encontrado' });
    }
    if (user.isActive) {
      return res.status(400).json({ msg: 'El usuario ya está activo' });
    }

    const result = User.verifyOTP(email, otp, 'register');
    if (!result.valid) {
      return res.status(400).json({ msg: result.msg });
    }

    User.updateUser(email, { isActive: true });
    const token = generarToken(user);

    res.json({
      msg: 'Cuenta verificada exitosamente',
      token,
      usuario: { id: user.id, nombre: user.nombre, email: user.email }
    });
  } catch (error) {
    console.error('Error en verifyRegister:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    console.log('🔑 Login solicitado:', req.body.email);
    const { email, password } = req.body;

    const user = User.findByEmail(email);
    if (!user) {
      return res.status(400).json({ msg: 'Credenciales incorrectas' });
    }
    if (!user.isActive) {
      return res.status(400).json({ msg: 'Primero verifica tu cuenta con el OTP de registro' });
    }

    const esCorrecta = await bcrypt.compare(password, user.password);
    if (!esCorrecta) {
      return res.status(400).json({ msg: 'Credenciales incorrectas' });
    }

    await User.generateAndSendOTP(email, 'login');

    // Devolvemos el OTP (útil para pruebas locales)
    const otps = require('../data/otps.json');
    const generatedOtp = otps.find(o => o.email === email && o.type === 'login')?.code;

    res.json({
      msg: 'Contraseña correcta. Revisa tu correo (o consola) para el OTP de login.',
      requiresOtp: true,
      email: email,
      otp: generatedOtp
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// VERIFICAR LOGIN
exports.verifyLogin = async (req, res) => {
  try {
    const { email, otp } = req.body;
    console.log('🔐 Verificando login OTP:', email);

    const user = User.findByEmail(email);
    if (!user) {
      return res.status(400).json({ msg: 'Usuario no encontrado' });
    }

    const result = User.verifyOTP(email, otp, 'login');
    if (!result.valid) {
      return res.status(400).json({ msg: result.msg });
    }

    const token = generarToken(user);
    res.json({
      msg: 'Login exitoso',
      token,
      usuario: { id: user.id, nombre: user.nombre, email: user.email }
    });
  } catch (error) {
    console.error('Error en verifyLogin:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// PERFIL (protegido)
exports.perfil = (req, res) => {
  const user = User.findByEmail(req.usuario.email);
  if (!user) return res.status(404).json({ msg: 'Usuario no encontrado' });
  res.json({ id: user.id, nombre: user.nombre, email: user.email });
};

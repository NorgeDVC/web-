const bcrypt = require('bcrypt');
const { readJSON, writeJSON } = require('../utils/fileStorage');
const { generateOTP, isOTPExpired } = require('../utils/otpGenerator');
const { sendOTP } = require('../services/emailService');

const USERS_FILE = 'users.json';
const OTPS_FILE = 'otps.json';

const getUsers = () => readJSON(USERS_FILE);
const saveUsers = (users) => writeJSON(USERS_FILE, users);

const findByEmail = (email) => {
  const users = getUsers();
  return users.find(u => u.email === email) || null;
};

const createUser = (userData) => {
  const users = getUsers();
  const newUser = {
    id: Date.now().toString(),
    ...userData,
    isActive: false,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  saveUsers(users);
  return newUser;
};

const updateUser = (email, updates) => {
  const users = getUsers();
  const index = users.findIndex(u => u.email === email);
  if (index === -1) return null;
  users[index] = { ...users[index], ...updates };
  saveUsers(users);
  return users[index];
};

// --- OTP functions ---
const saveOTP = (email, code, type = 'login') => {
  const otps = readJSON(OTPS_FILE);
  const filtered = otps.filter(o => !(o.email === email && o.type === type));
  filtered.push({ email, code, type, createdAt: new Date().toISOString() });
  writeJSON(OTPS_FILE, filtered);
};

const verifyOTP = (email, code, type = 'login') => {
  const otps = readJSON(OTPS_FILE);
  const record = otps.find(o => o.email === email && o.type === type && o.code === code);
  if (!record) return { valid: false, msg: 'Código incorrecto' };
  if (isOTPExpired(record.createdAt)) {
    const filtered = otps.filter(o => !(o.email === email && o.type === type));
    writeJSON(OTPS_FILE, filtered);
    return { valid: false, msg: 'El código ha expirado' };
  }
  const filtered = otps.filter(o => !(o.email === email && o.type === type && o.code === code));
  writeJSON(OTPS_FILE, filtered);
  return { valid: true };
};

const generateAndSendOTP = async (email, type = 'login') => {
  console.log(`🔑 Generando OTP para ${email} (tipo: ${type})`);
  const code = generateOTP();
  console.log(`🔢 Código generado: ${code}`);
  saveOTP(email, code, type);
  console.log(`💾 OTP guardado en otps.json para ${email}`);
  const sent = await sendOTP(email, code);
  console.log(`📤 Resultado de sendOTP: ${sent}`);
  return sent;
};

module.exports = {
  getUsers,
  findByEmail,
  createUser,
  updateUser,
  generateAndSendOTP,
  verifyOTP
};

// backend/services/emailService.js
const nodemailer = require('nodemailer');

// Si quieres usar correo real (Gmail), descomenta y configura, pero para pruebas usamos simulación
const SIMULATE = true; // Cambia a false si quieres enviar correos reales

const createTransporter = async () => {
  if (SIMULATE) {
    // No necesitamos transporter real, devolvemos un objeto dummy
    return null;
  }
  // Configuración para Ethereal (pruebas)
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
};

// Envía el OTP (simulado o real)
const sendOTP = async (toEmail, otpCode) => {
  console.log(`🚀 Entrando a sendOTP para ${toEmail}`);
  if (SIMULATE) {
    console.log(`📧 [SIMULACIÓN] OTP para ${toEmail}: ${otpCode}`);
    console.log(`⏳ Este código expira en 5 minutos.`);
    return true;
  }

  try {
    const transporter = await createTransporter();
    if (!transporter) return false;
    const info = await transporter.sendMail({
      from: '"Sistema Seguro" <noreply@authsystem.com>',
      to: toEmail,
      subject: '🔐 Tu código de verificación (OTP)',
      html: `
        <h2>Tu código de un solo uso</h2>
        <p>Ingresa el siguiente código:</p>
        <h1 style="background:#f4f4f4; padding:20px; font-size:32px; letter-spacing:5px;">${otpCode}</h1>
        <p>Expira en <strong>5 minutos</strong>.</p>
      `
    });
    console.log(`📧 OTP enviado a ${toEmail}: ${otpCode}`);
    console.log(`🔗 Vista previa: ${nodemailer.getTestMessageUrl(info)}`);
    return true;
  } catch (error) {
    console.error('Error enviando email:', error);
    return false;
  }
};

module.exports = { sendOTP };

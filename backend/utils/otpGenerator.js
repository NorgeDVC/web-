const generateOTP = () => {
  const num = Math.floor(100000 + Math.random() * 900000);
  return num.toString();
};

const isOTPExpired = (createdAt) => {
  const now = new Date();
  const created = new Date(createdAt);
  const diffMinutes = (now - created) / 60000;
  return diffMinutes > 5;
};

module.exports = { generateOTP, isOTPExpired };

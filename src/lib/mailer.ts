import nodemailer from 'nodemailer';
import { generateOtpEmailTemplate } from './otp.verification';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendEmailOtpForVarification = async (email: string, otp: string) => {
  const info = await transporter.sendMail({
    from: `"Canope" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Your Canope Verification Code',
    html: generateOtpEmailTemplate(otp),
  });

  return info;
};

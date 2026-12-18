import { OAuth2Client, TokenPayload } from 'google-auth-library';
import { resend } from '../../config/resend';
import { generateOtpEmailTemplate } from '../../lib/otp.verification';
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleSignIn = async (idToken: string) => {
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  return ticket.getPayload() as TokenPayload;
};

export const sendEmailOtpForVarification = async (email: string, otp: string) => {
  await resend.emails.send({
    from: 'ScanChoice <no-reply@updates.scanchoice.shop>',
    to: [email],
    subject: 'Your ScanChoice Verification Code',
    html: generateOtpEmailTemplate(otp),
  });
};

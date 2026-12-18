export const generateOtpEmailTemplate = (otp: string): string => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Email Verification</title>
  </head>

  <body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0"
      style="padding:40px 15px;background:#f4f4f5;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0"
            style="max-width:480px;background:#ffffff;border-radius:12px;">

            <tr>
              <td style="padding:35px 30px 15px;text-align:center;">
                <h2 style="margin:0;color:#18181b;font-size:26px;">Canope</h2>
              </td>
            </tr>

            <tr>
              <td style="padding:20px 30px;text-align:center;">
                <h2 style="color:#18181b;font-size:22px;">
                  Email Verification
                </h2>

                <p style="color:#71717a;font-size:14px;line-height:24px;">
                  Use the verification code below to verify your email address.
                </p>

                <div style="
                  margin:30px 0;
                  padding:20px;
                  background:#f4f4f5;
                  border-radius:8px;
                  letter-spacing:10px;
                  font-size:32px;
                  font-weight:bold;
                  color:#18181b;
                ">
                  ${otp}
                </div>

                <p style="color:#71717a;font-size:14px;line-height:22px;">
                  This OTP will expire in <strong>5 minutes</strong>.
                  Do not share this code with anyone.
                </p>

                <p style="color:#a1a1aa;font-size:12px;margin-top:30px;">
                  If you didn't request this verification code,
                  please ignore this email.
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:20px;text-align:center;border-top:1px solid #e4e4e7;
                color:#a1a1aa;font-size:12px;">
                © ${new Date().getFullYear()} Canope. All rights reserved.
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

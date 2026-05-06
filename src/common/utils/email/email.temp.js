export const emailTemp = async (otp) => {
  return `<!DOCTYPE html>

<html>
<head>
  <meta charset="UTF-8">
  <title>OTP Verification</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f4f7; font-family:Arial, sans-serif;">

  <table width="100%" bgcolor="#f4f4f7" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center">


  
    <table width="500" cellpadding="0" cellspacing="0" style="background:#ffffff; margin:40px 0; border-radius:12px; overflow:hidden; box-shadow:0 5px 20px rgba(0,0,0,0.05);">
      
  
      <tr>
        <td align="center" style="background:#6C63FF; padding:20px;">
          <h2 style="color:#ffffff; margin:0;">Saraha App</h2>
        </td>
      </tr>

      <!-- Body -->
      <tr>
        <td style="padding:30px; text-align:center;">
          <h3 style="margin-bottom:10px; color:#333;">Verify Your Email</h3>
          <p style="color:#777; font-size:14px;">
            Use the OTP below to complete your verification. This code is valid for 10 minutes.
          </p>

          <!-- OTP Box -->
          <div style="margin:25px 0;">
            <span style="display:inline-block; padding:15px 25px; font-size:28px; letter-spacing:6px; background:#f1f1ff; color:#6C63FF; border-radius:8px; font-weight:bold;">
               ${otp}
            </span>
          </div>

          <p style="color:#999; font-size:13px;">
            If you didn’t request this, you can safely ignore this email.
          </p>
        </td>
      </tr>

      <!-- Footer -->
      <tr>
        <td align="center" style="padding:20px; font-size:12px; color:#aaa;">
          © 2026 Saraha App. All rights reserved.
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

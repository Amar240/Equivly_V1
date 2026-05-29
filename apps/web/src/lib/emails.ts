import { resend } from "@/lib/resend";

export async function sendWelcomeEmail(email: string) {
  try {
    await resend.emails.send({
      from: 'Equivly <support@equivly.com>',
      to: email,
      subject: 'Welcome to the Equivly Waitlist! 🚀',
      html: `
     <table width="100%" cellpadding="0" cellspacing="0" style="background:#f6f6f6; padding:24px 0;">
  <tr>
    <td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:12px; overflow:hidden;">
        <tr>
          <td style="padding:28px; font-family: Arial, sans-serif; color:#111111; line-height:1.5;">
            <h1 style="margin:0 0 14px 0; font-size:22px; line-height:1.25; color:#5B6CFA;">
              You're in! Here's what's next
            </h1>

            <p style="margin:0 0 14px 0;">Hey there!</p>

            <p style="margin:0 0 18px 0;">
              Thanks for joining the Equivly waitlist. You're officially in.
            </p>

            <h2 style="margin:0 0 8px 0; font-size:16px;">What's Equivly?</h2>
            <p style="margin:0 0 18px 0;">
              We're building a course equivalency platform for high school and college students. See which courses count for credit, find approved course equivalencies and replacements, plan your academic path, and stay on track to graduate.
            </p>

            <h2 style="margin:0 0 8px 0; font-size:16px;">What happens next?</h2>
            <p style="margin:0 0 18px 0;">
              We're rebuilding Equivly from the ground up with an expanded focus on all course equivalency scenarios. You'll be the first to know when the new platform launches. We'll send you an email with early access.
            </p>

            <h2 style="margin:0 0 8px 0; font-size:16px;">Help us build something great (2 min survey)</h2>
            <p style="margin:0 0 14px 0;">
              We'd love to know more about your needs so we can build the best possible platform for you.
            </p>

            <table cellpadding="0" cellspacing="0" style="margin:0 0 18px 0;">
              <tr>
                <td style="background:#5B6CFA; border-radius:10px;">
                  <a
                    href="https://docs.google.com/forms/d/e/1FAIpQLScs_jibkj7nizFzHYWM3ycCceWsCDWE5iqUmgDe_HQyEnAOJQ/viewform?usp=publish-editor"
                    style="display:inline-block; padding:12px 18px; font-family: Arial, sans-serif; color:#ffffff; text-decoration:none; font-weight:600;"
                  >
                    Complete the quick survey
                  </a>
                </td>
              </tr>
            </table>

            <p style="margin:0 0 18px 0;">
              Survey completers get priority early access when we launch!
            </p>

            <p style="margin:0 0 10px 0;">
              In the meantime, follow our socials for early platform previews, credit planning tips, and exclusive updates you won't want to miss:
            </p>

            <p style="margin:0 0 18px 0;">
              Instagram: <strong>@equivly</strong><br/>
              TikTok: <strong>@equivly</strong><br/>
              LinkedIn: <strong>@equivly</strong>
            </p>

            <p style="margin:0 0 18px 0;">
              Questions? Just reply to this email. We read every message.
            </p>

            <p style="margin:0;">See you soon,<br/>Equivly Team</p>
          </td>
        </tr>

        <tr>
          <td style="padding:14px 28px; background:#fafafa; font-family: Arial, sans-serif; color:#666666; font-size:12px; line-height:1.4; border-top:1px solid #eaeaea;">
            © Equivly · You’re receiving this because you signed up for the waitlist.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>

            `
    });
  } catch (emailError) {
    console.error("Failed to send email:", emailError);
    // Throwing error so calling function knows it failed, or handle it here if we want 'fire and forget' to be silent failures.
    // The previous implementation caught it and logged it, so we replicate that but maybe we should let the caller decide.
    // However, the action just logged it and returned success for the user submission.
    throw emailError;
  }
}

export async function sendPartnerWelcomeEmail(email: string, fullName: string, partnerRoles: string[]) {
  try {
    const rolesSummary = partnerRoles.length ? partnerRoles.join(", ") : "partner";

    await resend.emails.send({
      from: 'Equivly <support@equivly.com>',
      to: email,
      subject: 'You\'re on the Equivly Partner Program waitlist!',
      html: `
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f6f6f6; padding:24px 0;">
  <tr>
    <td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:12px; overflow:hidden;">
        <tr>
          <td style="padding:28px; font-family: Arial, sans-serif; color:#111111; line-height:1.5;">
            <h1 style="margin:0 0 14px 0; font-size:22px; line-height:1.25; color:#5B6CFA;">
              What the Equivly Partner Program is all about
            </h1>

            <p style="margin:0 0 14px 0;">Hey there!</p>

	            <p style="margin:0 0 18px 0;">
	              Thanks for your interest in becoming an Equivly Partner${fullName ? `, ${fullName}` : ""
	        }! You're officially on the waitlist as a ${rolesSummary}.
	            </p>

            <h2 style="margin:0 0 8px 0; font-size:16px;">What's the Equivly Partner Program?</h2>
            <p style="margin:0 0 18px 0;">
              Create content, share with your network, and earn commission for every student who signs up through your link.
              We're building a program for students, influencers, and content creators who want to help other students navigate course equivalencies.
            </p>

            <h2 style="margin:0 0 8px 0; font-size:16px;">What happens next?</h2>
            <p style="margin:0 0 18px 0;">
              We're finalizing our partner program details including commission structure, promotional materials, content templates, and tracking links.
              You'll be the first to know when we launch and get early access to start earning.
            </p>

            <p style="margin:0 0 10px 0;">
              In the meantime, follow our socials for updates:
            </p>

            <p style="margin:0 0 18px 0;">
              Instagram: <strong>@equivly</strong><br/>
              TikTok: <strong>@equivly</strong><br/>
              LinkedIn: <strong>@equivly</strong>
            </p>

            <p style="margin:0 0 18px 0;">
              Questions? Just reply to this email.
            </p>

            <p style="margin:0;">See you soon,<br/>Equivly Team</p>
          </td>
        </tr>

        <tr>
          <td style="padding:14px 28px; background:#fafafa; font-family: Arial, sans-serif; color:#666666; font-size:12px; line-height:1.4; border-top:1px solid #eaeaea;">
            © Equivly · You’re receiving this because you joined the partner program waitlist.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
            `
    });
  } catch (emailError) {
    console.error("Failed to send partner email:", emailError);
    throw emailError;
  }
}

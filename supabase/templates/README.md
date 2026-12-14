# Signup confirmation email

`confirm-signup.html` is the branded Supabase **Confirm signup** email for Inazuma Teams.

To apply it, open the Supabase project dashboard and go to **Authentication → Email Templates → Confirm signup**. Set the subject to:

> Welcome to Inazuma Teams — confirm your email

Paste the contents of `confirm-signup.html` into the message body and save. The template uses Supabase's `{{ .ConfirmationURL }}` variable, so the existing confirmation token and redirect continue to work.

Supabase may restrict custom templates on a new Free-tier project that uses its default SMTP service. If the editor is locked, configure a custom SMTP provider or use a plan that allows custom auth templates. See [Supabase's email template guide](https://supabase.com/docs/guides/auth/auth-email-templates) and [Free-tier email template change](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier).

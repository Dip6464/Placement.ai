export async function sendReportEmail(userEmail, title, reportContent) {
  const response = await fetch("/api/resend/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "PlacementAI <onboarding@resend.dev>",
      to: userEmail,
      subject: title,
      html: `
        <div style="font-family:Arial;padding:30px">
          <h1>${title}</h1>
          <pre style="white-space:pre-wrap;font-size:16px;line-height:1.6;">
${reportContent}
          </pre>
        </div>
      `,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || "Email failed");
  }

  return data;
}
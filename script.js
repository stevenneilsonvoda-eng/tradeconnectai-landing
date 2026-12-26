const form = document.getElementById("waitlistForm");
const message = document.getElementById("message");
const button = form.querySelector("button");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const emailInput = document.getElementById("email");
  const email = emailInput.value.trim();

  if (!email) {
    message.innerText = "Pop your email in first.";
    return;
  }

  button.disabled = true;
  message.innerText = "Adding you…";

  try {
    const response = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (response.status === 400) {
      message.innerText = "That email doesn’t look right. Please check it and try again.";
      return;
    }
    if (!response.ok) throw new Error(`Waitlist returned ${response.status}`);

    message.innerText = "Nice one — you’re on the waitlist.";
    form.reset();
  } catch (error) {
    console.error(error);
    message.innerText =
      "Sorry, we couldn’t add you just now. Please email info@tradeconnectai.co.uk instead.";
  } finally {
    button.disabled = false;
  }
});

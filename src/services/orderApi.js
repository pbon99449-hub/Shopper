const ORDER_CONFIRM_ENDPOINT = "/api/orders/confirm";
const CONTACT_SUBMIT_ENDPOINT = "/api/contact/submit";

export async function confirmOrder(payload) {
  const response = await fetch(ORDER_CONFIRM_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.message || "Could not confirm this order right now.");
  }

  return data;
}

export async function submitContactForm(payload) {
  const response = await fetch(CONTACT_SUBMIT_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.message || "Could not send your contact request right now.");
  }

  return data;
}

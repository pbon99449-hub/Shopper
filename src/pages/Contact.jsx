import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "../components/common/Icons";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";
import { contactMethods, contactSupportTopics } from "../data/siteContent";
import { submitContactForm } from "../services/orderApi";

const iconMap = {
  mail: MailIcon,
  phone: PhoneIcon,
  "map-pin": MapPinIcon,
  clock: ClockIcon,
};

const inquiryOptions = [
  { value: "order-assistance", label: "Order Assistance" },
  { value: "style-guidance", label: "Style Guidance" },
  { value: "brand-partnerships", label: "Brand Partnerships" },
  { value: "general-question", label: "General Question" },
];

const preferredContactOptions = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
];

const initialFormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  topic: "",
  preferredContact: "email",
  orderNumber: "",
  subject: "",
  message: "",
  consent: false,
};

function getTopicLabel(topicValue) {
  return inquiryOptions.find((option) => option.value === topicValue)?.label || "General Question";
}

function validateForm(formData) {
  const errors = {};
  const trimmedFirstName = formData.firstName.trim();
  const trimmedLastName = formData.lastName.trim();
  const trimmedEmail = formData.email.trim();
  const trimmedPhone = formData.phone.trim();
  const trimmedOrderNumber = formData.orderNumber.trim();
  const trimmedSubject = formData.subject.trim();
  const trimmedMessage = formData.message.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^[+0-9()\-\s]{7,}$/;

  if (!trimmedFirstName) {
    errors.firstName = "First name is required.";
  }

  if (!trimmedLastName) {
    errors.lastName = "Last name is required.";
  }

  if (!trimmedEmail) {
    errors.email = "Email address is required.";
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  if (trimmedPhone && !phonePattern.test(trimmedPhone)) {
    errors.phone = "Please enter a valid phone number.";
  }

  if (!formData.topic) {
    errors.topic = "Please choose an inquiry topic.";
  }

  if (formData.preferredContact === "phone" && !trimmedPhone) {
    errors.phone = "Phone number is required when phone is your preferred contact method.";
  }

  if (formData.topic === "order-assistance" && !trimmedOrderNumber) {
    errors.orderNumber = "Order number is required for order assistance requests.";
  }

  if (!trimmedSubject) {
    errors.subject = "Subject is required.";
  } else if (trimmedSubject.length < 4) {
    errors.subject = "Subject should be at least 4 characters.";
  }

  if (!trimmedMessage) {
    errors.message = "Message is required.";
  } else if (trimmedMessage.length < 20) {
    errors.message = "Please add a bit more detail so we can help properly.";
  }

  if (!formData.consent) {
    errors.consent = "Please confirm that we can contact you about this request.";
  }

  return errors;
}

export default function Contact() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmission, setLastSubmission] = useState(null);
  const [submitError, setSubmitError] = useState("");

  const handleChange = (event) => {
    const { name, type, checked, value } = event.target;
    const nextValue = type === "checkbox" ? checked : value;

    setFormData((currentData) => ({
      ...currentData,
      [name]: nextValue,
    }));

    setErrors((currentErrors) => {
      if (!currentErrors[name]) {
        return currentErrors;
      }

      const nextErrors = { ...currentErrors };
      delete nextErrors[name];
      return nextErrors;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast("Please fix the highlighted fields and try again.", "error");
      return;
    }

    setSubmitError("");
    setIsSubmitting(true);

    const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();
    const topicLabel = getTopicLabel(formData.topic);

    try {
      const response = await submitContactForm({
        fullName,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        topic: formData.topic,
        topicLabel,
        preferredContact: formData.preferredContact,
        orderNumber: formData.orderNumber.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });

      setLastSubmission({
        fullName,
        topicLabel,
        requestReference: response?.requestReference || `SP-${Date.now().toString().slice(-6)}`,
        preferredContact: formData.preferredContact,
      });
      setFormData(initialFormState);
      setErrors({});
      showToast(`Thanks ${fullName}, your message has been sent.`, "success");
    } catch (error) {
      const message = error.message || "Could not send your message right now.";
      setSubmitError(message);
      showToast(message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFieldClassName = (fieldName) =>
    `input-field ${
      errors[fieldName] ? "border-red-300 focus:border-red-400 focus:ring-red-100" : ""
    }`;

  return (
    <div className="pb-16">
      {/* <section className="section-space pb-10 sm:pb-12">
        <div className="content-shell">
          <div className="premium-card overflow-hidden border-white/70 bg-[radial-gradient(circle_at_top_left,rgba(73,191,208,0.18),transparent_34%),radial-gradient(circle_at_80%_20%,rgba(17,56,71,0.16),transparent_28%),linear-gradient(135deg,rgba(255,250,244,0.98),rgba(248,239,228,0.94))]">
            <div className="grid gap-10 px-6 py-10 sm:px-8 sm:py-12 lg:grid-cols-[1.15fr_0.85fr] lg:px-12">
              <div className="max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
                  Contact
                </p>
                <h1 className="mt-4 text-5xl font-semibold leading-tight text-ink sm:text-6xl">
                  Start a conversation with the Shopper team.
                </h1>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-stone-600 sm:text-base">
                  Reach out for order support, curated product guidance, or premium partnership
                  opportunities. This dedicated page now includes a complete contact form with the
                  fields people usually need.
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    to="/shop"
                    className="pill-button bg-ink text-pearl hover:bg-[#f2a317]"
                  >
                    Explore Products
                  </Link>
                  <Link
                    to="/blog"
                    className="pill-button border border-stone-300 bg-white text-ink hover:border-[#f2a317] hover:text-[#f2a317]"
                  >
                    Read The Journal
                  </Link>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                <div className="glass-panel p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-bronze">
                    Reply Time
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-ink">Under 24 hours</p>
                  <p className="mt-2 text-sm leading-7 text-stone-500">
                    Most messages receive a response the same business day.
                  </p>
                </div>
                <div className="glass-panel p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-bronze">
                    Coverage
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-ink">6 days a week</p>
                  <p className="mt-2 text-sm leading-7 text-stone-500">
                    Support for orders, products, and premium shopping requests.
                  </p>
                </div>
                <div className="glass-panel p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-bronze">
                    Concierge Feel
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-ink">1:1 guidance</p>
                  <p className="mt-2 text-sm leading-7 text-stone-500">
                    A cleaner, more personal support flow for a premium storefront.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section> */}

      <section className="section-space pt-10">
        <div className="content-shell">
          <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            {/* <div className="space-y-6">
              <div className="glass-panel p-6 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
                  Reach Us
                </p>
                <h2 className="mt-3 text-4xl font-semibold text-ink">
                  Choose the contact method that fits your question.
                </h2>
                <p className="mt-4 text-sm leading-7 text-stone-600">
                  Whether you prefer email, phone, or a quick studio visit, every touchpoint is
                  set up to feel direct, warm, and easy to use.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                {contactMethods.map((item) => {
                  const Icon = iconMap[item.icon] || MailIcon;
                  const card = (
                    <div className="premium-card h-full p-6">
                      <div className="inline-flex rounded-2xl bg-[#113847] p-3 text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.32em] text-bronze">
                        {item.label}
                      </p>
                      <p className="mt-3 text-2xl font-semibold leading-tight text-ink">
                        {item.value}
                      </p>
                      <p className="mt-3 text-sm leading-7 text-stone-500">{item.description}</p>
                    </div>
                  );

                  return item.href ? (
                    <a key={item.label} href={item.href} className="block">
                      {card}
                    </a>
                  ) : (
                    <div key={item.label}>{card}</div>
                  );
                })}
              </div>
            </div> */}

            <div className="premium-card p-6 sm:p-8 ">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
                Contact Form
              </p>
              <h2 className="mt-3 text-4xl font-semibold text-ink">{t("contactFormTitle", "Tell us what you need.")}</h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-600">
                Add your details below and the team can respond with the right context from the
                first reply.
              </p>

              {submitError ? (
                <div className="mt-6 rounded-[24px] border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
                  {submitError}
                </div>
              ) : null}

              {lastSubmission ? (
                <div className="mt-6 rounded-[24px] border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-800">
                  <p className="font-semibold">
                    Request received for {lastSubmission.fullName}.
                  </p>
                  <p className="mt-2 leading-7">
                    Reference: {lastSubmission.requestReference}. Topic: {lastSubmission.topicLabel}.
                    Preferred contact: {lastSubmission.preferredContact}.
                  </p>
                </div>
              ) : null}

              <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-ink">
                      First name
                    </span>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      className={getFieldClassName("firstName")}
                      placeholder="First name"
                    />
                    {errors.firstName ? (
                      <p className="mt-2 text-sm text-red-600">{errors.firstName}</p>
                    ) : null}
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-ink">{t("lastName", "Last name")}</span>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      className={getFieldClassName("lastName")}
                      placeholder="Last name"
                    />
                    {errors.lastName ? (
                      <p className="mt-2 text-sm text-red-600">{errors.lastName}</p>
                    ) : null}
                  </label>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-ink">
                      Email address
                    </span>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={getFieldClassName("email")}
                      placeholder="you@example.com"
                    />
                    {errors.email ? (
                      <p className="mt-2 text-sm text-red-600">{errors.email}</p>
                    ) : null}
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-ink">
                      Phone number
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={getFieldClassName("phone")}
                      placeholder="+1 (800) 555-0199"
                    />
                    {errors.phone ? (
                      <p className="mt-2 text-sm text-red-600">{errors.phone}</p>
                    ) : null}
                  </label>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-ink">
                      Inquiry topic
                    </span>
                    <select
                      name="topic"
                      value={formData.topic}
                      onChange={handleChange}
                      className={getFieldClassName("topic")}
                    >
                      <option value="">{t("selectTopic", "Select a topic")}</option>
                      {inquiryOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {errors.topic ? (
                      <p className="mt-2 text-sm text-red-600">{errors.topic}</p>
                    ) : null}
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-ink">
                      Preferred contact
                    </span>
                    <select
                      name="preferredContact"
                      value={formData.preferredContact}
                      onChange={handleChange}
                      className="input-field"
                    >
                      {preferredContactOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-ink">
                    Order number
                  </span>
                  <input
                    type="text"
                    name="orderNumber"
                    value={formData.orderNumber}
                    onChange={handleChange}
                    className={getFieldClassName("orderNumber")}
                    placeholder="Required for order assistance"
                  />
                  {errors.orderNumber ? (
                    <p className="mt-2 text-sm text-red-600">{errors.orderNumber}</p>
                  ) : (
                    <p className="mt-2 text-sm text-stone-500">
                      If your question is about an order, include the order number here.
                    </p>
                  )}
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-ink">{t("subject", "Subject")}</span>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className={getFieldClassName("subject")}
                    placeholder="How can we help?"
                  />
                  {errors.subject ? (
                    <p className="mt-2 text-sm text-red-600">{errors.subject}</p>
                  ) : null}
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-ink">{t("message", "Message")}</span>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows="6"
                    className={`${getFieldClassName("message")} min-h-[170px] resize-y`}
                    placeholder="Share your request, order details, or anything we should know."
                  />
                  {errors.message ? (
                    <p className="mt-2 text-sm text-red-600">{errors.message}</p>
                  ) : (
                    <p className="mt-2 text-sm text-stone-500">
                      The more detail you add, the faster we can help.
                    </p>
                  )}
                </label>

                <label className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-pearl/60 px-4 py-4">
                  <input
                    type="checkbox"
                    name="consent"
                    checked={formData.consent}
                    onChange={handleChange}
                    className="mt-1 h-4 w-4 rounded border-stone-300 text-ink focus:ring-bronze"
                  />
                  <span className="text-sm leading-7 text-stone-600">
                    I agree that Shopper can contact me about this request using my provided
                    details.
                  </span>
                </label>
                {errors.consent ? (
                  <p className="-mt-2 text-sm text-red-600">{errors.consent}</p>
                ) : null}

                <div className="flex flex-col gap-4 border-t border-stone-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-xl text-sm leading-7 text-stone-500">
                    Prefer direct support? Use the email or phone cards alongside this form for a
                    faster path.
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`pill-button w-full bg-ink text-pearl hover:bg-[#f2a317] sm:w-auto ${
                      isSubmitting ? "cursor-not-allowed opacity-70 hover:bg-ink" : ""
                    }`}
                  >
                    {isSubmitting ? "Sending..." : "Send Message"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space pt-0">
        <div className="content-shell">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
              Support Areas
            </p>
            <h2 className="mt-3 text-4xl font-semibold text-ink">
              A dedicated page for every kind of customer question.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {contactSupportTopics.map((topic) => (
              <article key={topic.title} className="premium-card p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-bronze">
                  Shopper Care
                </p>
                <h3 className="mt-4 text-3xl font-semibold text-ink">{topic.title}</h3>
                <p className="mt-4 text-sm leading-7 text-stone-500">{topic.description}</p>
                <Link
                  to="/shop"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink transition hover:text-bronze"
                >
                  Browse collection
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

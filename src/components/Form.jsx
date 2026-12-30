import React, { useState } from "react";
import { sendEmail } from "../../api/api";

export default function Form() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // hidden field that catches bots
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!email) {
      setErrorMessage("Email is required.");
      return;
    }

    try {
      await sendEmail(name, email, message, website);

      setSuccessMessage("Thank you! Your request was sent. We'll reply by email soon.");
      setErrorMessage("");
      setName("");
      setEmail("");
      setMessage("");
    } catch (error) {
      console.error("Error sending email:", error.response?.data || error.message);
      setErrorMessage(
        error.response?.status === 429
          ? "Too many attempts. Please wait a minute and try again."
          : error.response?.status === 400 && error.response.data?.error
          ? error.response.data.error
          : "Sorry, that didn't send. Please email sibeautybar@yahoo.com instead."
      );
      setSuccessMessage("");
    }
  };

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="max-w-lg mx-auto p-4 bg-white rounded-lg shadow-md"
      >
        <div className="mb-4">
          <label htmlFor="booking-name" className="block text-sm font-medium mb-1">Name:</label>
          <input
            id="booking-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="booking-email" className="block text-sm font-medium mb-1">Email:</label>
          <input
            id="booking-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="booking-message" className="block text-sm font-medium mb-1">Message:</label>
          <textarea
            id="booking-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            rows="5"
            placeholder="Which service would you like, what date, and where?"
            className="w-full px-3 py-2 border border-gray-300 rounded"
          ></textarea>
        </div>

        <div className="hidden" aria-hidden="true">
          <label>
            Leave this empty
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </label>
        </div>

        <button
          type="submit"
          className="w-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded hover:bg-indigo-700"
        >
          Submit
        </button>
      </form>

      {successMessage && (
        <p className="text-green-500 mt-2">{successMessage}</p>
      )}
      {errorMessage && (
        <p className="text-red-500 mt-2">{errorMessage}</p>
      )}
    </div>
  );
}

import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { login, register, forgotPassword, resendVerification } from "../../api/api";

const LoginPage = ({ onLoginSuccess }) => {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const location = useLocation();
  const [successMessage, setSuccessMessage] = useState(location.state?.message || "");
  const [needsVerification, setNeedsVerification] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLogin, setIsLogin] = useState(true);

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNeedsVerification(false);

    try {
      if (isLogin) {
        // ---------- LOGIN ----------
        const response = await login(loginId, password);

        onLoginSuccess({
          username: response.data.username,
          email: response.data.email,
        });

        setErrorMessage("");
        navigate("/");
      } else {
        // ---------- SIGN-UP ----------
        if (password !== confirmPassword) {
          setErrorMessage("Passwords do not match.");
          return;
        }
        if (loginId.length > 12) {
          setErrorMessage("Username must be at less than 12 characters long.");
          return;
        } else if (loginId.length < 4) {
          setErrorMessage("Username must be at least 4 characters long.");
          return;
        }

        // Send full payload expected by backend
        const response = await register({
          firstName,
          lastName,
          username: loginId,
          password,
          email,
        });

        setSuccessMessage(response.data);
        setPassword("");
        setConfirmPassword("");
        setErrorMessage("");
        setIsLogin(true);
      }
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);
      setSuccessMessage("");
      if (error.response?.data?.code === "EMAIL_NOT_VERIFIED") {
        setErrorMessage(error.response.data.message);
        setNeedsVerification(true);
      } else if (error.response) {
        setErrorMessage(error.response.data || "Login failed.");
      } else if (error.request) {
        setErrorMessage("Server did not respond. Check backend.");
      } else {
        setErrorMessage("Unexpected error occurred.");
      }
    }
  };

  const handleForgotPassword = async () => {
    const userEmail = prompt("Please enter your email address:");
    if (!userEmail) {
      setErrorMessage("Email is required for password reset.");
      return;
    }
    try {
      await forgotPassword(userEmail);
      setSuccessMessage("If an account uses that email, a reset link is on its way.");
      setErrorMessage("");
    } catch (error) {
      console.error("Forgot password error:", error.response?.data);
      setErrorMessage(error.response?.data || "An error occurred.");
      setSuccessMessage("");
    }
  };

  const handleResend = async () => {
    try {
      const response = await resendVerification(loginId);
      setSuccessMessage(response.data);
      setErrorMessage("");
      setNeedsVerification(false);
    } catch (error) {
      setErrorMessage(error.response?.data || "Server did not respond. Please try again.");
    }
  };

  const toggleForm = () => {
    setNeedsVerification(false);
    setIsLogin(!isLogin);
    setErrorMessage("");
    setSuccessMessage("");
    setLoginId("");
    setPassword("");
    setFirstName("");
    setLastName("");
    setEmail("");
    setConfirmPassword("");
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-lg rounded-lg">
        <h2 className="text-2xl font-bold text-center text-gray-900">
          {isLogin ? "Login" : "Sign Up"}
        </h2>

        {successMessage && <p className="text-green-500">{successMessage}</p>}
        {errorMessage && <p className="text-red-500">{errorMessage}</p>}
        {needsVerification && (
          <button type="button" onClick={handleResend} className="text-blue-600 hover:underline">
            Send me a new link
          </button>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium text-gray-700"
                >
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3 py-2 mt-1 border rounded-md"
                />
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="block text-sm font-medium text-gray-700"
                >
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3 py-2 mt-1 border rounded-md"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 mt-1 border rounded-md"
                />
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="loginId"
              className="block text-sm font-medium text-gray-700"
            >
              {isLogin ? "Username or Email" : "Username"}
            </label>
            <input
              id="loginId"
              type="text"
              required
              value={loginId}
              minLength={isLogin ? undefined : 4}
              maxLength={isLogin ? undefined : 12}
              onChange={(e) => setLoginId(e.target.value)}
              className="w-full px-3 py-2 mt-1 border rounded-md"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              {isLogin ? "Password" : "Password (at least 8 characters)"}
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={isLogin ? undefined : 8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 mt-1 border rounded-md"
            />
          </div>

          {!isLogin && (
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-700"
              >
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 mt-1 border rounded-md"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2 mt-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {isLogin ? "Login" : "Sign Up"}
          </button>
        </form>

        {isLogin && (
          <p
            onClick={handleForgotPassword}
            className="text-blue-600 cursor-pointer mt-3 text-center"
          >
            Forgot password?
          </p>
        )}

        <p className="mt-4 text-center">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={toggleForm}
            className="text-blue-600 hover:underline"
          >
            {isLogin ? "Sign up" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;

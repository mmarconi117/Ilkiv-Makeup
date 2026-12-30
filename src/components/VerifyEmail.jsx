import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { verifyEmail } from '../../api/api';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const started = useRef(false);
  const [errorMessage, setErrorMessage] = useState(token ? '' : 'This link is incomplete.');

  useEffect(() => {
    // The link only works once, so never send it twice
    if (!token || started.current) return;
    started.current = true;

    verifyEmail(token)
      .then((response) => {
        navigate('/login', { replace: true, state: { message: response.data } });
      })
      .catch((error) => {
        setErrorMessage(
          error.response?.data || "We couldn't reach the server. Please try the link again in a minute."
        );
      });
  }, [token, navigate]);

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-lg rounded-lg text-center">
        <h2 className="text-2xl font-bold text-gray-900">Verify your email</h2>
        {errorMessage ? (
          <>
            <p className="text-red-500">{errorMessage}</p>
            <p>
              Already verified? <Link to="/login" className="text-blue-600 underline">Log in</Link>.
              If not, logging in will let you send a new link.
            </p>
          </>
        ) : (
          <p>Checking your link...</p>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;

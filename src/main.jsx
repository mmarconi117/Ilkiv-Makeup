import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider, useDispatch } from 'react-redux';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './store';
import '@fontsource/gilda-display/latin.css';
import '@fontsource-variable/figtree';
import './components/styles/styles.css';
import App from './App.jsx';
import ResetPassword from './components/ResetPassword.jsx';
import VerifyEmail from './components/VerifyEmail.jsx';
import LoginPage from './components/LoginPage.jsx';
import { loginSuccess } from './actions/loginAction';
import { ACCOUNTS_ENABLED } from '../api/api';

const LoginPageWrapper = () => {
  const dispatch = useDispatch();

  const handleLoginSuccess = (userData) => {
    dispatch(loginSuccess(userData));
  };

  return <LoginPage onLoginSuccess={handleLoginSuccess} />;
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <Router>
          <Routes>
            <Route path="/" element={<App />} />
            {ACCOUNTS_ENABLED && (
              <>
                <Route path="/login" element={<LoginPageWrapper />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route path="/reset-password" element={<ResetPassword />} />
              </>
            )}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </PersistGate>
    </Provider>
  </React.StrictMode>
);

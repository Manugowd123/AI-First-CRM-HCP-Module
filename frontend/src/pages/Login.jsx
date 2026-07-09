import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Container } from '@mui/material';
import { useDispatch } from 'react-redux';
import { login } from '../redux/slices/authSlice';
import { useNavigate } from 'react-router-dom';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+\-=\\?]/;

const isValidEmail = (value) => EMAIL_REGEX.test(value);

const isValidPassword = (value) => {
  if (value.length < 8 || value.length > 20) return false;
  if (!/[A-Z]/.test(value)) return false;
  if (!/[a-z]/.test(value)) return false;
  if (!/[0-9]/.test(value)) return false;
  if (!SPECIAL_CHAR_REGEX.test(value)) return false;
  return true;
};

const PASSWORD_ERROR_MESSAGE = (
  <>
    Password must contain:
    <br />
    • Minimum 8 characters
    <br />
    • One uppercase letter
    <br />
    • One lowercase letter
    <br />
    • One number
    <br />• One special character
  </>
);

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const emailValid = isValidEmail(email);
  const passwordValid = isValidPassword(password);
  const showEmailError = emailTouched && !emailValid;
  const showPasswordError = passwordTouched && !passwordValid;

  const handleLogin = (e) => {
    e.preventDefault();
    if (!emailValid || !passwordValid) return;
    dispatch(login({ email, role: 'rep' }));
    navigate('/');
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper elevation={3} sx={{ p: 4, width: '100%', borderRadius: 2 }}>
          <Typography component="h1" variant="h5" align="center" gutterBottom fontWeight="bold" color="primary">
            AI-First CRM
          </Typography>
          <Typography variant="body2" align="center" color="textSecondary" mb={3}>
            Sign in to access your HCP Module
          </Typography>
          <Box component="form" onSubmit={handleLogin} sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setEmailTouched(true)}
              error={showEmailError}
              helperText={showEmailError ? 'Please enter a valid email address.' : ' '}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setPasswordTouched(true)}
              error={showPasswordError}
              helperText={showPasswordError ? PASSWORD_ERROR_MESSAGE : ' '}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={!emailValid || !passwordValid}
              sx={{ mt: 3, mb: 2, py: 1.5, fontWeight: 'bold' }}
            >
              Sign In
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Login;

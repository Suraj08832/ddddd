import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  TextField,
  Box,
  Typography,
  Divider,
  IconButton,
  Alert
} from '@mui/material';
import { Google as GoogleIcon, GitHub as GitHubIcon, Email as EmailIcon, Close as CloseIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

interface LoginDialogProps {
  open: boolean;
  onClose: () => void;
}

export const LoginDialog: React.FC<LoginDialogProps> = ({ open, onClose }) => {
  const { signInWithGoogle, signInWithGitHub, signInWithEmail, signUpWithEmail } = useAuth();
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      onClose();
    } catch (err) {
      console.error('Google sign-in error:', err);
      setError('Failed to sign in with Google. Please try again.');
    }
  };

  const handleGitHubSignIn = async () => {
    try {
      await signInWithGitHub();
      onClose();
    } catch (err) {
      console.error('GitHub sign-in error:', err);
      setError('Failed to sign in with GitHub. Please try again.');
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isSignUp) {
        await signUpWithEmail(email, password);
        setError('Check your email to confirm your account!');
      } else {
        await signInWithEmail(email, password);
        onClose();
      }
    } catch (err: any) {
      console.error('Email auth error:', err);
      setError(err.message || 'Authentication failed. Please check your credentials.');
    }
  };

  const resetForm = () => {
    setShowEmailForm(false);
    setIsSignUp(false);
    setEmail('');
    setPassword('');
    setError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h5">Sign In to CollabStudy</Typography>
          <IconButton onClick={handleClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity={error.includes('Check your email') ? 'success' : 'error'} sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {!showEmailForm ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, py: 2 }}>
            <Button
              variant="outlined"
              size="large"
              startIcon={<GoogleIcon />}
              onClick={handleGoogleSignIn}
              fullWidth
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                py: 1.5,
                borderColor: '#4285F4',
                color: '#4285F4',
                '&:hover': {
                  borderColor: '#357ae8',
                  backgroundColor: 'rgba(66, 133, 244, 0.04)'
                }
              }}
            >
              Continue with Google
            </Button>

            <Button
              variant="outlined"
              size="large"
              startIcon={<GitHubIcon />}
              onClick={handleGitHubSignIn}
              fullWidth
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                py: 1.5,
                borderColor: '#24292e',
                color: '#24292e',
                '&:hover': {
                  borderColor: '#1b1f23',
                  backgroundColor: 'rgba(36, 41, 46, 0.04)'
                }
              }}
            >
              Continue with GitHub
            </Button>

            <Divider sx={{ my: 1 }}>
              <Typography variant="body2" color="text.secondary">
                OR
              </Typography>
            </Divider>

            <Button
              variant="outlined"
              size="large"
              startIcon={<EmailIcon />}
              onClick={() => setShowEmailForm(true)}
              fullWidth
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                py: 1.5
              }}
            >
              Continue with Email
            </Button>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleEmailSubmit} sx={{ py: 2 }}>
            <Typography variant="h6" gutterBottom>
              {isSignUp ? 'Create Account' : 'Sign In with Email'}
            </Typography>
            
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              margin="normal"
              autoComplete="email"
            />
            
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              margin="normal"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              helperText={isSignUp ? 'Password must be at least 6 characters' : ''}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              sx={{ mt: 2, mb: 1 }}
            >
              {isSignUp ? 'Sign Up' : 'Sign In'}
            </Button>

            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Button
                variant="text"
                onClick={() => setIsSignUp(!isSignUp)}
                sx={{ textTransform: 'none' }}
              >
                {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
              </Button>
            </Box>

            <Button
              variant="text"
              onClick={resetForm}
              fullWidth
              sx={{ mt: 1, textTransform: 'none' }}
            >
              ← Back to other options
            </Button>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

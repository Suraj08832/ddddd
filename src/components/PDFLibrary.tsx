import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
} from '@mui/material';
import { Upload, Delete, Visibility, CloudUpload, Google } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  createdTime: string;
  webViewLink?: string;
  thumbnailLink?: string;
}

export const PDFLibrary: React.FC = () => {
  const { user, getProviderToken, signInWithGoogle } = useAuth();
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState<DriveFile | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const hasGoogleToken = !!getProviderToken();

  useEffect(() => {
    if (user && hasGoogleToken) {
      fetchFiles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, hasGoogleToken]);

  const fetchFiles = async () => {
    setLoading(true);
    setError('');
    try {
      const token = getProviderToken();
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch('/api/drive/files', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch files');
      }

      const data = await response.json();
      setFiles(data.files || []);
    } catch (err: any) {
      console.error('Error fetching files:', err);
      setError(err.message || 'Failed to load files');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const token = getProviderToken();
      if (!token) {
        setUploading(false);
        return;
      }

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/drive/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload file');
      }

      await fetchFiles();
      setError('');
    } catch (err: any) {
      console.error('Error uploading file:', err);
      setError(err.message || 'Failed to upload file');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!window.confirm('Are you sure you want to delete this file?')) {
      return;
    }

    try {
      const token = getProviderToken();
      if (!token) {
        return;
      }

      const response = await fetch(`/api/drive/files/${fileId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete file');
      }

      await fetchFiles();
    } catch (err: any) {
      console.error('Error deleting file:', err);
      setError(err.message || 'Failed to delete file');
    }
  };

  const handlePreview = (file: DriveFile) => {
    setSelectedFile(file);
    setPreviewOpen(true);
  };

  const handleClosePreview = () => {
    setPreviewOpen(false);
    setSelectedFile(null);
  };

  if (!user) {
    return (
      <Box p={3} textAlign="center">
        <Typography variant="h5" gutterBottom>
          Please sign in to access your PDF library
        </Typography>
      </Box>
    );
  }

  if (!hasGoogleToken) {
    return (
      <Box p={3}>
        <Paper elevation={2} sx={{ p: 4, textAlign: 'center', maxWidth: 600, mx: 'auto', mt: 4 }}>
          <Google sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            Connect Google Drive
          </Typography>
          <Typography variant="body1" color="textSecondary" paragraph>
            The PDF Library feature requires access to your Google Drive to store and manage your study materials.
            Please sign in with your Google account to enable this feature.
          </Typography>
          <Typography variant="body2" color="textSecondary" paragraph sx={{ mb: 3 }}>
            Your files will be stored in your own Google Drive, ensuring complete privacy and ownership.
          </Typography>
          <Button
            variant="contained"
            size="large"
            startIcon={<Google />}
            onClick={async () => {
              try {
                await signInWithGoogle();
              } catch (error) {
                console.error('Google sign-in error:', error);
                setError('Failed to connect Google Drive. Please try again.');
              }
            }}
            sx={{
              backgroundColor: '#4285F4',
              '&:hover': {
                backgroundColor: '#357ae8'
              }
            }}
          >
            Connect Google Drive
          </Button>
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </Paper>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">My PDF Library</Typography>
        <Button
          variant="contained"
          component="label"
          startIcon={uploading ? <CircularProgress size={20} /> : <CloudUpload />}
          disabled={uploading}
        >
          {uploading ? 'Uploading...' : 'Upload PDF'}
          <input
            type="file"
            accept="application/pdf"
            hidden
            onChange={handleFileUpload}
            disabled={uploading}
          />
        </Button>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" p={5}>
          <CircularProgress />
        </Box>
      ) : files.length === 0 ? (
        <Box textAlign="center" p={5}>
          <Upload fontSize="large" color="disabled" />
          <Typography variant="h6" color="textSecondary" mt={2}>
            No PDFs uploaded yet
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Upload your first PDF to get started
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 3 }}>
          {files.map((file) => (
            <Card key={file.id}>
              <CardContent>
                <Typography variant="h6" noWrap title={file.name}>
                  {file.name}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {new Date(file.createdTime).toLocaleDateString()}
                </Typography>
                <Box display="flex" justifyContent="space-around" mt={2}>
                  <IconButton
                    color="primary"
                    onClick={() => handlePreview(file)}
                    title="Preview"
                  >
                    <Visibility />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => handleDeleteFile(file.id)}
                    title="Delete"
                  >
                    <Delete />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <Dialog
        open={previewOpen}
        onClose={handleClosePreview}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          {selectedFile?.name}
        </DialogTitle>
        <DialogContent>
          {selectedFile && (
            <iframe
              src={`https://drive.google.com/file/d/${selectedFile.id}/preview`}
              width="100%"
              height="600px"
              title={selectedFile.name}
              style={{ border: 'none' }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePreview}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

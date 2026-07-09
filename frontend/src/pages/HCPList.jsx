import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  InputAdornment,
  Alert,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useDispatch, useSelector } from 'react-redux';
import { fetchHCPs } from '../redux/slices/hcpSlice';

const HCPList = () => {
  const dispatch = useDispatch();
  const { list, status, error } = useSelector((state) => state.hcp);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchHCPs());
    }
  }, [status, dispatch]);

  const filteredHCPs = (list || []).filter(
    (hcp) =>
      hcp.doctor_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hcp.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" mb={3}>
        Health Care Professionals
      </Typography>
      <TextField
        fullWidth
        variant="outlined"
        placeholder="Search doctors by name or specialization..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 4, bgcolor: 'white', borderRadius: 1 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          },
        }}
      />

      {status === 'failed' && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load HCPs: {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {status === 'loading' ? (
          <Grid size={{ xs: 12 }}>
            <Typography sx={{ ml: 2 }}>Loading HCPs...</Typography>
          </Grid>
        ) : filteredHCPs.length === 0 ? (
          <Grid size={{ xs: 12 }}>
            <Typography sx={{ ml: 2 }}>No healthcare professionals found.</Typography>
          </Grid>
        ) : (
          filteredHCPs.map((hcp) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={hcp.id}>
              <Card
                sx={{
                  borderRadius: 2,
                  transition: '0.3s',
                  '&:hover': { transform: 'translateY(-5px)', boxShadow: 6 },
                }}
              >
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                    {hcp.doctor_name?.charAt(0) || '?'}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight="bold">
                      {hcp.doctor_name}
                    </Typography>
                    <Typography color="textSecondary" variant="body2">
                      {hcp.specialization}
                    </Typography>
                    <Chip label={hcp.hospital} size="small" sx={{ mt: 1, mr: 1 }} />
                    <Typography variant="caption" color="textSecondary" display="block" mt={0.5}>
                      {hcp.city}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>
    </Box>
  );
};

export default HCPList;

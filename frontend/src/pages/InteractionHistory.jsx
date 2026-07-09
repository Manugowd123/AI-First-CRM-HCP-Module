import React, { useState } from 'react';
import { Box, Typography, TextField, Button, Paper } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchHistory } from '../redux/slices/interactionSlice';
import EditIcon from '@mui/icons-material/Edit';

const InteractionHistory = () => {
  const dispatch = useDispatch();
  const { history, status, error } = useSelector((state) => state.interaction);
  const [hcpId, setHcpId] = useState('');

  const handleSearch = () => {
    if (hcpId) {
      dispatch(fetchHistory(hcpId));
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" mb={3}>
        Interaction History
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
        <TextField
          label="Enter HCP ID"
          variant="outlined"
          size="small"
          type="number"
          value={hcpId}
          onChange={(e) => setHcpId(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button variant="contained" onClick={handleSearch} disabled={!hcpId}>
          Search
        </Button>
      </Box>

      {status === 'loading' && <Typography>Loading history...</Typography>}

      {status === 'failed' && (
        <Typography color="error">Failed to load history: {error}</Typography>
      )}

      {status === 'succeeded' && history.length === 0 && (
        <Typography>No interactions found for this HCP.</Typography>
      )}

      {status === 'succeeded' && history.length > 0 && (
        <Paper sx={{ p: 3, borderRadius: 2 }}>
          <Box sx={{ borderLeft: '2px solid #1976d2', ml: 2, pl: 3 }}>
            {history.map((interaction) => (
              <Box key={interaction.id} sx={{ position: 'relative', mb: 4 }}>
                <Box
                  sx={{
                    position: 'absolute',
                    left: -31,
                    top: 0,
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    border: '3px solid white',
                    boxShadow: 1,
                  }}
                />
                <Typography variant="subtitle2" color="primary">
                  {interaction.interaction_date}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    mt: 1,
                  }}
                >
                  <Box>
                    <Typography variant="h6">{interaction.interaction_type}</Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {interaction.summary}
                    </Typography>
                    <Typography variant="caption" display="block" sx={{ mt: 1 }} color="textSecondary">
                      Products: {interaction.products_discussed}
                    </Typography>
                    <Typography variant="caption" display="block" color="textSecondary">
                      Sentiment: {interaction.sentiment}
                    </Typography>
                  </Box>
                  <Button startIcon={<EditIcon />} size="small">
                    Edit
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default InteractionHistory;

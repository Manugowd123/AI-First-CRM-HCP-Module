import React, { useState } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  TextField,
  Button,
  Paper,
  Grid,
  MenuItem,
  Divider,
  Alert,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { sendChatMessage, addMessage, clearChat } from '../redux/slices/chatSlice';
import { saveInteraction } from '../redux/slices/interactionSlice';
import SendIcon from '@mui/icons-material/Send';
import SaveIcon from '@mui/icons-material/Save';

const LogInteraction = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    hcp_id: '',
    interaction_date: '',
    interaction_type: 'In-person',
    products_discussed: '',
    summary: '',
    action_items: '',
    sentiment: 'Positive',
    follow_up_date: '',
  });

  const [chatInput, setChatInput] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const { messages, extractedData, status: chatStatus, error: chatError } = useSelector(
    (state) => state.chat
  );
  const { status: saveStatus } = useSelector((state) => state.interaction);

  const handleTabChange = (_event, newIndex) => setTabIndex(newIndex);

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSaveForm = async (e) => {
    e.preventDefault();
    setSaveMessage('');
    setSaveError('');

    const payload = {
      ...formData,
      hcp_id: parseInt(formData.hcp_id, 10),
      follow_up_date: formData.follow_up_date || null,
    };

    try {
      await dispatch(saveInteraction(payload)).unwrap();
      setSaveMessage('Interaction saved successfully.');
      setFormData({
        hcp_id: '',
        interaction_date: '',
        interaction_type: 'In-person',
        products_discussed: '',
        summary: '',
        action_items: '',
        sentiment: 'Positive',
        follow_up_date: '',
      });
    } catch (err) {
      setSaveError(typeof err === 'string' ? err : err?.message || 'Failed to save interaction.');
    }
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const hcpId = formData.hcp_id ? parseInt(formData.hcp_id, 10) : 1;
    dispatch(addMessage({ sender: 'user', text: chatInput }));
    dispatch(sendChatMessage({ message: chatInput, hcp_id: hcpId }));
    setChatInput('');
  };

  const handleSaveExtracted = async () => {
    if (!extractedData) return;

    setSaveMessage('');
    setSaveError('');

    try {
      await dispatch(saveInteraction(extractedData)).unwrap();
      setSaveMessage('Extracted interaction saved successfully.');
      dispatch(clearChat());
    } catch (err) {
      setSaveError(typeof err === 'string' ? err : err?.message || 'Failed to save extracted data.');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" mb={3}>
        Log Interaction
      </Typography>

      {saveMessage && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {saveMessage}
        </Alert>
      )}
      {saveError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {saveError}
        </Alert>
      )}

      <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Tabs
          value={tabIndex}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#fff' }}
        >
          <Tab label="Structured Form" />
          <Tab label="AI Chat" />
        </Tabs>

        {tabIndex === 0 && (
          <Box component="form" onSubmit={handleSaveForm} sx={{ p: 4 }}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="HCP ID"
                  name="hcp_id"
                  type="number"
                  value={formData.hcp_id}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Date"
                  type="date"
                  name="interaction_date"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={formData.interaction_date}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  select
                  label="Type"
                  name="interaction_type"
                  value={formData.interaction_type}
                  onChange={handleFormChange}
                >
                  <MenuItem value="In-person">In-person</MenuItem>
                  <MenuItem value="Virtual">Virtual</MenuItem>
                  <MenuItem value="Phone">Phone</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  select
                  label="Sentiment"
                  name="sentiment"
                  value={formData.sentiment}
                  onChange={handleFormChange}
                >
                  <MenuItem value="Positive">Positive</MenuItem>
                  <MenuItem value="Neutral">Neutral</MenuItem>
                  <MenuItem value="Negative">Negative</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Products Discussed"
                  name="products_discussed"
                  value={formData.products_discussed}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  required
                  label="Summary"
                  name="summary"
                  value={formData.summary}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Action Items"
                  name="action_items"
                  value={formData.action_items}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Follow-up Date"
                  type="date"
                  name="follow_up_date"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={formData.follow_up_date}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Button
                  variant="contained"
                  type="submit"
                  startIcon={<SaveIcon />}
                  size="large"
                  disabled={saveStatus === 'loading'}
                >
                  {saveStatus === 'loading' ? 'Saving...' : 'Save Interaction'}
                </Button>
              </Grid>
            </Grid>
          </Box>
        )}

        {tabIndex === 1 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '60vh' }}>
            <Box sx={{ flexGrow: 1, p: 3, overflowY: 'auto', bgcolor: '#f8f9fa' }}>
              {messages.length === 0 && (
                <Typography color="textSecondary" sx={{ ml: 2 }}>
                  Start a conversation to log an interaction with AI assistance.
                </Typography>
              )}
              {messages.map((msg, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                    mb: 2,
                  }}
                >
                  <Paper
                    sx={{
                      p: 2,
                      maxWidth: '70%',
                      bgcolor: msg.sender === 'user' ? 'primary.main' : 'white',
                      color: msg.sender === 'user' ? 'white' : 'text.primary',
                      borderRadius: 2,
                    }}
                  >
                    <Typography variant="body1">{msg.text}</Typography>
                  </Paper>
                </Box>
              ))}
              {chatStatus === 'loading' && (
                <Typography color="textSecondary" sx={{ ml: 2 }}>
                  AI is typing...
                </Typography>
              )}
              {chatError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {chatError}
                </Alert>
              )}
            </Box>

            {extractedData && (
              <Box sx={{ p: 2, borderTop: '1px solid #eee', bgcolor: '#e3f2fd' }}>
                <Typography variant="subtitle2" color="primary" gutterBottom>
                  Extracted Data Ready to Save:
                </Typography>
                <Typography variant="body2">{JSON.stringify(extractedData)}</Typography>
                <Button variant="contained" size="small" sx={{ mt: 1 }} onClick={handleSaveExtracted}>
                  Save Extracted Data
                </Button>
              </Box>
            )}

            <Divider />
            <Box component="form" onSubmit={handleSendChat} sx={{ p: 2, display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                placeholder="Type your meeting summary here... (e.g. 'I met Dr. Smith today, we discussed Product X. He was very positive. Follow up next week.')"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                variant="outlined"
                size="small"
                disabled={chatStatus === 'loading'}
              />
              <Button
                type="submit"
                variant="contained"
                color="primary"
                endIcon={<SendIcon />}
                disabled={chatStatus === 'loading' || !chatInput.trim()}
              >
                Send
              </Button>
            </Box>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default LogInteraction;

import React, { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Box, Typography, Chip, IconButton, TextField, Button, CircularProgress
} from '@mui/material';
import { ChevronRight, Close } from '@mui/icons-material';
import { statusOptions, getStatusColor } from '../utils/constants';

const StatusChangeDialog = ({ open, onClose, currentStatus, newStatus, onSubmit, recordId,row }) => {
  const [remarks, setRemarks] = useState('');
  const [pnrCode, setPnrCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
 console.log("row in status change dialog",row);
 
 
  // ✅ Sync remarks and pnrCode when row changes
  useEffect(() => {
    if (row) {
      setRemarks(row.remarks || row.Remarks ||'');
      setPnrCode(row.cnfCode || '');
    }
  }, [row, open]); // reset whenever dialog opens with a new row

  const handleSubmit = async () => {
    if (!remarks.trim()) {
      setError('Remarks are required to change status');
      return;
    }
     if (newStatus === 'COMPLETED' && !pnrCode.trim()) {
    alert('PNR Code is required when status is COMPLETED');
    return;
  }

    setLoading(true);
    try {
      await onSubmit(remarks.trim(), pnrCode.trim());
      setRemarks('');
      setError('');
      onClose();
    } catch {
      setError('Failed to update status. Please try again.');
    } finally {
      setLoading(false);
      // setError('');
    }
  };

  const getCurrentStatusLabel = () => statusOptions.find(opt => opt.value === currentStatus)?.label || currentStatus;
  const getNewStatusLabel = () => statusOptions.find(opt => opt.value === newStatus)?.label || newStatus;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box>
          <Typography variant="h6">Change Status</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Record ID: {row.id}</Typography>
        </Box>
        <IconButton onClick={onClose} size="small" disabled={loading}><Close /></IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1, mb: 3 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">Current Status</Typography>
            <Box sx={{ mt: 0.5 }}>
              <Chip label={getCurrentStatusLabel()} color={getStatusColor(currentStatus)} size="small" variant="outlined" />
            </Box>
          </Box>

          <ChevronRight sx={{ color: 'text.secondary' }} />

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">New Status</Typography>
            <Box sx={{ mt: 0.5 }}>
              <Chip label={getNewStatusLabel()} color={getStatusColor(newStatus)} size="small" variant="filled" />
            </Box>
          </Box>
        </Box>

        <TextField
          autoFocus
          fullWidth
          multiline
          rows={4}
          label="Remarks *"
          placeholder="Please enter remarks for this status change..."
          value={remarks}
          onChange={e => {
            setRemarks(e.target.value);
            if (error) setError('');
          }}
          error={!!error}
          helperText={error || 'Remarks are mandatory for status changes'}
          variant="outlined"
          disabled={loading}
        />
        { newStatus === 'COMPLETED' && (
<TextField
          fullWidth
          sx={{ mt: 3 }}
          label="PNR Code "
          placeholder="Enter PNR code "
          value={pnrCode}
          onChange={e => setPnrCode(e.target.value)}
          variant="outlined"
          disabled={loading}
        />
        )


        }
        

      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose} color="inherit" variant="outlined" disabled={loading}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" startIcon={loading ? <CircularProgress size={20} /> : null} disabled={!remarks.trim() || loading}>
          {loading ? 'Updating...' : 'Update Status'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default StatusChangeDialog;

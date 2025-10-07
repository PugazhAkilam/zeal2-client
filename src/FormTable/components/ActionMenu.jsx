import React, { useState } from 'react';
import {
  IconButton, Menu, MenuItem, ListItemIcon, ListItemText, MenuList, Divider, Typography,
  Dialog,
  DialogContent,Button,Box
} from '@mui/material';
import {
  MoreVert, Edit, ChangeCircle, TrackChanges, ChevronRight, Circle
} from '@mui/icons-material';
import StatusChangeDialog from './StatusChangeDialog';
import { statusOptions, getStatusColor } from '../utils/constants';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { TrackQueryStatus } from '../../service/bookingService';
import DialogTitle from '@mui/material/DialogTitle';
//import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import StepContent from '@mui/material/StepContent';
import GppBadIcon from '@mui/icons-material/GppBad';
const ActionMenu = ({ row, tabType, onStatusChange, onTrackQuery}) => {
   const currentStatus = row.bookingStatus;
  console.log("props in action menu",row )
  const { user, loading: authLoading, error: authError } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const [statusAnchorEl, setStatusAnchorEl] = useState(null);
  const [statusDialog, setStatusDialog] = useState({ open: false, currentStatus: '', newStatus: '' });
  const navigate = useNavigate();

  const handleClick = e => setAnchorEl(e.currentTarget);
  const handleClose = () => { setAnchorEl(null); setStatusAnchorEl(null); };

  const handleEdit = (action) => {
      sessionStorage.setItem('returnToLocation', window.location.pathname);
    // alert(action)
    console.log("edit action",action);
    
    // Navigate based on booking type
    if (tabType=== "flight") {
      if(user.userType===2){
        navigate('/admin/flight', { 
          state: { 
            bookingData:row,
            isEditing: true,
            action:action // Pass the action type
          } 
        });
      }else if(user.userType===3){
        navigate('/anchor/flight', { 
          state: { 
            bookingData:row,
            isEditing: true,
              action:action // Pass the action type
          } 
        });
      }
    } else if ((tabType=== "hotel"||(tabType==="package"))) {
      if(user.userType===2){
        navigate('/superadmin/hotel2', { 
          state: { 
            bookingData:row,
            isEditing: true,
          //  sourceType:row.SourceType,
              action:action // Pass the action type
          } 
        });
      }else if(user.userType===3){
        navigate('/superadmin/hotel2', { 
          state: { 
            bookingData:row,
            isEditing: true,
           // sourceType:row.SourceType,
              action:action // Pass the action type
          } 
        });
      }
    }  else if (tabType=== "visa") {
      if(user.userType===2){
        navigate('/admin/visa', { 
          state: { 
            bookingData:row,
            isEditing: true,
              action:action // Pass the action type
          } 
        });
      }else if(user.userType===3){
        navigate('/anchor/visa', { 
          state: { 
            bookingData:row,
            isEditing: true,
              action:action // Pass the action type
          } 
        });
      }
    } 
   // navigate("/edit", { state: { id: row.Id, tabType, data: row } });
   // handleClose();
  };

  const handleStatusHover = e => setStatusAnchorEl(e.currentTarget);
  const handleStatusClose = () => setStatusAnchorEl(null);

  const handleStatusSelect = newStatus => {
    setStatusDialog({ open: true, currentStatus, newStatus });
    handleClose();
  };

  const handleStatusSubmit = async (remarks,pnrCode) => {
    await onStatusChange(row.id, statusDialog.newStatus, tabType, remarks,pnrCode);
    setStatusDialog({ open: false, currentStatus: '', newStatus: '' });
  };

  const handleDialogClose = () => setStatusDialog({ open: false, currentStatus: '', newStatus: '' });

  const handleTrackQueryt = () => {
    onTrackQuery(row, tabType);
    handleClose();
  };
  const [trackingData, setTrackingData] = useState([]);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [selectedBookingType, setSelectedBookingType] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogType, setDialogType] = useState('');
 const handleTrackQuery = async () => {
    // console.log("TRACK QUERY",rowData);
     
    try {
      const response = await TrackQueryStatus(row.id, tabType);
      console.log('Query status updated:', response.data.data);
      setTrackingData(response.data.data);
      setSelectedBookingId(row.id);
      setSelectedBookingType(tabType);
      setDialogOpen(true);
      setDialogType("Track")
    //  handleClose();
   //   fetchBookingsData(); // Refresh the table
    }catch (error) {
      console.error('Error Track query status:', error);
    }
   };
  const getRecordId = () => row.BookingId || row.PackageId || row.ApplicationId || row.Id;

  return (
    <>
      <IconButton aria-label="more" onClick={handleClick} size="small" sx={{ '&:hover': { backgroundColor: 'action.hover' } }}>
        <MoreVert />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{ elevation: 3, style: { maxHeight: 48 * 4.5, width: 200 } }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        { row && row.QueryType !== "OldQuery" && (
 <MenuItem onClick={()=>handleEdit("pick")} sx={{ py: 1.5 }}>
          <ListItemIcon><Edit fontSize="small" /></ListItemIcon>
          <ListItemText primary="Edit" />
        </MenuItem>
        )}
       
     {row && row.bookingStatus === "COMPLETED" && row.QueryType !== "OldQuery" && (
  <MenuItem onClick={() => handleEdit("reissue")} sx={{ py: 1.5 }}>
    <ListItemIcon><ChangeCircle fontSize="small" /></ListItemIcon>
    <ListItemText primary="Re-Issue" />
  </MenuItem>
)}

      {row && row.bookingStatus === "COMPLETED" && row.QueryType !== "OldQuery" && (
<MenuItem onClick={()=>handleEdit("cancel")} sx={{ py: 1.5 }}>
          <ListItemIcon><GppBadIcon fontSize="small" /></ListItemIcon>
          <ListItemText primary="Cancel" />
        </MenuItem>
      )



      }    
       {  row && (row.bookingStatus !=="COMPLETED") && (
 <MenuItem onMouseEnter={handleStatusHover} sx={{ py: 1.5, '&:hover': { backgroundColor: 'action.hover' } }}>
          <ListItemIcon><ChangeCircle fontSize="small" /></ListItemIcon>
          <ListItemText primary="Status Change" />
          <ChevronRight fontSize="small" sx={{ ml: 1, opacity: 0.6 }} />
        </MenuItem>
       )
       }
       {user && (user.userType === 2 ) && (

   <MenuItem onClick={handleTrackQuery} sx={{ py: 1.5 }}>
          <ListItemIcon><TrackChanges fontSize="small" /></ListItemIcon>
          <ListItemText primary="Track Query" />
        </MenuItem>
       )}
     
      </Menu>

      <Menu
        anchorEl={statusAnchorEl}
        open={Boolean(statusAnchorEl)}
        onClose={handleStatusClose}
        onMouseLeave={handleStatusClose}
        PaperProps={{ elevation: 4, style: { width: 180, marginLeft: 8 } }}
        transformOrigin={{ horizontal: 'left', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'top' }}
        sx={{ '& .MuiMenu-paper': { border: '1px solid rgba(0,0,0,0.12)' } }}
      >
        <MenuList dense>
          <Typography variant="caption" sx={{ px: 2, py: 1, color: 'text.secondary', fontWeight: 600 }}>
            UPDATE STATUS
          </Typography>
          <Divider sx={{ my: 0.5 }} />
          {statusOptions.map(option => (
            <MenuItem
              key={option.value}
            disabled={currentStatus?.toLowerCase() === option.value?.toLocaleLowerCase()}
              onClick={() => handleStatusSelect(option.value)}
              sx={{
                py: 1,
                minHeight: 36,
                '&:hover': { backgroundColor: 'action.hover' },
                ...(row.Status === option.value && {
                  backgroundColor: 'action.selected',
                  '&:hover': { backgroundColor: 'action.selected' }
                })
              }}
            >
              <ListItemIcon sx={{ minWidth: 32 }}>
                <Circle sx={{ fontSize: 12, color: option.color, opacity: row.Status === option.value ? 1 : 0.7 }} />
              </ListItemIcon>
              <ListItemText primary={option.label} primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: row.Status === option.value ? 600 : 400 }} />
            </MenuItem>
          ))}
        </MenuList>
      </Menu>

      <StatusChangeDialog
        open={statusDialog.open}
        onClose={handleDialogClose}
        currentStatus={statusDialog.currentStatus}
        newStatus={statusDialog.newStatus}
        onSubmit={handleStatusSubmit}
        recordId={getRecordId()}
        row={row}
      />

       <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
  <DialogTitle>
   
   Track Query - Booking {tabType}-{selectedBookingId}
  </DialogTitle>
  <DialogContent>
   
   
 
    {dialogType === 'Track' && (
      <>
         {trackingData.length > 0 ? (
            <Stepper orientation="vertical">
              {trackingData.map((track, index) => (
                <Step key={track.id} active={true}>
                  <StepLabel>
                    <Typography variant="subtitle1">
                      <strong>User:</strong> {track.username} ({track.usercode})
                    </Typography>
                  </StepLabel>
                  <StepContent>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Status:</strong> {track.querStatus || 'N/A'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                    <strong>Date (UTC):</strong> {new Date(track.create_Time).toUTCString()}

                      </Typography>
                      {track.remarks && (
                        <Typography variant="body2" color="text.secondary">
                          <strong>Remarks:</strong> {track.remarks}
                        </Typography>
                      )}
                    </Box>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          ) : (
            <Typography>No tracking history found for this booking.</Typography>
          )}</>
    )}
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setDialogOpen(false)} color="primary" variant="contained">
      Close
    </Button>
  </DialogActions>
</Dialog>
    </>
  );
};

export default ActionMenu;

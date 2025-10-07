import React, { useState, useEffect } from 'react';
import {
  Box,
  Tabs,
  Tab,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Paper,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Select,
  FormControl,
  ListItemIcon,
  ListItemText,
  Snackbar,
  Alert,
  Divider,
  MenuList,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Tooltip,
  CircularProgress,
  Backdrop
} from '@mui/material';

import { DataGrid } from '@mui/x-data-grid';
import {
  FlightTakeoff,
  Hotel,
  CardGiftcard,
  Assignment,
  MoreVert,
  Edit,
  ChangeCircle,
  TrackChanges,
  ChevronRight,
  Circle,
  Close,
  Save,
  Add,
  Refresh,
  Cancel,
  FiberNew,
  Cached,
  Block
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { fetchBookings, fetchMyBookings,
  updateQueryStatus ,TrackQueryStatus,
  fetchFlightBookingCities,fetchHotelBookingRooms,
  fetchPackageBookingRooms} from '../service/bookingService';
  import RoomIcon from '@mui/icons-material/Room';
// API Configuration
const API_BASE_URL =  'http://localhost:5001/api';

// API Service Functions
const apiService = {
  // Fetch bookings by tab and status
  fetchBookings: async (tab, status = 'all') => {
    try {
      const url = `${API_BASE_URL}/v2/bookings/${tab}${status !== 'all' ? `?status=${status}` : ''}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching ${tab} bookings:`, error);
      throw error;
    }
  },

  // Update booking status
  updateBookingStatus: async (tab, id, status, remarks) => {
    try {
      const url = `${API_BASE_URL}/bookings/${tab}/${id}/status`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, remarks }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error updating booking status:', error);
      throw error;
    }
  },

  // Fetch booking statistics
  fetchBookingStats: async (tab) => {
    try {
      const url = `${API_BASE_URL}/bookings/${tab}/stats`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching ${tab} stats:`, error);
      throw error;
    }
  }
};

// Booking type options with icons and colors
const bookingTypeOptions = [
  { 
    value: 'NewQuery', 
    label: 'New Booking', 
    icon: <FiberNew />, 
    color: '#4caf50',
    chipColor: 'success'
  },
  { 
    value: 'Reissue', 
    label: 'Reissue', 
    icon: <Cached />, 
    color: '#2196f3',
    chipColor: 'info'
  },
  { 
    value: 'Cancel', 
    label: 'Cancel', 
    icon: <Block />, 
    color: '#f44336',
    chipColor: 'error'
  },
];

// Status options with colors for better UX
const statusOptions = [
  { value: 'pending', label: 'Pending', color: '#ff9800' },
  { value: 'in-progress', label: 'In Progress', color: '#2196f3' },
  { value: 'on-hold', label: 'On Hold', color: '#f44336' },
  { value: 'quote-given', label: 'Quote Given', color: '#9c27b0' },
  { value: 'confirmed', label: 'Confirmed', color: '#4caf50' },
  { value: 'completed', label: 'Completed', color: '#4caf50' },
  { value: 'approved', label: 'Approved', color: '#4caf50' },
];

// Helper function to get status colors
function getStatusColor(status) {
  switch (status) {
    case 'completed':
    case 'confirmed':
    case 'approved':
      return 'success';
    case 'pending':
      return 'warning';
    case 'in-progress':
      return 'info';
    case 'on-hold':
      return 'error';
    case 'quote-given':
      return 'secondary';
    default:
      return 'default';
  }
}

// Helper function to get booking type details
function getBookingTypeDetails(bookingType) {
  console.log('getBookingTypeDetails', bookingType);
  return bookingTypeOptions.find(option => option.value === bookingType) || bookingTypeOptions[0];
}

// Status Change Dialog Component
const StatusChangeDialog = ({ open, onClose, currentStatus, newStatus, onSubmit, recordId }) => {
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!remarks.trim()) {
      setError('Remarks are required to change status');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(remarks.trim());
      setRemarks('');
      setError('');
      onClose();
    } catch (error) {
      setError('Failed to update status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setRemarks('');
    setError('');
    onClose();
  };

  const getCurrentStatusLabel = () => {
    return statusOptions.find(opt => opt.value === currentStatus)?.label || currentStatus;
  };

  const getNewStatusLabel = () => {
    return statusOptions.find(opt => opt.value === newStatus)?.label || newStatus;
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        pb: 1
      }}>
        <Box>
          <Typography variant="h6" component="div">
            Change Status
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Record ID: {recordId}
          </Typography>
        </Box>
        <IconButton onClick={handleClose} size="small" disabled={loading}>
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        {/* Status Change Summary */}
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2, 
          p: 2, 
          bgcolor: 'grey.50', 
          borderRadius: 1,
          mb: 3
        }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              Current Status
            </Typography>
            <Box sx={{ mt: 0.5 }}>
              <Chip 
                label={getCurrentStatusLabel()} 
                color={getStatusColor(currentStatus)} 
                size="small" 
                variant="outlined"
              />
            </Box>
          </Box>

          <ChevronRight sx={{ color: 'text.secondary' }} />

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              New Status
            </Typography>
            <Box sx={{ mt: 0.5 }}>
              <Chip 
                label={getNewStatusLabel()} 
                color={getStatusColor(newStatus)} 
                size="small" 
                variant="filled"
              />
            </Box>
          </Box>
        </Box>

        {/* Remarks Input */}
        <TextField
          autoFocus
          fullWidth
          multiline
          rows={4}
          label="Remarks *"
          placeholder="Please enter remarks for this status change..."
          value={remarks}
          onChange={(e) => {
            setRemarks(e.target.value);
            if (error) setError('');
          }}
          error={!!error}
          helperText={error || 'Remarks are mandatory for status changes'}
          variant="outlined"
          disabled={loading}
          sx={{
            '& .MuiOutlinedInput-root': {
              '&:hover fieldset': {
                borderColor: 'primary.main',
              },
            },
          }}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button 
          onClick={handleClose} 
          color="inherit"
          variant="outlined"
          disabled={loading}
        >
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          startIcon={loading ? <CircularProgress size={20} /> : <Save />}
          disabled={!remarks.trim() || loading}
        >
          {loading ? 'Updating...' : 'Update Status'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Action Menu Component
const ActionMenu = ({ row, tabType, onStatusChange, onTrackQuery }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [statusAnchorEl, setStatusAnchorEl] = useState(null);
  const [statusDialog, setStatusDialog] = useState({
    open: false,
    newStatus: '',
    currentStatus: ''
  });
  const navigate = useNavigate();

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setStatusAnchorEl(null);
  };

  const handleEdit = () => {
    navigate("/edit", { state: { id: row.Id, tabType, data: row } });
    handleClose();
  };

  const handleStatusHover = (event) => {
    setStatusAnchorEl(event.currentTarget);
  };

  const handleStatusClose = () => {
    setStatusAnchorEl(null);
  };

  const handleStatusSelect = (newStatus) => {
    setStatusDialog({
      open: true,
      newStatus: newStatus,
      currentStatus: row.Status
    });
    handleClose();
  };

  const handleStatusSubmit = async (remarks) => {
    await onStatusChange(row.Id, statusDialog.newStatus, tabType, remarks);
    setStatusDialog({ open: false, newStatus: '', currentStatus: '' });
  };

  const handleDialogClose = () => {
    setStatusDialog({ open: false, newStatus: '', currentStatus: '' });
  };

  const handleTrackQuery = () => {
    onTrackQuery(row, tabType);
    handleClose();
  };

  const getRecordId = () => {
    return row.BookingId || row.PackageId || row.ApplicationId || row.Id;
  };

  return (
    <>
      <IconButton
        aria-label="more"
        id="action-button"
        aria-controls={anchorEl ? 'action-menu' : undefined}
        aria-expanded={anchorEl ? 'true' : undefined}
        aria-haspopup="true"
        onClick={handleClick}
        size="small"
        sx={{ 
          '&:hover': { 
            backgroundColor: 'action.hover' 
          } 
        }}
      >
        <MoreVert />
      </IconButton>

      {/* Main Action Menu */}
      <Menu
        id="action-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          elevation: 3,
          style: {
            maxHeight: 48 * 4.5,
            width: '200px',
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleEdit} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Edit" />
        </MenuItem>

        <MenuItem 
          onMouseEnter={handleStatusHover}
          sx={{ 
            py: 1.5,
            '&:hover': { 
              backgroundColor: 'action.hover' 
            }
          }}
        >
          <ListItemIcon>
            <ChangeCircle fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Status Change" />
          <ChevronRight fontSize="small" sx={{ ml: 1, opacity: 0.6 }} />
        </MenuItem>

        <MenuItem onClick={handleTrackQuery} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <TrackChanges fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Track Query" />
        </MenuItem>
      </Menu>

      {/* Status Change Submenu */}
      <Menu
        id="status-menu"
        anchorEl={statusAnchorEl}
        open={Boolean(statusAnchorEl)}
        onClose={handleStatusClose}
        onMouseLeave={handleStatusClose}
        PaperProps={{
          elevation: 4,
          style: {
            width: '180px',
            marginLeft: '8px'
          },
        }}
        transformOrigin={{ horizontal: 'left', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'top' }}
        sx={{
          '& .MuiMenu-paper': {
            border: '1px solid rgba(0,0,0,0.12)',
          }
        }}
      >
        <MenuList dense>
          <Typography variant="caption" sx={{ px: 2, py: 1, color: 'text.secondary', fontWeight: 600 }}>
            UPDATE STATUS
          </Typography>
          <Divider sx={{ my: 0.5 }} />
          {statusOptions.map((option) => (
            <MenuItem 
              key={option.value} 
              onClick={() => handleStatusSelect(option.value)}
              disabled={row.Status === option.value}
              sx={{ 
                py: 1,
                minHeight: 36,
                '&:hover': { 
                  backgroundColor: 'action.hover' 
                },
                ...(row.Status === option.value && {
                  backgroundColor: 'action.selected',
                  '&:hover': {
                    backgroundColor: 'action.selected',
                  }
                })
              }}
            >
              <ListItemIcon sx={{ minWidth: 32 }}>
                <Circle 
                  sx={{ 
                    fontSize: 12, 
                    color: option.color,
                    opacity: row.Status === option.value ? 1 : 0.7
                  }} 
                />
              </ListItemIcon>
              <ListItemText 
                primary={option.label}
                primaryTypographyProps={{
                  fontSize: '0.875rem',
                  fontWeight: row.Status === option.value ? 600 : 400
                }}
              />
            </MenuItem>
          ))}
        </MenuList>
      </Menu>

      {/* Status Change Dialog */}
      <StatusChangeDialog
        open={statusDialog.open}
        onClose={handleDialogClose}
        currentStatus={statusDialog.currentStatus}
        newStatus={statusDialog.newStatus}
        onSubmit={handleStatusSubmit}
        recordId={getRecordId()}
      />
    </>
  );
};

const TravelBookingTabs = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const tabNames = ['flight', 'hotel', 'package', 'visa'];
  const currentTabName = tabNames[activeTab];

  // Load data when tab or status filter changes
  useEffect(() => {
    loadBookings(currentTabName, statusFilter);
  }, [activeTab, statusFilter]);

  const loadBookings = async (tab, status = 'all') => {
    setLoading(true);
    try {
      const response = await apiService.fetchBookings(tab, status);
      if (response.success) {
        setData(prevData => ({
          ...prevData,
          [tab]: response.data
        }));
      } else {
        throw new Error(response.error || 'Failed to fetch bookings');
      }
    } catch (error) {
      console.error(`Error loading ${tab} bookings:`, error);
      setSnackbar({
        open: true,
        message: `Failed to load ${tab} bookings. Please try again.`,
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setStatusFilter('all');
  };

  const handleStatusFilterChange = (event, newFilter) => {
    if (newFilter !== null) {
      setStatusFilter(newFilter);
    }
  };

  // Handle status change with API call
  const handleStatusChange = async (id, newStatus, tabType, remarks) => {
    try {
      const response = await apiService.updateBookingStatus(tabType, id, newStatus, remarks);

      if (response.success) {
        // Update local data
        setData(prevData => ({
          ...prevData,
          [tabType]: prevData[tabType]?.map(item =>
            item.Id === id ? { 
              ...item, 
              Status: newStatus,
              Remarks: remarks,
              LastUpdated: new Date().toISOString()
            } : item
          ) || []
        }));

        const statusLabel = statusOptions.find(opt => opt.value === newStatus)?.label || newStatus;
        setSnackbar({
          open: true,
          message: `Status updated to "${statusLabel}" with remarks`,
          severity: 'success'
        });
      } else {
        throw new Error(response.error || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      setSnackbar({
        open: true,
        message: 'Failed to update status. Please try again.',
        severity: 'error'
      });
      throw error; // Re-throw to handle in dialog
    }
  };

  // Handle track query
  const handleTrackQuery = (row, tabType) => {
    const recordId = row.BookingId || row.PackageId || row.ApplicationId || row.Id;
    setSnackbar({
      open: true,
      message: `Tracking query initiated for ${recordId}`,
      severity: 'info'
    });

    console.log('Tracking query for:', { row, tabType });
  };

  // Get filtered data from current tab
  const getFilteredData = () => {
    return data[currentTabName] || [];
  };

  // Refresh current tab data
  const handleRefresh = () => {
    loadBookings(currentTabName, statusFilter);
  };

  // dialogbox
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [dialogType, setDialogType] = useState('');
  const [flightCities, setFlightCities] = useState([]);
  const [hotelRooms, setHotelRooms] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenDialogBox = async (rowData) => {
    try {
      console.log('Opening dialog box for row:', rowData);
  
      setSelectedBookingId(rowData.id || rowData.BookingId);
  
      if (rowData.bookingname === 'flight') {
        setDialogType('Flight');
        const response = await fetchFlightBookingCities(rowData.id);
        if (Array.isArray(response.data)) {
          setFlightCities(response.data);
        } else {
          setFlightCities([]);
        }
      } 
      else if (rowData.BookingType === 'Hotel') {
        setDialogType('Hotel');
        const response = await fetchHotelBookingRooms(rowData.BookingId,rowData.SourceType);
        if (Array.isArray(response.data)) {
          setHotelRooms(response.data);
        } else {
          setHotelRooms([]);
        }
      }
      else if (rowData.BookingType === 'Package') {
        setDialogType('Package');
        console.log("sdfdsf",rowData.SourceType);
        
       const response = await fetchHotelBookingRooms(rowData.BookingId,rowData.SourceType);
        if (Array.isArray(response.data)) {
          setHotelRooms(response.data);
        } else {
          setHotelRooms([]);
        }
      }
       else {
        setDialogType('');
        setFlightCities([]);
     //   setHotelRooms([]);
      }
  
      setDialogOpen(true);
    } catch (error) {
      console.error('Error fetching booking details:', error);
      setFlightCities([]);
      setHotelRooms([]);
      setDialogOpen(true); // Open anyway to show error/empty
    }
  };

  //datetime 
  const formatDatewithTime = (value) => {
    if (!value) return '';
    try {
      const date = new Date(value);
  
      const day = String(date.getUTCDate()).padStart(2, '0');
      const month = String(date.getUTCMonth() + 1).padStart(2, '0');
      const year = date.getUTCFullYear();
  
      let hours = date.getUTCHours();
      const minutes = String(date.getUTCMinutes()).padStart(2, '0');
      const seconds = String(date.getUTCSeconds()).padStart(2, '0');
  
      const ampm = hours >= 12 ? 'PM' : 'AM';
  
      hours = hours % 12;
      if (hours === 0) hours = 12; // handle midnight and noon
  
      const hoursStr = String(hours).padStart(2, '0');
  
      return `${day}-${month}-${year} ${hoursStr}:${minutes}:${seconds} ${ampm}`;
    } catch {
      return value;
    }
  };

  const formatDurationFromNow = (dateString) => {
    if (!dateString) return "";

    const past = new Date(dateString);
    const now = new Date();
  
    // Always work with UTC timestamps
    const diffMs = now.getTime() - past.getTime(); 
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
  
    if (diffMinutes < 1) return "just now";
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes > 1 ? "s" : ""} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  };
  
  const formatDate = (value) => {
    console.log("value",value);
    
    if (!value) return '';
    try {
      const date = new Date(value);
  
      const day = String(date.getUTCDate()).padStart(2, '0');
      const month = String(date.getUTCMonth() + 1).padStart(2, '0');
      const year = date.getUTCFullYear();
  
      return `${day}-${month}-${year}`;
    } catch {
      return value;
    }
  };
  // Column definitions for different tabs
  const getColumnDefinitions = () => {

    const displayWithFallback = (value, fallback = 'NUll') => {
      // console.log("value",value,typeof(value));
       
       return ((typeof value === 'number' && !isNaN(value)) || (value && value.trim && value.trim() !== '')) ? value : fallback;
   
     };
    const baseColumns = {
      flight: [
        // { field: 'id', headerName: 'Booking ID', width: 110 },
    
      {
          field: 'CustomerDetails',
          headerName: 'Customer',
          width: 200,
            
        renderCell: (params) => {
          const customerName = displayWithFallback(params.row.customername);
          const mobileNumber = displayWithFallback(params.row.mobileNumber);
       
        
       //   console.log("USERTYPE",usertype);
        
        
        // console.log("trackQuery",trackQuery,params.row);
         
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "2px",alignItems: "flex-start" ,marginLeft:"3px"}}>
              <div><b>{customerName}</b><span>({mobileNumber})</span></div>
            
              {/* <div><b>pnrCode-{pnrCode}</b></div> */}
               
              
            </div>
          );
        }
        
        
        }
,        
        // { field: 'Destination', headerName: 'Destination', width: 120 },
        // { field: 'Departure', headerName: 'Departure', width: 120 },
        {
          field: 'QueryType',
          headerName: 'Booking Type',
          width: 140,
          renderCell: (params) => {
            const typeDetails = getBookingTypeDetails(params.value);
            return (
              <Tooltip title={typeDetails.label}>
                <Chip
                  icon={typeDetails.icon}
                  label={typeDetails.label}
                  color={typeDetails.chipColor}
                  size="small"
                  variant="outlined"
                  sx={{ fontSize: '0.75rem' }}
                />
              </Tooltip>
            );
          }
        },
      
        {
          field: 'bookingStatus',
          headerName: 'Status',
          width: 110,
          renderCell: (params) => (
            <Chip 
              label={params.value} 
              color={getStatusColor(params.value)} 
              size="small" 
              variant="outlined"
            />
          )
        },
        {
          field: 'Passenger',
          headerName: 'Passenger',
          width: 210,
          sortable: false, // Optional: make it sortable if desired
          renderCell: (params) => {
            // Use the correct field names as per your data
            const adults = displayWithFallback(params.row.adults);
            const children = displayWithFallback(params.row.children);
            const infants = displayWithFallback(params.row.infants);
            return (
          
          <span style={{
              display: 'flex',
              alignItems: 'center',    // Vertically center
              justifyContent: 'center',// Horizontally center
              width: '100%',
              height: '100%',
            }}>
            Adults👨‍🦱 {adults} &nbsp; child👧 {children}&nbsp; Infants👶 {infants}
          </span>
        );
        
           
          },
        },
        {
          field: 'Journey',
          headerName: 'New Data && PRNcode',
          width: 200,
            
        renderCell: (params) => {
        
          const tripType = displayWithFallback(params.row.tripType, 'One Way');
          const fareType = displayWithFallback(params.row.fareType, 'Economy');
             const pnrCode = displayWithFallback(params.row.cnfCode, 'Not Yet Assigned');
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "2px",marginTop: '4px',marginBottom: '4px',marginLeft: '1px'}}>
               {pnrCode && pnrCode !== 'Not Yet Assigned' && (
                <div style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
                  <b>New PNR CODE: {pnrCode}</b>
                </div>
              )}
              <div style={{ fontSize: '1rem', color: '#555' }}>
                Trip Type: <b>{tripType}</b> <br /> Fare Type: <b>{fareType} </b>
                </div>
               <div>
             <div
                  style={{
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                   onClick={() => handleOpenDialogBox(params.row)}
                >
                 <button
          style={{
            fontSize: '0.8rem',
            backgroundColor: '#2196f3',   // info color (Material UI blue)
            color: '#fff',                // white text for contrast
            border: 'none',               // removes default border
            borderRadius: '8px',          // rounded corners
            padding: '6px 16px',          // optional: adds some spacing
            cursor: 'pointer'             // optional: pointer cursor on hover
          }}
        >
          View Trip Date
        </button>
        
                </div>
        
               </div>
            </div>
          );
        }
        
        
        },
        {
          field: 'remarks',
          headerName: 'Remarks',
          width: 200,
          renderCell: (params) => (
            <Tooltip title={params.value || 'No remarks'}>
              <Typography
                variant="body2"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '180px',
                  fontSize: '0.75rem'
                }}
              >
                {params.value || '-'}
              </Typography>
            </Tooltip>
          )
        },
        {
          field: 'Duration',
          headerName: 'Duration',
          width: 240,
          sortable: false,
          renderCell: (params) => {
            const duration = formatDurationFromNow(params.row.updatedAt);
            const updatedBy = params.row.user_Code || "Unknown";
        
            return (
              <div style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                width: "100%",
                padding: "4px"
              }}>
                <span>{duration}</span>
                {/* <span style={{ fontSize: "0.85rem", color: "#555" }}>
                  Updated By: <b>{updatedBy}</b>
                </span> */}
              </div>
            );
          }
        }
,        
        {
          field: 'Submitted History',
          headerName: 'Submitted History',
          width: 210,
          sortable: false, // Optional: make it sortable if desired
          renderCell: (params) => {
            // Use the correct field names as per your data
            const createTime =formatDatewithTime(params.row.updatedAt);
            const updatedBy = displayWithFallback(params.row.user_Code);
          
            return (
          
          <span style={{
              display: 'flex',
              alignItems: 'center',    // Vertically center
              justifyContent: 'center',// Horizontally center
              width: '100%',
              height: '100%',
            }}>
          {createTime}<br />
            Updated By: <b>{updatedBy}</b>
            
          </span>
        );
        
           
          },
        },
      ],
      hotel: [
        {
          field: 'CustomerDetails',
          headerName: 'Customer',
          width: 200,
            
        renderCell: (params) => {
          const customerName = displayWithFallback(params.row.CustomerName);
          const mobileNumber = displayWithFallback(params.row.mobileNumber);
       
        
       //   console.log("USERTYPE",usertype);
        
        
        // console.log("trackQuery",trackQuery,params.row);
         
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "2px",alignItems: "flex-start" ,marginLeft:"3px"}}>
              <div><b>{customerName}</b><span>({mobileNumber})</span></div>
            
              {/* <div><b>pnrCode-{pnrCode}</b></div> */}
               
              
            </div>
          );
        }
        
        
        },
        {
          field: 'QueryType',
          headerName: 'Booking Type',
          width: 140,
          renderCell: (params) => {
            const typeDetails = getBookingTypeDetails(params.value);
            return (
              <Tooltip title={typeDetails.label}>
                <Chip
                  icon={typeDetails.icon}
                  label={typeDetails.label}
                  color={typeDetails.chipColor}
                  size="small"
                  variant="outlined"
                  sx={{ fontSize: '0.75rem' }}
                />
              </Tooltip>
            );
          }
        },
      
        {
          field: 'BookingStatus',
          headerName: 'Status',
          width: 110,
          renderCell: (params) => (
            <Chip 
              label={params.value} 
              color={getStatusColor(params.value)} 
              size="small" 
              variant="outlined"
            />
          )
        },
        {
          field: 'fromToAddress',
          headerName: 'New PNRcode && City & Room',
          width: 170,
          sortable: false,
          filterable: false,
          renderCell: (params) => {
            const Budget = displayWithFallback(params.row.BudgetRange);
             const MealPlan = displayWithFallback(params.row.MealPlan);
               const pnrCode = displayWithFallback(params.row.cnfCode, 'Not Yet Assigned');
            return(
     <>
     <div  style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
           {pnrCode && pnrCode !== 'Not Yet Assigned' && (
            <div style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
              <b>New PNR CODE: {pnrCode}</b>
            </div>
          )}
          </div>
           <div>Budget - {Budget}</div>
            <div>MealPlan -{MealPlan}</div>
            <div
              style={{
                 fontSize: '0.8rem',
                backgroundColor: '#2196f3',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                padding: '6px 16px',
                cursor: 'pointer',
                marginBottom: '4px',
              }}
              onClick={() => handleOpenDialogBox(params.row)}
            >
    
              <RoomIcon style={{ fontSize: '1.2rem', color: '#ffffffff' }} />
              <span style={{ fontSize: '1rem' }}> City & Room</span>
            </div>
            </>
            )
           
            
            },
        },
      
     
      
        {
          field: 'Remarks',
          headerName: 'Remarks',
          width: 200,
          renderCell: (params) => (
            <Tooltip title={params.value || 'No remarks'}>
              <Typography
                variant="body2"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '180px',
                  fontSize: '0.75rem'
                }}
              >
                {params.value || '-'}
              </Typography>
            </Tooltip>
          )
        },
       
        {
          field: 'Duration',
          headerName: 'Duration',
          width: 240,
          sortable: false,
          renderCell: (params) => {
            const duration = formatDurationFromNow(params.row.UpdatedAt);
            const updatedBy = params.row.userCode || "Unknown";
        
            return (
              <div style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                width: "100%",
                padding: "4px"
              }}>
                <span>{duration}</span>
                {/* <span style={{ fontSize: "0.85rem", color: "#555" }}>
                  Updated By: <b>{updatedBy}</b>
                </span> */}
              </div>
            );
          }
        }
,        
        {
          field: 'Submitted History',
          headerName: 'Submitted History',
          width: 210,
          sortable: false, // Optional: make it sortable if desired
          renderCell: (params) => {
            // Use the correct field names as per your data
            const createTime =formatDatewithTime(params.row.UpdatedAt);
            const updatedBy = displayWithFallback(params.row.userCode);
          
            return (
          
          <span style={{
              display: 'flex',
              alignItems: 'center',    // Vertically center
              justifyContent: 'center',// Horizontally center
              width: '100%',
              height: '100%',
            }}>
          {createTime}<br />
            Updated By: <b>{updatedBy}</b>
            
          </span>
        );
        
           
          },
        },
      ],
      package: [
        {
          field: 'CustomerDetails',
          headerName: 'Customer',
          width: 200,
            
        renderCell: (params) => {
          const customerName = displayWithFallback(params.row.CustomerName);
          const mobileNumber = displayWithFallback(params.row.mobileNumber);
       
        
       //   console.log("USERTYPE",usertype);
        
        
        // console.log("trackQuery",trackQuery,params.row);
         
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "2px",alignItems: "flex-start" ,marginLeft:"3px"}}>
              <div><b>{customerName}</b><span>({mobileNumber})</span></div>
            
              {/* <div><b>pnrCode-{pnrCode}</b></div> */}
               
              
            </div>
          );
        }
        
        
        },
        {
          field: 'QueryType',
          headerName: 'Booking Type',
          width: 140,
          renderCell: (params) => {
            const typeDetails = getBookingTypeDetails(params.value);
            return (
              <Tooltip title={typeDetails.label}>
                <Chip
                  icon={typeDetails.icon}
                  label={typeDetails.label}
                  color={typeDetails.chipColor}
                  size="small"
                  variant="outlined"
                  sx={{ fontSize: '0.75rem' }}
                />
              </Tooltip>
            );
          }
        },
      
        {
          field: 'BookingStatus',
          headerName: 'Status',
          width: 110,
          renderCell: (params) => (
            <Chip 
              label={params.value} 
              color={getStatusColor(params.value)} 
              size="small" 
              variant="outlined"
            />
          )
        },
        {
          field: 'fromToAddress',
          headerName: 'New PNRcode && City & Room',
          width: 170,
          sortable: false,
          filterable: false,
          renderCell: (params) => {
            const Budget = displayWithFallback(params.row.Budget);
             const MealPlan = displayWithFallback(params.row.MealPlan);
               const pnrCode = displayWithFallback(params.row.cnfCode, 'Not Yet Assigned');
            return(
     <>
     <div  style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
           {pnrCode && pnrCode !== 'Not Yet Assigned' && (
            <div style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
              <b>New PNR CODE: {pnrCode}</b>
            </div>
          )}
          </div>
           <div>Budget - {Budget}</div>
            <div>MealPlan -{MealPlan}</div>
            <div
              style={{
                 fontSize: '0.8rem',
                backgroundColor: '#2196f3',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                padding: '6px 16px',
                cursor: 'pointer',
                marginBottom: '4px',
              }}
              onClick={() => handleOpenDialogBox(params.row)}
            >
    
              <RoomIcon style={{ fontSize: '1.2rem', color: '#ffffffff' }} />
              <span style={{ fontSize: '1rem' }}> City & Room</span>
            </div>
            </>
            )
           
            
            },
        },
      
     
      
        {
          field: 'Remarks',
          headerName: 'Remarks',
          width: 200,
          renderCell: (params) => (
            <Tooltip title={params.value || 'No remarks'}>
              <Typography
                variant="body2"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '180px',
                  fontSize: '0.75rem'
                }}
              >
                {params.value || '-'}
              </Typography>
            </Tooltip>
          )
        },
       
        {
          field: 'Duration',
          headerName: 'Duration',
          width: 240,
          sortable: false,
          renderCell: (params) => {
            const duration = formatDurationFromNow(params.row.UpdatedAt);
            const updatedBy = params.row.userCode || "Unknown";
        
            return (
              <div style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                width: "100%",
                padding: "4px"
              }}>
                <span>{duration}</span>
                {/* <span style={{ fontSize: "0.85rem", color: "#555" }}>
                  Updated By: <b>{updatedBy}</b>
                </span> */}
              </div>
            );
          }
        }
,        
        {
          field: 'Submitted History',
          headerName: 'Submitted History',
          width: 210,
          sortable: false, // Optional: make it sortable if desired
          renderCell: (params) => {
            // Use the correct field names as per your data
            const createTime =formatDatewithTime(params.row.UpdatedAt);
            const updatedBy = displayWithFallback(params.row.userCode);
          
            return (
          
          <span style={{
              display: 'flex',
              alignItems: 'center',    // Vertically center
              justifyContent: 'center',// Horizontally center
              width: '100%',
              height: '100%',
            }}>
          {createTime}<br />
            Updated By: <b>{updatedBy}</b>
            
          </span>
        );
        
           
          },
        },
      ],
      visa: [
        {
          field: 'CustomerDetails',
          headerName: 'Customer',
          width: 200,
            
        renderCell: (params) => {
          const customerName = displayWithFallback(params.row.CustomerName);
          const mobileNumber = displayWithFallback(params.row.mobile_number);
       
        
       //   console.log("USERTYPE",usertype);
        
        
        // console.log("trackQuery",trackQuery,params.row);
         
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "2px",alignItems: "flex-start" ,marginLeft:"3px"}}>
              <div><b>{customerName}</b><span>({mobileNumber})</span></div>
            
              {/* <div><b>pnrCode-{pnrCode}</b></div> */}
               
              
            </div>
          );
        }
        
        
        },
        {
          field: 'QueryType',
          headerName: 'Booking Type',
          width: 140,
          renderCell: (params) => {
            const typeDetails = getBookingTypeDetails(params.value);
            return (
              <Tooltip title={typeDetails.label}>
                <Chip
                  icon={typeDetails.icon}
                  label={typeDetails.label}
                  color={typeDetails.chipColor}
                  size="small"
                  variant="outlined"
                  sx={{ fontSize: '0.75rem' }}
                />
              </Tooltip>
            );
          }
        },
      
        {
          field: 'visa_status',
          headerName: 'Status',
          width: 110,
          renderCell: (params) => (
            <Chip 
              label={params.value} 
              color={getStatusColor(params.value)} 
              size="small" 
              variant="outlined"
            />
          )
        },
        {
          field: 'Passenger',
          headerName: 'Passenger',
          width: 210,
          sortable: false, // Optional: make it sortable if desired
          renderCell: (params) => {
            // Use the correct field names as per your data
            const adults = displayWithFallback(params.row.adults);
            const children = displayWithFallback(params.row.children);
            const infants = displayWithFallback(params.row.infants);
            return (
          
          <span style={{
              display: 'flex',
              alignItems: 'center',    // Vertically center
              justifyContent: 'center',// Horizontally center
              width: '100%',
              height: '100%',
            }}>
            Adults👨‍🦱 {adults} &nbsp; child👧 {children}&nbsp; Infants👶 {infants}
          </span>
        );
        
           
          },
        },
        {
          field: 'visaTravel',
          headerName: 'Visa Type / Travel Date',
          width: 180,  // Adjust as needed
          renderCell: (params) => {
            const visaType = displayWithFallback(params.row.visa_type);
           //     const rawDate = params.row.DepartureDate;
            const travelDate = formatDate(params.row.travel_date);
        
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div>Visa Type{visaType}</div>
                <div style={{ fontSize: '0.875rem', color: '#555' }}>Travel Date<b> {travelDate}</b></div>
              </div>
            );
          }
        },
        { field: 'countries', headerName: 'Country', width: 110 },
        {
          field: 'remarks',
          headerName: 'Remarks',
          width: 200,
          renderCell: (params) => (
            <Tooltip title={params.value || 'No remarks'}>
              <Typography
                variant="body2"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '180px',
                  fontSize: '0.75rem'
                }}
              >
                {params.value || '-'}
              </Typography>
            </Tooltip>
          )
        },
        {
          field: 'Duration',
          headerName: 'Duration',
          width: 240,
          sortable: false,
          renderCell: (params) => {
            const duration = formatDurationFromNow(params.row.UpdatedAt);
            const updatedBy = params.row.user_Code || "Unknown";
        
            return (
              <div style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                width: "100%",
                padding: "4px"
              }}>
                <span>{duration}</span>
                {/* <span style={{ fontSize: "0.85rem", color: "#555" }}>
                  Updated By: <b>{updatedBy}</b>
                </span> */}
              </div>
            );
          }
        }
,        
        {
          field: 'Submitted History',
          headerName: 'Submitted History',
          width: 210,
          sortable: false, // Optional: make it sortable if desired
          renderCell: (params) => {
            // Use the correct field names as per your data
            const createTime =formatDatewithTime(params.row.UpdatedAt);
            const updatedBy = displayWithFallback(params.row.usercode);
          
            return (
          
          <span style={{
              display: 'flex',
              alignItems: 'center',    // Vertically center
              justifyContent: 'center',// Horizontally center
              width: '100%',
              height: '100%',
            }}>
          {createTime}<br />
            Updated By: <b>{updatedBy}</b>
            
          </span>
        );
        
           
          },
        },
       
       
       
       
      ]
    };

    // Add actions column to all tab types
    const actionsColumn = {
      field: 'actions',
      headerName: 'Actions',
      width: 80,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <ActionMenu 
          row={params.row} 
          tabType={currentTabName}
          onStatusChange={handleStatusChange}
          onTrackQuery={handleTrackQuery}
        />
      ),
    };

    return [...baseColumns[currentTabName], actionsColumn];
  };

  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };

  const tabIcons = [
    <FlightTakeoff />,
    <Hotel />,
    <CardGiftcard />,
    <Assignment />
  ];

  return (
    <Box sx={{ width: '100%', bgcolor: 'background.paper' }}>
      {/* Loading Backdrop */}
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>

      {/* Main Tabs */}
      <Paper elevation={2} sx={{padding:"10px"}}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
         
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab icon={tabIcons[0]} label="Flight" />
          <Tab icon={tabIcons[1]} label="Hotel" />
          <Tab icon={tabIcons[2]} label="Package" />
          <Tab icon={tabIcons[3]} label="Visa" />
        </Tabs>
      </Paper>

      {/* Status Filter Toggle Buttons */}
      <Box sx={{ p: 2, bgcolor: 'grey.50', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h6" gutterBottom>
            Status Filter
          </Typography>
          <ToggleButtonGroup
            value={statusFilter}
            exclusive
            onChange={handleStatusFilterChange}
            aria-label="status filter"
            size="small"
            color="primary"
          >
            <ToggleButton value="all" aria-label="all">
              All
            </ToggleButton>
            <ToggleButton value="pending" aria-label="pending">
              Pending
            </ToggleButton>
            <ToggleButton value="in progress" aria-label="in progress">
              In Progress
            </ToggleButton>
            <ToggleButton value="on hold" aria-label="on hold">
              On Hold
            </ToggleButton>
            <ToggleButton value="quote given" aria-label="quote given">
              Quote Given
            </ToggleButton>
            <ToggleButton value="completed" aria-label="completed">
              Completed
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Refresh Button */}
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={handleRefresh}
          disabled={loading}
          size="small"
        >
          Refresh
        </Button>
      </Box>

      {/* Data Grid */}
      <Box sx={{ height: 600, width: '100%', p: 2 }}>
        <Paper elevation={1} sx={{ height: '550px', width: '100%' }}>
          <DataGrid
            rows={getFilteredData()}
            columns={getColumnDefinitions()}
            loading={loading}
            getRowId={(row) => row.id || row.BookingId ||  row.visa_id}
            getRowHeight={() => "auto"}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
            }}
            pageSizeOptions={[5, 10, 25]}
            // checkboxSelection
            disableRowSelectionOnClick
            sx={{
              '& .MuiDataGrid-root': {
                border: 'none',
              },
              '& .MuiDataGrid-cell': {
                borderBottom: '1px solid #f0f0f0',
              },
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: '#fafafa',
                borderBottom: '2px solid #e0e0e0',
              },
            }}
          />
        </Paper>
      </Box>

      {/* Summary Info */}
      <Box sx={{ p: 2, bgcolor: 'grey.50' }}>
        <Typography variant="body2" color="text.secondary">
          Showing {getFilteredData().length} {statusFilter === 'all' ? '' : statusFilter} {currentTabName} records
        </Typography>
      </Box>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity} 
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
  <DialogTitle>
    {dialogType === 'Flight' && `Flight Cities - Booking #${selectedBookingId}`}
    {dialogType === 'Hotel' && `Hotel Rooms - Booking #${selectedBookingId}`}
    {dialogType === 'Track' && `Track Query - Booking #${selectedBookingId}`}
  </DialogTitle>
  <DialogContent>
    {dialogType === 'Flight' && (
      <>
        {flightCities.length > 0 ? (
          <ul>
            {flightCities.map((city, index) => (
  <li key={city.CityId || index}>
    {city.CityOrder}. {city.FromCity} → {city.ToCity}  
    ({new Date(city.DepartureDate).toLocaleDateString()}
    {city.ReturnDate ? ` - ${new Date(city.ReturnDate).toLocaleDateString()}` : ''})
  </li>
))}
          </ul>
        ) : (
          <p>No Flight Cities Found</p>
        )}
      </>
    )}

    {dialogType === 'Hotel' && (
      <>
        {hotelRooms.length > 0 ? (
          <div>
            {hotelRooms.map((city, cityIndex) => (
              <div key={city.city_id || cityIndex} style={{ marginBottom: '20px' }}>
                <h4>
                  {city.city}, {city.country} ({city.booking_type})
                </h4>
                <p>
                  <strong>Travel Dates:</strong> {new Date(city.TravelFrom).toLocaleDateString()} - {new Date(city.TravelTo).toLocaleDateString()}
                </p>
                {city.rooms && city.rooms.length > 0 ? (
                  <ul style={{ marginLeft: '20px' }}>
                    {city.rooms.map((room, roomIndex) => (
                      <li key={room.Id || roomIndex}>
                        Room {room.RoomNumber}: {room.Adults} Adults, {room.CWB} CWB, {room.CNB} CNB, {room.Infants} Infants
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ marginLeft: '20px', fontStyle: 'italic' }}>No rooms found for this city</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p>No Hotel cities and Rooms Found</p>
        )}
      </>
    )}
      {dialogType === 'Package' && (
      <>
        {hotelRooms.length > 0 ? (
          <div>
            {hotelRooms.map((city, cityIndex) => (
              <div key={city.city_id || cityIndex} style={{ marginBottom: '20px' }}>
                <h4>
                  {city.city}, {city.country} ({city.booking_type})
                </h4>
                <p>
                  <strong>Travel Dates:</strong> {new Date(city.TravelFrom).toLocaleDateString()} - {new Date(city.TravelTo).toLocaleDateString()}
                </p>
                {city.rooms && city.rooms.length > 0 ? (
                  <ul style={{ marginLeft: '20px' }}>
                    {city.rooms.map((room, roomIndex) => (
                      <li key={room.Id || roomIndex}>
                        Room {room.RoomNumber}: {room.Adults} Adults, {room.CWB} CWB, {room.CNB} CNB, {room.Infants} Infants
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ marginLeft: '20px', fontStyle: 'italic' }}>No rooms found for this city</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p>No Hotel cities and Rooms Found</p>
        )}
      </>
    )}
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
    </Box>
  );
};

export default TravelBookingTabs;
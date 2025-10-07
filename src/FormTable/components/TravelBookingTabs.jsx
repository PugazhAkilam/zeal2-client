import React, { useState, useEffect } from 'react';
import {
  Box, Tabs, Tab, ToggleButtonGroup, ToggleButton, Typography,
  Paper, Snackbar, Alert, Backdrop, CircularProgress, Button,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { FlightTakeoff, Hotel, CardGiftcard, Assignment, Refresh } from '@mui/icons-material';
import { fetchBookings, fetchMyBookings,
  updateQueryStatus ,TrackQueryStatus,
  fetchFlightBookingCities,fetchHotelBookingRooms,
  fetchPackageBookingRooms} from '../../service/bookingService';
import { apiService } from '../service';
// import ActionMenu from './ActionMenu';
import { getColumnDefinitions as columnsFactory } from './columns';
// import { formatDate, formatDurationFromNow, formatDatewithTime, displayWithFallback } from '../utils/formatting';
import { TextField } from '@mui/material';
import FlightOldQueryModal from '../../components/bookings/Modal/FlightOldQueryModal';
import HotelOldQueryModal from '../../components/bookings/Modal/HotelOldQueryModal';
import VisaQueryModal from '../../components/bookings/Modal/VisaProcessModal';
import ColumnCustomizationMenu from './ColumnCus';
import FlightIcon from '@mui/icons-material/Flight';
import VisaIcon from '@mui/icons-material/DocumentScanner';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { useLocation } from 'react-router-dom';

const apiUrl=import.meta.env.VITE_API_URL;
const tabNames = ['flight', 'hotel', 'package', 'visa','All'];

const tabIcons = [<FlightIcon />, <Hotel />, <CardGiftcard />, <VisaIcon />,<Assignment />];

const TravelBookingTabs = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

   const location = useLocation();
  const { currentTab } = location.state || { currentTab: 'flight' };
  
  // Set the active tab based on the passed state
  useEffect(() => {
    if (currentTab) {
      setActiveTab(tabNames.indexOf(currentTab));
    }
  }, [currentTab]);

  const currentTabName = tabNames[activeTab];

  // Dialog and other states related to detailed view can be added here for dialog data...

  useEffect(() => {
    loadBookings(currentTabName, statusFilter);
  }, [activeTab, statusFilter]);

  const loadBookings = async (tab, status = 'all') => {
    setLoading(true);
    try {
      const response = await apiService.fetchBookings(tab, status);
      if (response.success) setData(prev => ({ ...prev, [tab]: response.data }));
      else throw new Error(response.error || 'Failed to fetch bookings');
    } catch (error) {
      setSnackbar({ open: true, message: `Failed to load ${tab} bookings. Please try again.`, severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus, tabType, remarks,pnrCode) => {
    try {
      const response = await apiService.updateBookingStatus(tabType, id, newStatus, remarks,pnrCode);
      if (response.success) {
        loadBookings(currentTabName, statusFilter)
        // setData(prevData => ({
        //   ...prevData,
        //   [tabType]: prevData[tabType]?.map(item =>
        //     item.Id === id ? { ...item, Status: newStatus, Remarks: remarks, LastUpdated: new Date().toISOString() } : item
        //   ) || []
        // }));
        // const statusLabel = statusOptions.find(opt => opt.value === newStatus)?.label || newStatus;
        setSnackbar({ open: true, message: `Status updated to "" with remarks`, severity: 'success' });
      } else {
        throw new Error(response.error || 'Failed to update status');
      }
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to update status. Please try again.', severity: 'error' });
      throw error;
    }
  };

  const handleTrackQuery = (row, tabType) => {
    const recordId = row.BookingId || row.PackageId || row.ApplicationId || row.Id;
    setSnackbar({ open: true, message: `Tracking query initiated for ${recordId}`, severity: 'info' });
  };

  function getFilteredData() {
  const dataList = data[currentTabName] || [];

  return dataList.filter(item => {
    // Status filter handled by API; if local filtering needed, include here

    // Filter by customer name or mobile number (case-insensitive)
    const custName = (item.customername || item.CustomerName || '').toLowerCase();
    const mobile = (item.mobileNumber || item.mobile || '').toLowerCase();
    const search = searchText.toLowerCase();

    const matchesCustomer = search === '' || custName.includes(search) || mobile.includes(search);

    // Filter by CNF code (exact or partial match)
    const cnfCodeVal = (item.cnfCode || item.cnfcode || '').toLowerCase();
    const cnfFilter = cnfCodeFilter.toLowerCase();

    const matchesCnf = cnfFilter === '' || cnfCodeVal.includes(cnfFilter);

    return matchesCustomer && matchesCnf;
  });
}

console.log("tabname",currentTabName);

  const handleRefresh = () => loadBookings(currentTabName, statusFilter);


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
          const response = await fetchFlightBookingCities(rowData.id ||  rowData.BookingId);
          if (Array.isArray(response.data)) {
            setFlightCities(response.data);
          } else {
            setFlightCities([]);
          }
        } 
        else if (rowData.BookingType === 'Hotel') {
          setDialogType('Hotel');
          const response = await fetchHotelBookingRooms(rowData.id,rowData.SourceType);
          if (Array.isArray(response.data)) {
            setHotelRooms(response.data);
          } else {
            setHotelRooms([]);
          }
        }
        else if (rowData.BookingType === 'Package') {
          setDialogType('Package');
          console.log("sdfdsf",rowData.SourceType);
          
         const response = await fetchHotelBookingRooms(rowData.id,rowData.SourceType);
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
  
const [searchText, setSearchText] = useState('');
const [cnfCodeFilter, setCnfCodeFilter] = useState('');

 const [openFlight, setOpenFlight] = useState(false);
      const [openHotel, setOpenHotel] = useState(false);
        const [openVisa, setOpenVisa] = useState(false);
          const [reissues, setReissues] = useState(null);
  const handleOpenOldQueryModal = (reissueId,modal) => {
    console.log("reissueId,modal",reissueId,modal);
    
    setReissues(reissueId);
    if(modal==="Flight") setOpenFlight(true);
    else if(modal==="Hotel") setOpenHotel(true);  
    else if(modal==="Visa") setOpenVisa(true);
    else {
      console.error("Unknown modal type:", modal);
      return;
    }
    // setOpenFlight(true);
  };
  // Add these imports at the top


// Add these state variables inside TravelBookingTabs component
const [columnMenuAnchor, setColumnMenuAnchor] = useState(null);
const [visibleColumns, setVisibleColumns] = useState(() => {
  const saved = localStorage.getItem(`${currentTabName}-columns`);
  return saved ? JSON.parse(saved) : [];
});

const handleColumnMenuClick = (event) => {
  setColumnMenuAnchor(event.currentTarget);
};

const handleColumnMenuClose = () => {
  setColumnMenuAnchor(null);
};

const handleToggleColumn = (columnField) => {
  const newVisibleColumns = visibleColumns.includes(columnField)
    ? visibleColumns.filter(field => field !== columnField)
    : [...visibleColumns, columnField];
  
  setVisibleColumns(newVisibleColumns);
  localStorage.setItem(`${currentTabName}-columns`, JSON.stringify(newVisibleColumns));
};

const handleReorderColumns = (newOrder) => {
  setVisibleColumns(newOrder);
  localStorage.setItem(`${currentTabName}-columns`, JSON.stringify(newOrder));
};

const handleResetColumns = () => {
  const defaultColumns = columnsFactory(currentTabName, {
    onStatusChange: handleStatusChange,
    onTrackQuery: handleTrackQuery,
    handleOpenDialogBox,
    handleOpenOldQueryModal
  }).map(col => col.field);
  
  setVisibleColumns(defaultColumns);
  localStorage.setItem(`${currentTabName}-columns`, JSON.stringify(defaultColumns));
};

// Add this effect to update columns when tab changes
useEffect(() => {
  const saved = localStorage.getItem(`${currentTabName}-columns`);
  if (saved) {
    setVisibleColumns(JSON.parse(saved));
  } else {
    const defaultColumns = columnsFactory(currentTabName, {
      onStatusChange: handleStatusChange,
      onTrackQuery: handleTrackQuery,
      handleOpenDialogBox,
      handleOpenOldQueryModal
    }).map(col => col.field);
    setVisibleColumns(defaultColumns);
  }
}, [currentTabName]);
  return (
    <Box sx={{ width: '100%', bgcolor: 'background.paper' }}>
      <Backdrop sx={{ color: '#fff', zIndex: theme => theme.zIndex.drawer + 1 }} open={loading}>
        <CircularProgress color="inherit" />
      </Backdrop>

      <Box elevation={2} sx={{ padding: "10px" }}>
        <Tabs value={activeTab} onChange={(e, val) => { setActiveTab(val); setStatusFilter('all'); }} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          {tabIcons.map((icon, idx) => <Tab key={idx} icon={icon} label={tabNames[idx]} />)}
        </Tabs>
      </Box>

     <Box sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
      {currentTabName==="All"?(
        <></>
      ):<>
        <Box sx={{ flexGrow: 1,mt:1, display: 'flex', gap: 2, alignItems: 'center' }}>
    <Typography variant="h6" gutterBottom sx={{ whiteSpace: 'nowrap' }}>
      Status Filter
    </Typography>
    <ToggleButtonGroup
      value={statusFilter}
      exclusive
      onChange={(e, val) => val && setStatusFilter(val)}
      size="small"
      color="primary"
    >
      <ToggleButton value="all">All</ToggleButton>
      <ToggleButton value="pending">Pending</ToggleButton>
      <ToggleButton value="IN PROGRESS">In Progress</ToggleButton>
      <ToggleButton value="ON HOLD">On Hold</ToggleButton>
      <ToggleButton value="Quote Given">Quote Given</ToggleButton>
      <ToggleButton value="completed">Completed</ToggleButton>
    </ToggleButtonGroup>
  </Box>
      </>}
  

  {/* New input for Customer Name / Mobile Number */}
  <TextField
    label="Customer Name / Mobile"
    variant="outlined"
    size="small"
    value={searchText}
    onChange={e => setSearchText(e.target.value)}
    placeholder="Search by name or mobile"
  />

  {/* New input for CNF Code */}
  <TextField
    label="CNF Code"
    variant="outlined"
    size="small"
    value={cnfCodeFilter}
    onChange={e => setCnfCodeFilter(e.target.value)}
    placeholder="Filter by CNF code"
  />

  <Button
    variant="outlined"
    startIcon={<Refresh />}
    onClick={handleRefresh}
    disabled={loading}
    size="small"
  >
    Refresh
  </Button>
  {/* <Tooltip title="Customize Columns">
    <IconButton 
      onClick={handleColumnMenuClick}
      sx={{ 
        bgcolor: 'primary.main', 
        color: 'white',
        '&:hover': {
          bgcolor: 'primary.dark',
        }
      }}
    >
      <ViewColumnIcon />
    </IconButton>
  </Tooltip> */}
  
  <ColumnCustomizationMenu
    anchorEl={columnMenuAnchor}
    open={Boolean(columnMenuAnchor)}
    onClose={handleColumnMenuClose}
    allColumns={columnsFactory(currentTabName, {
      onStatusChange: handleStatusChange,
      onTrackQuery: handleTrackQuery,
      handleOpenDialogBox,
      handleOpenOldQueryModal
    })}
    visibleColumns={visibleColumns}
    onToggleColumn={handleToggleColumn}
    onReorderColumns={handleReorderColumns}
    onResetColumns={handleResetColumns}
  />
</Box>
   <FlightOldQueryModal
        open={openFlight}
        onClose={() => setOpenFlight(false)}
        reissues={reissues}
        apiUrl={apiUrl}
      />
        <HotelOldQueryModal
        open={openHotel}
        onClose={() => setOpenHotel(false)}
        reissues={reissues}
        apiUrl={apiUrl}
      />
        <VisaQueryModal
                     open={openVisa}
                     onClose={() => setOpenVisa(false)}
                    reissues={reissues}
                    apiUrl={apiUrl}
      
                    />
      <Box sx={{ height: 600, width: '100%', p: 2 }}>
        <Paper elevation={1} sx={{ height: '550px', width: '100%' }}>
        <DataGrid
  rows={getFilteredData()}
  columns={columnsFactory(currentTabName, {
    onStatusChange: handleStatusChange,
    onTrackQuery: handleTrackQuery,
    handleOpenDialogBox,
    handleOpenOldQueryModal,statusFilter
  })}
  loading={loading}
  getRowId={row => row.id || row.BookingId || row.visa_id}
  getRowHeight={() => 'auto'}
            // pageSizeOptions={[5, 10, 25]}
            // paginationModel={{ page: 0, pageSize: 10 }}
            disableRowSelectionOnClick
  //         sx={{
  //   '& .MuiDataGrid-root': { border: 'none' },
  //   '& .MuiDataGrid-cell': { 
  //     borderBottom: '1px solid #f0f0f0',
  //     padding: '10px 12px',   // ✅ Adjust padding
  //   },
  //   '& .MuiDataGrid-columnHeaders': { 
  //     backgroundColor: '#fafafa', 
  //     borderBottom: '2px solid #e0e0e0' 
  //   },
  //   '& .MuiDataGrid-row.even-row': {
  //     backgroundColor: '#ffffff',
  //   },
  //   '& .MuiDataGrid-row.odd-row': {
  //     backgroundColor: '#d11010ff', // ✅ Light grey for odd rows
  //   },
  // }}
              sx={{
              '& .MuiDataGrid-cell': {
                borderRight: '1px solid #e0e0e0',
                borderBottom: '1px solid #e0e0e0',
                 padding: '10px 12px', 
              },
                //   '& .MuiDataGrid-cell': { 
  //     borderBottom: '1px solid #f0f0f0',
  //     padding: '10px 12px',   // ✅ Adjust padding
  //   },
              '& .MuiDataGrid-columnHeader': {
                borderRight: '1px solid #e0e0e0',
                borderBottom: '2px solid #e0e0e0',
                backgroundColor: '#2e7d32',
                color: 'white'
              },
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: '#2e7d32',
                color: 'white'
              },
              '& .future-date-row': {
                backgroundColor: '#ffcdd2', // Light red for future dates
                color: 'black',
                '&:hover': {
                  backgroundColor: '#ef9a9a', // Darker red on hover
                  
                },
              },
              '& .recent-date-row': {
                backgroundColor: '#c8e6c9', // Light green for recent dates (last 3 days)
                color: 'black',
                '&:hover': {
                  backgroundColor: '#a5d6a7', // Darker green on hover
                },
              },
              '& .older-date-row': {
                backgroundColor: '#bbdefb', // Light blue for older dates
                color: 'black',
                '&:hover': {
                  backgroundColor: '#90caf9', // Darker blue on hover
                },
              },
            }}
          />
        </Paper>
      </Box>

      <Box sx={{ p: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Showing {getFilteredData().length} {statusFilter === 'all' ? '' : statusFilter} {currentTabName} records
        </Typography>
      </Box>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>


        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogType === 'Flight' && `Flight Cities - Booking #${selectedBookingId}`}
          {dialogType === 'Hotel' && `Hotel Rooms - Booking #${selectedBookingId}`}
          {dialogType === 'Package' && `Hotel Rooms - Booking #${selectedBookingId}`}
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

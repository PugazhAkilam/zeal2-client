import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Paper,
  Chip,
  Autocomplete,
  TextField,
  DialogContent,
  Dialog,
  DialogTitle,
  DialogActions,
  Button
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { toast } from 'react-toastify';
import axios from 'axios';
import { getLocationsByBookingType } from '../../service/status';
const apiUrl = import.meta.env.VITE_API_URL;
import { formatUTCDate } from '../../helper';
import { fetchFlightBookingCities } from '../../service/bookingService';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { getStatusColor } from '../../FormTable/utils/constants';

const exportToPDF = (data, columns) => {
  const doc = new jsPDF();
  const tableColumnHeaders = columns.map(col => col.headerName);
  const tableRows = data.map(row => columns.map(col => row[col.field]));
  doc.autoTable({
    head: [tableColumnHeaders],
    body: tableRows,
  });
  doc.save("bookings_report.pdf");
};
// Usage: exportToPDF(filteredRows, columns);

const JourneyCell = ({ value }) => {
  const [expanded, setExpanded] = useState(false);

  if (!value || value.trim() === "") {
    return <span>-</span>;
  }

  const journeys = value.split(",").map(j => j.trim());
  const visibleJourneys = expanded ? journeys : journeys.slice(0, 3);

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {visibleJourneys.map((j, index) => (
        <span key={index}>{j}</span>
      ))}

      {journeys.length > 3 && (
        <button
          style={{
            marginTop: "4px",
            padding: "2px 6px",
            fontSize: "12px",
            cursor: "pointer",
            color: "#1976d2",
            border: "none",
            background: "transparent",
            textAlign: "left"
          }}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "View Less" : "View More"}
        </button>
      )}
    </div>
  );
};

const exportToExcel = (data, fileName) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = { Sheets: { data: worksheet }, SheetNames: ["data"] };
  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const fileData = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  saveAs(fileData, `${fileName}.xlsx`);
};
// Usage: exportToExcel(filteredRows, 'bookings_report');


const AdminDashboard = () => {
  const [adminList, setAdminList] = useState([]);
  const [selectedAdmin, setSelectedAdmin] = useState('all');
  const [selectedType, setSelectedType] = useState('Flight');
  const [bookingStats, setBookingStats] = useState({ completed: 0, pending: 0, inProgress: 0, cancelled: 0 });
  const [bookings, setBookings] = useState([]);

  // New state for filters
  const [hotelCountries, setHotelCountries] = useState([]);
  const [hotelCities, setHotelCities] = useState([]);
  const [visaCountries, setVisaCountries] = useState([]);
  const [flightCities, setFlightCities] = useState([]);
  const [selectedHotelCountry, setSelectedHotelCountry] = useState(null);
  const [selectedHotelCity, setSelectedHotelCity] = useState(null);
  const [selectedVisaCountry, setSelectedVisaCountry] = useState(null);
  const [selectedFlightFrom, setSelectedFlightFrom] = useState(null);
  const [selectedFlightTo, setSelectedFlightTo] = useState(null);
  const [selectedPackageCountry, setSelectedPackageCountry] = useState(null);
  const [selectedPackageCity, setSelectedPackageCity] = useState(null);
  const [internationalData, setInternationalData] = useState({});
  const [countries, setCountries] = useState([]);

  console.log("bookingstats", bookingStats);
    const [selectedBookingId, setSelectedBookingId] = useState(null);
    const [dialogType, setDialogType] = useState('');
    const [flightCitiess, setFlightCitiess] = useState([]);
    const [hotelRooms, setHotelRooms] = useState([]);
    const [dialogOpen, setDialogOpen] = useState(false);
   const handleOpenDialogBox = async (id,type) => {
        try {
          console.log('Opening dialog box for row:', id);
      
          setSelectedBookingId(id);
      
          if (type === 'Flight') {
            setDialogType('Flight');
            const response = await fetchFlightBookingCities(id);
            if (Array.isArray(response.data)) {
              setFlightCitiess(response.data);
            } else {
              setFlightCitiess([]);
            }
          } 
          // else if (rowData.BookingType === 'Hotel') {
          //   setDialogType('Hotel');
          //   const response = await fetchHotelBookingRooms(rowData.id,rowData.SourceType);
          //   if (Array.isArray(response.data)) {
          //     setHotelRooms(response.data);
          //   } else {
          //     setHotelRooms([]);
          //   }
          // }
          // else if (rowData.BookingType === 'Package') {
          //   setDialogType('Package');
          //   console.log("sdfdsf",rowData.SourceType);
            
          //  const response = await fetchHotelBookingRooms(rowData.id,rowData.SourceType);
          //   if (Array.isArray(response.data)) {
          //     setHotelRooms(response.data);
          //   } else {
          //     setHotelRooms([]);
          //   }
          // }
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

  useEffect(() => {
    fetchAdmins();
    fetchBookings();
  }, [selectedAdmin, selectedType, selectedHotelCountry, selectedHotelCity, selectedVisaCountry, selectedFlightFrom, selectedFlightTo, selectedPackageCountry, selectedPackageCity]);

  useEffect(() => {
    fetchFilterOptions();
  }, [selectedType]);

  const fetchAdmins = async () => {
    try {
      const response = await axios.get(`${apiUrl}/auth/anchors`, {
        withCredentials: true,
      });
      setAdminList(response.data.data);
    } catch (error) {
      console.error("Error fetching admins:", error);
    }
  };

  const fetchFilterOptions = async () => {
    try {
      if (selectedType === 'Hotel' || selectedType === 'Package') {
        const countryResponse = await axios.get(`${apiUrl}/v2/bookings/hotelcountries`);
        setHotelCountries(countryResponse.data.data);
        const cityResponse = await axios.get(`${apiUrl}/v2/bookings/hotelcities`);
        setHotelCities(cityResponse.data.data);
      } else if (selectedType === 'Visa') {
        const visaCountryResponse = await axios.get(`${apiUrl}/v2/bookings/visacountries`);
        setVisaCountries(visaCountryResponse.data.data);
      } else if (selectedType === 'Flight') {
        const flightCitiesResponse = await axios.get(`${apiUrl}/v2/bookings/flightcities`);
        setFlightCities(flightCitiesResponse.data.data);
      }
    } catch (error) {
      console.error("Error fetching filter options:", error);
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await axios.get(`${apiUrl}/bookings/admin`, {
        params: {
          admin: selectedAdmin,
          type: selectedType,
          hotelCountry: selectedHotelCountry,
          hotelCity: selectedHotelCity,
          visaCountry: selectedVisaCountry,
          flightFrom: selectedFlightFrom,
          flightTo: selectedFlightTo,
          packageCountry: selectedPackageCountry,
          packageCity: selectedPackageCity,
          
        },
        withCredentials: true,
      });

      const data = response.data;
      setBookings(data);

      let completed = 0;
      let pending = 0;
      let inProgress = 0;
      let onHold = 0;
      let quoteGiven = 0;
      let cancelled = 0;

      data.forEach(b => {
        const statuses = [
          b.querStatus
        
        ].filter(Boolean).map(s => s.toUpperCase());

        if (statuses.includes('COMPLETED') || statuses.includes('CONFIRMED') || statuses.includes('APPROVED')) {
          completed++;
        } else if (statuses.includes('CANCELLED') || statuses.includes('REJECTED')) {
          cancelled++;
        } else if (statuses.includes('PENDING')) {
          pending++;
        } else if (statuses.includes('QUOTE GIVEN')) {
          quoteGiven++;
        } else if (statuses.includes('IN PROGRESS') || statuses.includes('IN PROCESS')) {
          inProgress++;
        } else if (statuses.includes('ON HOLD')) {
          onHold++;
        } else {
          pending++;
        }
      });
      setBookingStats({ completed, pending, inProgress, cancelled, quoteGiven, onHold });
    } catch (error) {
      console.error("Error fetching bookings:", error);
    }
  };

  console.log("bookings", bookings);

  const statusTemplate = (params) => {
    const statusData = params.value || 'null';
    const status = statusData.toLowerCase();
    let chipColor;
    
    switch (status) {
      case 'completed':
      case 'confirmed':
      case 'approved':
        chipColor = 'success';
        break;
      case 'on hold':
      case 'cancelled':
        chipColor = 'error';
        break;
      case 'pending':
        chipColor = 'warning';
        break;
      case 'quote given':
        chipColor = 'secondary'
        break;
      case 'in process':
        chipColor = 'secondary';
        break;
      case 'in progress':
        chipColor = 'primary'
        break;
      default:
        chipColor = 'light';
        break;
    }
    return <Chip label={statusData} color={chipColor}   variant="outlined"  sx={{ fontSize: '12px' }} />
  }

  
 const getColumns = () => {
    const baseColumns = [
   
      {
      field: 'BookingIdss',
      headerName: 'BookingIds',
      width: 100,
      renderCell: (params) => {
          const id=params.row.bookingId;
          const type=params.row.type;
          console.log("ID",id);
          
        return(
          <>{type}-{id}</>
        )
      }
    },
      { field: 'customer', headerName: 'Customer', width: '120' },
      { field: 'phNo', headerName: 'Mobile Number', width: '120' },
      { field: 'type', headerName: 'Category', width: '120' },
        { field: 'querStatus', headerName: 'Update_Status', width: '150', renderCell: statusTemplate },
      { field: 'status', headerName: 'Current_Status', width: '150', renderCell: statusTemplate },
      { field: 'admin', headerName: 'Person name', width: '120' },
      { field: 'date', headerName: 'Date', width: '200' },
    ];

    const statusColumn = {
      field: 'type',
      headerName: 'Category',
      width: 110,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          color={getStatusColor(params.value)} 
          size="small" 
          variant="outlined"
        />
      )
    };
    const journeyColumn = {
      field: 'FlightCity',
      headerName: 'Journey',
     flex:1,
      renderCell: (params) => <JourneyCell value={params.row.FlightCity} />
    };

    const hotelPackageColumn = {
      field: 'NoCity',
      headerName: 'Country and City',
    flex:1,
      renderCell: (params) => {
        const value = params.row.NoCity;
        if (!value || value.trim() === "") {
          return <span>-</span>;
        }
        const parts = value.split(",").map(p => p.trim());
        return (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {parts.map((p, index) => {
              const [country, city] = p.split("--").map(x => x.trim());
              return (
                <span key={index}>
                  {index + 1}. {country} - {city}
                </span>
              );
            })}
          </div>
        );
      }
    };

    const visaColumn = { 
      field: 'countries', 
      headerName: 'Countries', 
       flex:1,
    };

    switch (selectedType) {
      case 'Flight':
        return [...baseColumns, journeyColumn];
      case 'Hotel':
      case 'Package':
        return [...baseColumns, hotelPackageColumn];
      case 'Visa':
        return [...baseColumns, visaColumn];
      case 'all':
        return [...baseColumns, journeyColumn, hotelPackageColumn, visaColumn];
      default:
        return baseColumns;
    }
  };

const paginationModel = { page: 0, pageSize: 50 };

  const rows = bookings.map((booking, index) => ({
    id: index + 1,
    bookingId:booking.id || booking.BookingId || booking.visa_id,
    customer: booking.customername || booking.CustomerName || "null",
    phNo: booking.mobilenumber || booking.mobile_number || booking.mobileNumber || "null",
    type: booking.type,
    querStatus: booking.querStatus || "null",
    status: booking.bookingStatus || booking.BookingStatus || booking.visa_status || booking.Status || "null",
    admin: booking.user_Name || "null",
     date: formatUTCDate(
    booking.createdAt || booking.CreatedOn || booking.created_on,
   
),

 tripType:booking.tripType || "null",
  fareType:booking.fareType || "null",
  pnrCode:booking.cnfCode || "null",
FlightCity:booking.FlightCity,
countries:booking.countries,
NoCity:booking.NoCity
  }))

// Add this near other useState declarations
const [searchQuery, setSearchQuery] = useState('');

// Replace the existing filter function with this updated version
const filteredRows = rows.filter(row => {
  const query = searchQuery.toLowerCase();
  const nameMatch = row.customer.toLowerCase().includes(query);
  const mobileMatch = row.phNo.toLowerCase().includes(query);
  return nameMatch || mobileMatch; // Changed from AND to OR
});

  return (
    <Box p={3}>
      {/* <Box display="flex" gap={2} mb={2} flexWrap="wrap">
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Filter by Anchor</InputLabel>
          <Select
            value={selectedAdmin}
            label="Filter by Anchor"
            onChange={(e) => setSelectedAdmin(e.target.value)}
          >
            <MenuItem value="all">All Anchor</MenuItem>
            {adminList.map(admin => (
              <MenuItem key={admin.User_Id} value={admin.user_Code}>{admin.user_Name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box> */}
      <Box display="flex" gap={2} mb={2} flexWrap="wrap">
  <FormControl sx={{ minWidth: 200 }}>
    <InputLabel>Filter by Anchor</InputLabel>
    <Select
      value={selectedAdmin}
      label="Filter by Anchor"
      onChange={(e) => setSelectedAdmin(e.target.value)}
    >
      <MenuItem value="all">All Anchor</MenuItem>
      {adminList.map(admin => (
        <MenuItem key={admin.User_Id} value={admin.user_Code}>{admin.user_Name}</MenuItem>
      ))}
    </Select>
  </FormControl>

  {/* Add these new search fields */}
  


      <Typography variant="h6" gutterBottom>
        Bookings Overview
      </Typography>

      <Box display="flex" gap={1} mb={2}>
        <Chip
          label="All Types"
          onClick={() => setSelectedType('all')}
          color={selectedType === 'all' ? 'primary' : 'default'}
          variant={selectedType === 'all' ? 'filled' : 'outlined'}
          clickable
        />
        <Chip
          label="Flight"
          onClick={() => setSelectedType('Flight')}
          color={selectedType === 'Flight' ? 'primary' : 'default'}
          variant={selectedType === 'Flight' ? 'filled' : 'outlined'}
          clickable
        />
        <Chip
          label="Hotel"
          onClick={() => setSelectedType('Hotel')}
          color={selectedType === 'Hotel' ? 'primary' : 'default'}
          variant={selectedType === 'Hotel' ? 'filled' : 'outlined'}
          clickable
        />
      
        <Chip
          label="Package"
          onClick={() => setSelectedType('Package')}
          color={selectedType === 'Package' ? 'primary' : 'default'}
          variant={selectedType === 'Package' ? 'filled' : 'outlined'}
          clickable
        />
          <Chip
          label="Visa"
          onClick={() => setSelectedType('Visa')}
          color={selectedType === 'Visa' ? 'primary' : 'default'}
          variant={selectedType === 'Visa' ? 'filled' : 'outlined'}
          clickable
        />
      </Box></Box>

      <Box display="flex" gap={2} mb={2} flexWrap="wrap">
        {selectedType === 'Hotel' && (
          <>
            <Autocomplete
              options={hotelCountries}
              value={selectedHotelCountry}
              onChange={(event, newValue) => setSelectedHotelCountry(newValue)}
              renderInput={(params) => <TextField {...params} label="Hotel Country" sx={{ minWidth: 200 }} />}
            />
            <Autocomplete
              options={hotelCities}
              value={selectedHotelCity}
              onChange={(event, newValue) => setSelectedHotelCity(newValue)}
              renderInput={(params) => <TextField {...params} label="Hotel City" sx={{ minWidth: 200 }} />}
            />
          </>
        )}

        {selectedType === 'Visa' && (
          <Autocomplete
            options={visaCountries}
            value={selectedVisaCountry}
            onChange={(event, newValue) => setSelectedVisaCountry(newValue)}
            renderInput={(params) => <TextField {...params} label="Visa Country" sx={{ minWidth: 200 }} />}
          />
        )}

        {selectedType === 'Flight' && (
          <>
            <Autocomplete
              options={flightCities}
              value={selectedFlightFrom}
              onChange={(event, newValue) => setSelectedFlightFrom(newValue)}
              renderInput={(params) => <TextField {...params} label="Flight From" sx={{ minWidth: 200 }} />}
            />
            <Autocomplete
              options={flightCities}
              value={selectedFlightTo}
              onChange={(event, newValue) => setSelectedFlightTo(newValue)}
              renderInput={(params) => <TextField {...params} label="Flight To" sx={{ minWidth: 200 }} />}
            />
          </>
        )}


        {selectedType === 'Package' && (
          <>
            <Autocomplete
              options={hotelCountries}
              value={selectedPackageCountry}
              onChange={(event, newValue) => setSelectedPackageCountry(newValue)}
              renderInput={(params) => <TextField {...params} label="Package Country" sx={{ minWidth: 200 }} />}
            />
            <Autocomplete
              options={hotelCities}
              value={selectedPackageCity}
              onChange={(event, newValue) => setSelectedPackageCity(newValue)}
              renderInput={(params) => <TextField {...params} label="Package City" sx={{ minWidth: 200 }} />}
            />
          </>
        )}
      </Box>

      <Typography variant="h6" gutterBottom>Query Update ({bookingStats.pending + bookingStats.inProgress + bookingStats.completed + bookingStats.onHold + bookingStats.quoteGiven})</Typography>
      <Grid container spacing={2}>

        <Grid item xs={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Pending Bookings</Typography>
              <Typography variant="h5" color="orange">{bookingStats.pending}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography variant="h6">In-Progress Bookings</Typography>
              <Typography variant="h5" color="green">{bookingStats.inProgress}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography variant="h6">On-Hold Bookings</Typography>
              <Typography variant="h5" color="green">{bookingStats.onHold}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography variant="h6"> Quote Given</Typography>
              <Typography variant="h5" color="green">{bookingStats.quoteGiven}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Completed Bookings</Typography>
              <Typography variant="h5" color="green">{bookingStats.completed}</Typography>
            </CardContent>
          </Card>
        </Grid>


      </Grid>

      <Box mt={4}>
       <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" ,mb:2}}>
  {/* Left side */}
  <Typography variant="h6" gutterBottom>
    Bookings Overview
  </Typography>

  {/* Right side filters */}
  <Box sx={{ display: "flex", gap: 2 }}>
    <TextField
      size="small"
      label="Search by Name or Mobile"
      variant="outlined"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      sx={{ minWidth: 300 }}
      placeholder="Enter name or mobile number..."
    />
    <Box sx={{ mb: 2, display: "flex", gap: 2 }}>
  <Button
    variant="outlined"
    onClick={() => exportToExcel(filteredRows, 'bookings_report')}
  >
    Export Excel
  </Button>
  {/* <Button
    variant="outlined"
    onClick={() => exportToPDF(filteredRows, columns)}
  >
    Export PDF
  </Button> */}
</Box>

  </Box>
</Box>

     
       
        <Paper sx={{ width: '100%', height: "500px" }}>
          <DataGrid
           rows={filteredRows}
               columns={getColumns()}
            initialState={{ pagination: { paginationModel } }}
            pageSizeOptions={[25, 50, 100]}
          
            getRowId={(row) => row.id || Math.random().toString()}
               getRowHeight={() => 'auto'}
              sx={{
              '& .MuiDataGrid-cell': {
                borderRight: '1px solid #e0e0e0',
                borderBottom: '1px solid #e0e0e0',
                 padding: '10px 12px', 
              },
                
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

        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogType === 'Flight' && `Flight Cities - Booking #${selectedBookingId}`}
          {dialogType === 'Hotel' && `Hotel Rooms - Booking #${selectedBookingId}`}
          {dialogType === 'Package' && `Hotel Rooms - Booking #${selectedBookingId}`}
        </DialogTitle>
        <DialogContent>
          {dialogType === 'Flight' && (
            <>
              {flightCitiess.length > 0 ? (
                <ul>
                  {flightCitiess.map((city, index) => (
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
      
       
            
         
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} color="primary" variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
      </Box>
    </Box>
  );
};

export default AdminDashboard;

import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  CircularProgress,
  FormControl,
  InputLabel,
  OutlinedInput,
  InputAdornment,
  IconButton,
  Tabs,
  Tab,
  Card,
  CardContent,
  Grid,
  MenuItem,
  TablePagination // Import TablePagination
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import axios from 'axios';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';
import api from '../../service/api';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import SearchIcon from '@mui/icons-material/Search';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { styled } from '@mui/material/styles';
import { formatDate } from '../../utils/dateFormat';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import * as XLSX from 'xlsx';

// Add this styled component after the imports
const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

function AdminManagement() {
  // State for dialog
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [admins, setAdmins] = useState([]);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState(null);
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [userTypeId, setUserTypeId] = useState(2); // Default: Admin
  const [showPassword, setShowPassword] = useState(false);

  // Filter state (now corresponds to tab value)
  const [selectedTab, setSelectedTab] = useState('All'); // 'All', '2' (Admin), '3' (Anchor), '1' (Customer)

  // Search state
  const [searchTerm, setSearchTerm] = useState('');


  
// Add these new states in the AdminManagement component
const [passportFile, setPassportFile] = useState(null);
const [gstFile, setGstFile] = useState(null);
const [passportDetails, setPassportDetails] = useState({
  number: '',
  name: '',
  dob: null,
  issueDate: null,
  expiryDate: null,
  nationality: ''
});
const [gstDetails, setGstDetails] = useState({
  number: '',
  companyName: '',
  email: '',
  address: ''
});
const [showPassportFields, setShowPassportFields] = useState(false);
const [showGSTFields, setShowGSTFields] = useState(false);


  // Add state for edit mode
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState(null);

  // Pagination states
  const [page, setPage] = useState(0); // Current page, 0-indexed
  const [rowsPerPage, setRowsPerPage] = useState(10); // Rows per page



  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  // Fetch admins on component mount
  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const response = await api.get('/auth/admins');
      setAdmins(response.data.data);
    } catch (error) {
      console.error('Error fetching admins:', error);
      toast.error('Failed to fetch admin list');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = () => {
    setIsEditMode(false);
    setOpenDialog(true);
  };

  // Add function to handle edit button click
  const handleEditAdmin = (admin) => {
     console.log("admin",admin);
     
    setIsEditMode(true);
    setEditingAdminId(admin.User_Id);
   console.log( typeof admin.gst_Number);
   
    if(admin.gst_Number==null){
      setShowGSTFields(false)
    }
   if(admin.passport_Number==null){
    setShowPassportFields(false)
   }
    if(admin.gst_Number){
      setShowGSTFields(true)
    }
   if(admin.passport_Number){
    setShowPassportFields(true)
   }
    // Set passport details
    setPassportDetails({
      number: admin.passport_Number || '',
      name: admin.passport_name || '',
      dob: admin.dob ? dayjs(admin.passport_Dob) : null,
      issueDate: admin.passport_issueDate ? dayjs(admin.passport_issueDate) : null,
      expiryDate: admin.passport_expiryDate ? dayjs(admin.passport_expiryDate) : null,
      nationality: admin.nationality || ''
    });
    setGstDetails({
      number: admin.gst_Number || '',
      companyName: admin.company_Name || '',
      email: admin.user_Email || '',
      address: admin.gst_Address || ''
    })

    // Set form values with admin data
    setName(admin.user_Name);
    setEmail(admin.user_Email);
    setDob(dayjs(admin.dob)); // Convert to dayjs object for DatePicker
    setMobileNumber(admin.mobileNumber);
    setPassword(admin.password);
    setUserTypeId(admin.userType_Id); // Set user type for editing
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    // Reset form fields
    setName('');
    setEmail('');
    setDob(null);
    setMobileNumber('');
    setPassword('');
    setUserTypeId(2); // Reset to default Admin
    setIsEditMode(false);
    setEditingAdminId(null);
    setPassportDetails({
      number: '',
      name: '',
      dob: null,
      issueDate: null,
      expiryDate: null,
      nationality: ''
    });
    setGstDetails({
      number: '',
      companyName: '',
      email: '',
      address: ''
    });
  };

  const handleSubmit = async () => {
    try {
      if (!name || !mobileNumber ||  !userTypeId) {
        toast.error('Please fill all required fields');
        return;
      }

      setLoading(true);
      const formattedDob = dayjs(dob).format('YYYY-MM-DD');
      //const formattedIssueDate = dayjs(passportDetails.issueDate).format('YYYY-MM-DD');
      //const formattedExpiryDate = dayjs(passportDetails.expiryDate).format('YYYY-MM-DD');
      const formattedPassportDetails = {
  ...passportDetails,
  issueDate: passportDetails.issueDate
    ? dayjs(passportDetails.issueDate).format("YYYY-MM-DD")
    : null,
  expiryDate: passportDetails.expiryDate
    ? dayjs(passportDetails.expiryDate).format("YYYY-MM-DD")
    : null,
  dob: passportDetails.dob
    ? dayjs(passportDetails.dob).format("YYYY-MM-DD")
    : null,
};
      
      if (isEditMode) {
        // Update existing admin
        await api.put(`/auth/admin/${editingAdminId}`, {
          name,
          email,
          password,
          dob: formattedDob,
          mobile: mobileNumber,
          userType_Id: userTypeId,
         passportDetails: formattedPassportDetails,
          gstDetails
        });

        toast.success('User updated successfully');
      } else {
        // Create new admin
        await api.post('/auth/registerbyadmin', {
          name,
          email,
          password,
          dob: formattedDob,
          mobile: mobileNumber,
          userType_Id: userTypeId,
         passportDetails: formattedPassportDetails,
          gstDetails
        });

        toast.success('User created successfully');
      }

      handleCloseDialog();
      fetchAdmins(); // Refresh the admin list
    } catch (error) {
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} user:`, error);
      toast.error(error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} user`);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (adminId, currentStatus) => {
    try {
      setLoading(true);
      await api.put(`/auth/admin/${adminId}/status`, {
        active: !currentStatus
      });

      toast.success('User status updated successfully');
      fetchAdmins(); // Refresh the admin list
    } catch (error) {
      console.error('Error updating user status:', error);
      toast.error('Failed to update user status');
    } finally {
      setLoading(false);
    }
  };

  // Function to get user type name from ID
  const getUserTypeName = (id) => {
    switch (id) {
      case 4:
        return 'Customer';
      case 2:
        return 'Admin';
      case 3:
        return 'Anchor';
      case 1: // Assuming UserType_Id 1 also maps to Customer based on your MenuItem
        return 'Customer';
      default:
        return 'Unknown';
    }
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
    setPage(0); // Reset page when changing tabs
  };

  // Handle page change for TablePagination
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  // Handle rows per page change for TablePagination
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Reset page to 0 when rows per page changes
  };
  console.log("selected tap",selectedTab);
  
  // Memoize counts for performance
  const { totalUsers, adminCount, anchorCount, customerCount, activeUsersCount } = useMemo(() => {
    const total = admins.length;
    const adminC = admins.filter(admin => admin.userType_Id === 2).length;
    const anchorC = admins.filter(admin => admin.userType_Id === 3).length;
    const customerC = admins.filter(admin => admin.userType_Id === 4).length;
    const activeC = admins.filter(admin => admin.active_Flag === 1 || admin.active_Flag === true).length;
    return {
      totalUsers: total,
      adminCount: adminC,
      anchorCount: anchorC,
      customerCount: customerC,
      activeUsersCount: activeC,
    };
  }, [admins]);

  // Filtered admins based on selectedTab and searchTerm, then paginated
  const paginatedAdmins = useMemo(() => {
    let currentFiltered = admins;

    // Filter by tab
    if (selectedTab !== 'All') {
      // Ensure the value is correctly parsed to integer
      currentFiltered = currentFiltered.filter(admin => admin.userType_Id === parseInt(selectedTab));
    }

    // Filter by search term
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      currentFiltered = currentFiltered.filter(admin =>
        admin.user_Name.toLowerCase().includes(lowerCaseSearchTerm) ||
        admin.mobileNumber.includes(lowerCaseSearchTerm)
      );
    }

    // Apply pagination
    return currentFiltered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [admins, selectedTab, searchTerm, page, rowsPerPage]);

  // Get total count of filtered admins (before pagination) for TablePagination component
  const totalFilteredAdminsCount = useMemo(() => {
    let countFiltered = admins;
    if (selectedTab !== 'All') {
      countFiltered = countFiltered.filter(admin => admin.userType_Id === parseInt(selectedTab));
    }
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      countFiltered = countFiltered.filter(admin =>
        admin.user_Name.toLowerCase().includes(lowerCaseSearchTerm) ||
        admin.mobileNumber.includes(lowerCaseSearchTerm)
      );
    }
    return countFiltered.length;
  }, [admins, selectedTab, searchTerm]);
  
  const handleUserTypeChange=()=>{
    setShowPassportFields(false)
  setShowGSTFields(false)
  }

  // Add this function inside the AdminManagement component
const exportCustomerData = () => {
  // Filter only customer data
  const customerData = admins.filter(admin => admin.userType_Id === 4);
  
  // Transform data for export
  const dataToExport = customerData.map(customer => ({
    'Name': customer.user_Name || '',
    'Mobile Number': customer.mobileNumber || '',
    'GST Number': customer.gst_Number || '',
    'Company Name': customer.company_Name || '',
    'GST Email': customer.user_Email || '',
    'GST Address': customer.gst_Address || '',
    'Passport Number': customer.passport_Number || '',
    'Passport Name': customer.passport_name || '',
    'Date of Birth': customer.dob ? dayjs(customer.dob).format('DD-MM-YYYY') : '',
    'Passport Issue Date': customer.passport_issueDate ? dayjs(customer.passport_issueDate).format('DD-MM-YYYY') : '',
    'Passport Expiry Date': customer.passport_expiryDate ? dayjs(customer.passport_expiryDate).format('DD-MM-YYYY') : '',
    'Nationality': customer.nationality || '',
  
  }));

  // Create workbook and worksheet
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(dataToExport);

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'Customers');

  // Generate filename with current date
  const fileName = `Customer_Data_${dayjs().format('DD-MM-YYYY')}.xlsx`;

  // Save file
  XLSX.writeFile(wb, fileName);
};

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3} mt={5}>
        <Typography variant="h6" gutterBottom>
          User Management
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={handleOpenDialog}
        >
          Create User
        </Button>
      </Stack>

      {/* Summary Cards */}
      <Grid container spacing={2} mb={4}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card elevation={2}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" color="primary">{totalUsers}</Typography>
              <Typography variant="subtitle2" color="text.secondary">Total Users</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card elevation={2}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" sx={{ color: '#8e44ad' }}>{adminCount}</Typography>
              <Typography variant="subtitle2" color="text.secondary">Admins</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card elevation={2}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" sx={{ color: '#e67e22' }}>{anchorCount}</Typography>
              <Typography variant="subtitle2" color="text.secondary">Anchors</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card elevation={2}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" sx={{ color: '#3498db' }}>{customerCount}</Typography>
              <Typography variant="subtitle2" color="text.secondary">Customers</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card elevation={2}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" sx={{ color: '#27ae60' }}>{activeUsersCount}</Typography>
              <Typography variant="subtitle2" color="text.secondary">Active Users</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

     {/* Common Box with Tabs (left) and Search (right) */}
<Box
  sx={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    mb: 3,
  }}
>
  {/* User Type Filter Tabs */}
  <Tabs
    value={selectedTab}
    onChange={handleTabChange}
    aria-label="User type filter tabs"
    sx={{ borderBottom: 1, borderColor: "divider" }}
  >
    <Tab label="All Users" value="All" />
    <Tab label="Admins" value="2" />
    <Tab label="Anchors" value="3" />
    <Tab label="Customers" value="4" />
  </Tabs>

  {/* Search Input */}
 <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
    {selectedTab === '4' && (
      <Button
        variant="outlined"
        startIcon={<FileDownloadIcon />}
        onClick={exportCustomerData}
      >
        Export Customers
      </Button>
    )}
    
    <TextField
      size="small"
      label="Search by Name or Mobile Number"
      variant="outlined"
      value={searchTerm}
      onChange={(e) => {
        setSearchTerm(e.target.value);
        setPage(0);
      }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon />
          </InputAdornment>
        ),
      }}
      sx={{ minWidth: 300 }}
    />
  </Box>
</Box>

      {/* Admin List Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead  sx={{
    backgroundColor: "green",
    "& .MuiTableCell-root": {
      color: "white",
      fontWeight: "bold", // optional, makes header text bold
    },
  }}>
            <TableRow>
              {selectedTab ==='All' && (   <TableCell>UserType</TableCell>)}
           
             {selectedTab !=4 && (
              <>
               <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Mobile Number</TableCell>
              <TableCell>DOB</TableCell>
              </>
             )}
             

              {selectedTab==4 && (
                <>
                 <TableCell>Name</TableCell>
                     <TableCell>Mobile Number</TableCell>
              <TableCell>GST Number</TableCell>
              <TableCell>Company Name</TableCell>
              <TableCell>GST Email</TableCell>
               <TableCell>GST Address</TableCell>
              <TableCell>Passport Number</TableCell>
              <TableCell>Name as per  passport</TableCell>
              <TableCell>DOB</TableCell>
                <TableCell>Issue Date</TableCell>
                  <TableCell>Expiry Date</TableCell>
                    <TableCell>Nationality</TableCell>
                </>
           
              )}
               
              <TableCell>Active</TableCell>
              <TableCell>Edit</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : paginatedAdmins.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No users found for the selected filters.
                </TableCell>
              </TableRow>
            ) : (
              paginatedAdmins.map((admin) => (
                <TableRow key={admin.User_Id}  sx={{
        "&:nth-of-type(even)": {
          backgroundColor: "#f5f5f5", // light gray
        },
      }} >
                {selectedTab ==='All' && ( <TableCell>{getUserTypeName(admin.userType_Id)}</TableCell>)} 
                
                     {selectedTab !=4 && (
                      <>
                       <TableCell>{admin.user_Name}</TableCell>
                  <TableCell>{admin.user_Email || "null"}</TableCell>
                  <TableCell>{admin.mobileNumber}</TableCell>
               <TableCell>
  {formatDate(admin.dob)}
</TableCell>
 {/* Format DOB for display */}
                  
                      </>
                     )}


                 
              {selectedTab==4 && (
                <>
               <TableCell>{admin.user_Name}</TableCell>
                   <TableCell>{admin.mobileNumber}</TableCell>
         <TableCell>{admin.gst_Number}</TableCell>
          <TableCell>{admin.company_Name}</TableCell>
              <TableCell>{admin.user_Email}</TableCell>
             <TableCell>{admin.gst_Address}</TableCell>
       <TableCell>{admin.passport_Number}</TableCell>
               <TableCell>{admin.passport_name}</TableCell>
                  <TableCell>  {formatDate(admin.dob)}
                  </TableCell>
                     <TableCell>  {formatDate(admin.passport_issueDate)}
                    </TableCell>
                        <TableCell>{formatDate(admin.passport_expiryDate)}</TableCell>
 
                    <TableCell>{admin.nationality}</TableCell>
                </>
           
              )}
                  
                  <TableCell>
                    <Checkbox
                      checked={admin.active_Flag === 1 || admin.active_Flag === true}
                      onChange={() => handleToggleActive(admin.User_Id, admin.active_Flag === 1 || admin.active_Flag === true)}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleEditAdmin(admin)}
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Table Pagination */}
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={totalFilteredAdminsCount}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />

      {/* Create/Edit Admin Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{isEditMode ? 'Edit User' : 'Create New User'}</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 2 }}>
              <TextField
              select
              fullWidth
              margin="normal"
              label="User Type"
              value={userTypeId}

              onChange={e => setUserTypeId(Number(e.target.value))}
              onClick={handleUserTypeChange}
              required
            >
              <MenuItem value={4}>Customer</MenuItem> {/* Changed 1 to 4 for consistency with getUserTypeName */}
              <MenuItem value={2}>Admin</MenuItem>
              <MenuItem value={3}>Anchor</MenuItem>
            </TextField>
            <TextField
              fullWidth
              margin="normal"
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
       
           {userTypeId !==4 && (
<TextField
              fullWidth
              margin="normal"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
           )} 
         {!isEditMode && userTypeId !==4  && (
     <FormControl fullWidth margin="normal" variant="outlined">
     <InputLabel htmlFor="password">Password</InputLabel>
     <OutlinedInput
       id="password"
       name="password"
       type={showPassword ? 'text' : 'password'}
       value={password}
       onChange={(e) => setPassword(e.target.value)}
       endAdornment={
         <InputAdornment position="end">
           <IconButton
             aria-label="toggle password visibility"
             onClick={handleClickShowPassword}
             onMouseDown={handleMouseDownPassword}
             edge="end"
           >
             {showPassword ? <VisibilityOff /> : <Visibility />}
           </IconButton>
         </InputAdornment>
       }
       label="Password"
     />
   </FormControl>
         )}
          
 {userTypeId !==4 && (

<LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                label="Date of Birth"
                value={dob}
                onChange={(newValue) => setDob(newValue)}
                renderInput={(params) => (
                  <TextField {...params} fullWidth margin="normal" required />
                )}
                sx={{ width: '100%', mt: 2, mb: 1 }}
              />
            </LocalizationProvider>
 )}
            
          
            <TextField
              fullWidth
              margin="normal"
              label="Mobile Number"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              required
            />
            {userTypeId === 4 && ( // Show only for Customer type
  <Box sx={{ mt: 2 }}>
    <Typography variant="subtitle1" gutterBottom>Additional Details</Typography>
      
         {/* GST Section */}
    <Box>
      <Button
        component="label"
        variant="outlined"
        startIcon={<CloudUploadIcon />}
        sx={{ mb: 1 }}
        onClick={() => setShowGSTFields(true)}
      >
        Add GST
        {/* <VisuallyHiddenInput 
          type="file" 
          onChange={(e) => {
            setGstFile(e.target.files[0]);
            setShowGSTFields(true);
          }}
        /> */}
      </Button>

      {showGSTFields && (
        <Stack spacing={2}>
          <TextField
            fullWidth
            label="GST Number"
            value={gstDetails.number}
            onChange={(e) => setGstDetails({...gstDetails, number: e.target.value})}
          />
          <TextField
            fullWidth
            label="Company Name"
            value={gstDetails.companyName}
            onChange={(e) => setGstDetails({...gstDetails, companyName: e.target.value})}
          />
          <TextField
            fullWidth
            label="GST Email"
            value={gstDetails.email}
            onChange={(e) => setGstDetails({...gstDetails, email: e.target.value})}
          />
          <TextField
            fullWidth
            multiline
            rows={3}
            label="GST Address"
            value={gstDetails.address}
            onChange={(e) => setGstDetails({...gstDetails, address: e.target.value})}
          />
        </Stack>
      )}
    </Box>
    {/* Passport Section */}
    <Box sx={{ mt: 2 }}>
      <Button
        component="label"
        variant="outlined"
        startIcon={<CloudUploadIcon />}
        sx={{ mb: 1 }}
        onClick={() => setShowPassportFields(true)}
      >
        Add Passport
        {/* <VisuallyHiddenInput 
          type="file" 
          onChange={(e) => {
            setPassportFile(e.target.files[0]);
            setShowPassportFields(true);
          }}
        /> */}
      </Button>
      
      {showPassportFields && (
        <Stack spacing={2}>
          <TextField
            fullWidth
            label="Passport Number"
            value={passportDetails.number}
            onChange={(e) => setPassportDetails({...passportDetails, number: e.target.value})}
          />
          <TextField
            fullWidth
            label="Name as per Passport"
            value={passportDetails.name}
            onChange={(e) => setPassportDetails({...passportDetails, name: e.target.value})}
          />
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label="Date of Birth"
              value={passportDetails.dob}
              onChange={(newValue) => setPassportDetails({...passportDetails, dob: newValue})}
              renderInput={(params) => <TextField {...params} fullWidth />}
            />
            <DatePicker
              label="Issue Date"
              value={passportDetails.issueDate}
              onChange={(newValue) => setPassportDetails({...passportDetails, issueDate: newValue})}
              renderInput={(params) => <TextField {...params} fullWidth />}
            />
            <DatePicker
              label="Expiry Date"
              value={passportDetails.expiryDate}
              onChange={(newValue) => setPassportDetails({...passportDetails, expiryDate: newValue})}
              renderInput={(params) => <TextField {...params} fullWidth />}
            />
          </LocalizationProvider>
          <TextField
            fullWidth
            label="Nationality"
            value={passportDetails.nationality}
            onChange={(e) => setPassportDetails({...passportDetails, nationality: e.target.value})}
          />
        </Stack>
      )}
    </Box>

 
  </Box>)}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="primary"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update' : 'Create')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AdminManagement;
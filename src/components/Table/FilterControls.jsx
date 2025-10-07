import React from 'react';
import { Box, Button, TextField, ToggleButton, ToggleButtonGroup,IconButton } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

const FilterControls = ({
  bookingType,
  setBookingType,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  searchQuery,
  setSearchQuery,
  handleSearch,
  handleClear,
  activeTab,
  cnfCode,
  seCnfCode,
  handleOpenColMenu,
  getIconForBookingType
}) => {
  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
      <ToggleButtonGroup
        value={bookingType}
        exclusive
       onChange={(e, newValue) => {
    if (newValue !== null) {
      setBookingType(newValue);
    }
  }}
        aria-label="booking type"
      >
        <ToggleButton value="all">All</ToggleButton>
        <ToggleButton value="flight" >Flight</ToggleButton>
        <ToggleButton value="hotel">Hotel</ToggleButton>
        <ToggleButton value="package">Package</ToggleButton>
        {/* <ToggleButton value="travelpackage">Travel</ToggleButton> */}
        <ToggleButton value="visa">Visa</ToggleButton>
      </ToggleButtonGroup>

  {['flight', 'hotel', 'package', 'visa', 'travelpackage'].includes(bookingType) && (
    <IconButton onClick={handleOpenColMenu} title={`Customize Columns for ${bookingType}`}>
      {getIconForBookingType(bookingType)}
    </IconButton>
  )}

      <TextField
        label="Mobile Number or Customer Name"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Enter mobile number or name"
      onKeyDown={(e)=>{
        if(e.key==='Enter'){
          handleSearch();
        }
      }}
    
      />
    
        { (activeTab === 3 || activeTab === 7) && (
  <TextField
    label="CNF CODE"
    value={cnfCode}
    onChange={(e) => seCnfCode(e.target.value)}
    placeholder="Enter CNF CODE"
    onKeyDown={(e) => {
      if (e.key === 'Enter') {
        handleSearch();
      }
    }}
  />
)}



      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          label="Start Date"
          value={startDate}
          onChange={setStartDate}
          renderInput={(params) => <TextField {...params} />}
        />
        <DatePicker
          label="End Date"
          value={endDate}
          onChange={setEndDate}
          renderInput={(params) => <TextField {...params} />}
        />
      </LocalizationProvider>

      <Button variant="contained" onClick={handleSearch}>
        Search
      </Button>
      <Button 
        variant='outlined' 
        onClick={handleClear} 
        title="Double click to clear dates and refresh data"
      >
        Clear Date
      </Button>
    </Box>
  );
};

export default FilterControls;


// import React from 'react';
// import {
//   Box, Button, TextField, ToggleButton, ToggleButtonGroup, IconButton, useTheme, useMediaQuery,
// } from '@mui/material';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

// const FilterControls = ({
//   bookingType,
//   setBookingType,
//   startDate,
//   setStartDate,
//   endDate,
//   setEndDate,
//   searchQuery,
//   setSearchQuery,
//   handleSearch,
//   handleClear,
//   activeTab,
//   cnfCode,
//   seCnfCode,
//   handleOpenColMenu,
//   getIconForBookingType,
// }) => {
//   const theme = useTheme();
//   const isSmDown = useMediaQuery(theme.breakpoints.down('sm'));

//   return (
//     <Box
//       sx={{
//         display: 'flex',
//         flexDirection: { xs: 'column', sm: 'row' },
//         gap: 2,
//         alignItems: { xs: 'stretch', sm: 'center' },
//         width: '100%',
//       }}
//     >
//       <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//         <ToggleButtonGroup
//           value={bookingType}
//           exclusive
//           onChange={(e, newValue) => { if (newValue !== null) setBookingType(newValue); }}
//           aria-label="booking type"
//           sx={{
//             flexWrap: 'wrap',
//             width: { xs: '100%', sm: 'auto' },
//           }}
//         >
//           <ToggleButton value="all">All</ToggleButton>
//           <ToggleButton value="flight">Flight</ToggleButton>
//           <ToggleButton value="hotel">Hotel</ToggleButton>
//           <ToggleButton value="package">Package</ToggleButton>
//           <ToggleButton value="visa">Visa</ToggleButton>
//         </ToggleButtonGroup>
//         {['flight', 'hotel', 'package', 'visa', 'travelpackage'].includes(bookingType) && (
//           <IconButton
//             onClick={handleOpenColMenu}
//             title={`Customize Columns for ${bookingType}`}
//             sx={{ ml: 1 }}
//           >
//             {getIconForBookingType(bookingType)}
//           </IconButton>
//         )}
//       </Box>

//       <TextField
//         label="Mobile Number or Customer Name"
//         value={searchQuery}
//         onChange={(e) => setSearchQuery(e.target.value)}
//         placeholder="Enter mobile number or name"
//         onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
//         fullWidth={isSmDown}
//         size="small"
//       />

//       {(activeTab === 3 || activeTab === 7) && (
//         <TextField
//           label="CNF CODE"
//           value={cnfCode}
//           onChange={(e) => seCnfCode(e.target.value)}
//           placeholder="Enter CNF CODE"
//           onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
//           fullWidth={isSmDown}
//           size="small"
//         />
//       )}

//       <LocalizationProvider dateAdapter={AdapterDayjs}>
//         <DatePicker
//           label="Start Date"
//           value={startDate}
//           onChange={setStartDate}
//           slotProps={{
//             textField: {
//               size: 'small',
//               fullWidth: isSmDown,
//             }
//           }}
//         />
//         <DatePicker
//           label="End Date"
//           value={endDate}
//           onChange={setEndDate}
//           slotProps={{
//             textField: {
//               size: 'small',
//               fullWidth: isSmDown,
//             }
//           }}
//         />
//       </LocalizationProvider>

//       <Button variant="contained" onClick={handleSearch} size="small" fullWidth={isSmDown}>
//         Search
//       </Button>
//       <Button
//         variant="outlined"
//         onClick={handleClear}
//         title="Double click to clear dates and refresh data"
//         size="small"
//         fullWidth={isSmDown}
//       >
//         Clear Date
//       </Button>
//     </Box>
//   );
// };

// export default FilterControls;

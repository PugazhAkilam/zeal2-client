import RoomIcon from '@mui/icons-material/Room';
import { Chip } from "@mui/material";
import Swal from 'sweetalert2';
import { updateQueryStatus } from '../../service/bookingService';
// Common utility function for date formatting
// const formatDate = (value) => {
//     if (!value) return '';
//     try {
//       const date = new Date(value);
//       return date.toLocaleDateString();
//     } catch {
//       return value;
//     }
//   };
  const formatDate = (value) => {
  if (!value) return '';
  try {
    const date = new Date(value);

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // months are 0-based
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  } catch {
    return value;
  }
};

  // Common utility for null handling
  const displayWithFallback = (value, fallback = 'NUll') => {
   // console.log("value",value,typeof(value));
    
    return ((typeof value === 'number' && !isNaN(value)) || (value && value.trim && value.trim() !== '')) ? value : fallback;

  };
  
  // Common Columns
  export const createCommonColumns = (rows, handleAddToQuery,hasInProcessQuery,handleTrackQuery,activeTab) => {
    return {
      indexColumn: {
        field: 'index',
        headerName: 'S.No',
        width: 100,
        renderCell: (params) => rows.indexOf(params.row) + 1
      }, // Add Cancel Query column
      // cancelQueryColumn: {
      //   field: 'cancelQuery',
      //   headerName: 'Cancel Query',
      //   width: 150,
      //   sortable: false,
      //   filterable: false,
      //   renderCell: (params) => (
      //     <button
      //       style={{
      //         padding: '6px 12px',
      //         backgroundColor: '#d32f2f',
      //         color: 'white',
      //         border: 'none',
      //         borderRadius: '4px',
      //         cursor: 'pointer'
      //       }}
      //       onClick={() => {
      //         // Show confirmation alert
      //         Swal.fire({
      //           title: 'Are you sure?',
      //           text: 'Do you want to cancel this query?',
      //           icon: 'warning',
      //           showCancelButton: true,
      //           confirmButtonColor: '#d33',
      //           cancelButtonColor: '#3085d6',
      //           confirmButtonText: 'Yes, cancel it!'
      //         }).then((result) => {
      //           if (result.isConfirmed) {
      //             // Call the updateQueryStatus function to cancel the query
      //             updateQueryStatus(params.row, 'Cancelled')
      //               .then(() => {
      //                 Swal.fire(
      //                   'Cancelled!',
      //                   'The query has been cancelled.',
      //                   'success'
      //                 );
      //                 // Refresh the data
      //                 window.location.reload();
      //               })
      //               .catch((error) => {
      //                 console.error('Error cancelling query:', error);
      //                 Swal.fire(
      //                   'Error!',
      //                   'There was an error cancelling the query.',
      //                   'error'
      //                 );
      //               });
      //           }
      //         });
      //       }}
      //     >
      //       Cancel Query
      //     </button>
      //   )
      // },
     trackQueryColumn: {
     field: 'trackQuery',
      headerName: 'Track Query',
      width: 100,
      sortable: false,
     filterable: false,
  renderCell: (params) => (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',  // horizontal center
        alignItems: 'center',      // vertical center
        width: '100%',
        height: '100%',
      }}
    >
      <button
        style={{
          padding: '6px 12px',
          backgroundColor: '#1976d2',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
        onClick={() => handleTrackQuery(params.row)}
      >
        Track Query
      </button>
    </div>
  )
}
,
      addToQueryColumn: {
  field: "addToQuery",
  headerName: "Add to Pick",
  width: 200,
  sortable: false,
  filterable: false,
  renderCell: (params) => {
    const value = params.row.QueryType || "NewQuery";

    let color = "success";
    if (value === "Reissue") color = "primary";
    else if (value === "Cancel") color = "warning";
    else if (value === "Completed") color = "success";

    return (
      <div style={{ display: "flex", gap: "8px",marginTop: '14px', alignItems: "center" }}>
        {activeTab !== 8 && (
  <button
    style={{
      padding: "6px 12px",
      backgroundColor: "#1976d2",
      color: "white",
      border: "none",
      borderRadius: "4px",
      cursor: "pointer"
    }}
    onClick={() => handleAddToQuery(params.row, "Pick")}
  >
    Add to Pick
  </button>
)}

        <Chip label={value} color={color} size="small" />
      </div>
    );
  }
}
,
      cnfColumn: {
  field: 'action',
  headerName: 'Action',
  width: 200,

  sortable: false,
  filterable: false,
  renderCell: (params) => (
    <div style={{ display: 'flex', gap: '8px',justifyContent: 'center',marginTop: '14px' }}>
      <button
        style={{
          padding: '4px 8px',
          backgroundColor: '#388e3c', // green
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
         onClick={() => handleAddToQuery(params.row,"reissue")}>
      
        Re-Issue
      </button>

      <button
        style={{
          padding: '4px 8px',
          backgroundColor: '#d32f2f', // red
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
          onClick={() => handleAddToQuery(params.row,"cancel")}
      >
        Cancel
      </button>
    </div>
  )
}
,
 pnrColumn: {
        field: 'cnfCode',
        headerName: 'PNRCode',
        width: 150,
  renderCell: (params) => {
  let citiesInfo = [];
  try {
    citiesInfo = params?.row?.CitiesInfo ? JSON.parse(params.row.CitiesInfo) : [];
  } catch (e) {
    citiesInfo = [];
  }

  // If no city info, show just "New Query"
  if (citiesInfo.length === 0) {
    return (
      <div style={{ fontSize: '0.875rem', color: '#555', textAlign: "center", width: "100%" }}>
        <b></b>
      </div>
    );
  }

  // Otherwise, show full PNR and cities info
  const pnrCode = params?.row?.oldPnrCode ?? 'Not Yet Assigned';
  const cityInfoText = citiesInfo.map(city => `${city?.cityName?.split(' - ')[0] ?? 'Unknown City'} (${city?.departureDate ?? 'No Date'})`).join(', ');

  return (
    <div style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
      <b>PNR CODE: {pnrCode} | Cities: {cityInfoText}</b>
    </div>
  );
}




      },
      sourceTypeColumn: {
        field: 'SourceType',
        headerName: 'Booking Type',
        width: 130
      },
      CustomerDetailsColumn: {
  field: 'CustomerDetails',
  headerName: 'Customer',
  width: 200,
    
renderCell: (params) => {
  const customerName = displayWithFallback(params.row.customername);
  const mobileNumber = displayWithFallback(params.row.MobileNumber);
  const pnrCode = displayWithFallback(params.row.cnfCode, 'Not Yet Assigned');
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px",alignItems: "flex-start" ,marginLeft:"3px"}}>
      <div><b>{customerName}</b></div>
      <div style={{ fontSize: '0.875rem', color: '#555' }}>
        ph-{mobileNumber}
      </div>
     
       
    </div>
  );
}


}

,

      customername:{
        field: 'customername',
        headerName: 'Customer Name',
        width: 150,
        
        renderCell: (params) => displayWithFallback(params.value)
      },
      mobileColumn: {
        field: 'MobileNumber',
        headerName: 'Mobile',
        width: 130,
        renderCell: (params) => displayWithFallback(params.value)
      },
      userCodeColumn: {
        field: 'UserName',
        headerName: 'Submited By',
        width: 130,
        renderCell: (params) => displayWithFallback(params.value)
      },
      createdOnColumn: {
        field: 'CreatedOn',
        headerName: 'Created Date',
        width: 150,
        renderCell: (params) => formatDate(params.row.CreatedOn)
      },
     bookingStatusColumn: {
  field: 'BookingStatus',
  headerName: 'Booking Status',
  width: 130,
  renderCell: (params) => {
    const value = displayWithFallback(params.value);

    let chipStyle = {};
    if (value.toLowerCase() === 'pending') {
      chipStyle = { backgroundColor: "#fff", color: "#333", border: "1px solid #bdbdbd" };
    } else if ((value.toLowerCase() === 'completed')||(value.toLowerCase() === 'confirmed')|| (value.toLowerCase() === 'approved')) {
      chipStyle = { backgroundColor: "#43a047", color: "#fff" };
    } else {
      chipStyle = { backgroundColor: "#ffeb3b", color: "#333" };
    }

 return (
  <div style={{
    display: 'flex',
    justifyContent: 'center',  // horizontal centering
    alignItems: 'center',      // vertical centering
    width: '100%',
    height: '100%',
  }}>
    <Chip
      label={value}
      style={chipStyle}
      size="small"
    />
  </div>
);

  }
}
,
      // Add other common columns...
      budgetColumn: {
        field: 'Budget',
        headerName: 'Budget',
        width: 200,
        renderCell: (params) => displayWithFallback(params.value)
      },
      // Passenger columns
      adultsColumn: {
        field: 'Adults',
        headerName: 'Adults',
        width: 100,
        renderCell: (params) => displayWithFallback(params.value)
      },
      childrenColumn: {
        field: 'Children',
        headerName: 'Childrenssss',
        width: 100,
        renderCell: (params) => displayWithFallback(params.value)
      },
      infantsColumn: {
        field: 'Infants',
        headerName: 'Infants',
        width: 100,
        renderCell: (params) => displayWithFallback(params.value)
      },

      passengerColumn: {
  field: 'Passenger',
  headerName: 'Passenger',
  width: 210,
  sortable: false, // Optional: make it sortable if desired
  renderCell: (params) => {
    // Use the correct field names as per your data
    const adults = displayWithFallback(params.row.Adults);
    const children = displayWithFallback(params.row.Children);
    const infants = displayWithFallback(params.row.Infants);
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
}
,
      childrenAgesColumn: {
        field: 'ChildrenAges',
        headerName: 'Children Ages',
        width: 150,
        renderCell: (params) => displayWithFallback(params.value)
      },
      remarksColumn: {
        field: 'Remarks',
        headerName: 'Remarks',
  width: 360,
        renderCell: (params) => displayWithFallback(params.value)
      }
    };
  };
  
  // Date column creator
  export const createDateColumn = (field, headerName) => ({
    field,
    headerName,
    width: 130,
    renderCell: (params) => formatDate(params.row[field])
  });
  
  // Flight specific columns
  export const createFlightColumns = (handleOpenDialogBox) => ({

      journey: {
  field: 'Journey',
  headerName: 'Trip Details',
  width: 200,
    
renderCell: (params) => {

  const tripType = displayWithFallback(params.row.TripType, 'One Way');
  const fareType = displayWithFallback(params.row.FareType, 'Economy');
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px",marginTop: '4px',marginBottom: '4px',marginLeft: '1px'}}>
      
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
    tripTypeColumn: {
      field: 'TripType',
      headerName: 'Trip Type',
      width: 130
    },
    fareTypeColumn: {
      field: 'FareType',
      headerName: 'Fare Type',
      width: 130
    },
    fromToAddressColumn: {
      field: 'fromToAddress',
      headerName: 'From-To Address',
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <div
          style={{
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onClick={() => handleOpenDialogBox(params.row)}
        >
          <span role="img" aria-label="address" style={{ fontSize: '1.2rem' }}>📍</span>
        </div>
      )},
    departureDate: createDateColumn('DepartureDate', 'Departure Date'),
    returnDate: createDateColumn('ReturnDate', 'Return Date'),
    segment1Date: createDateColumn('Segment1Date', 'Segment 1 Date'),
    segment2Date: createDateColumn('Segment2Date', 'Segment 2 Date'),
    segment3Date: createDateColumn('Segment3Date', 'Segment 3 Date')
  });
  
  // Hotel specific columns
  export const createHotelColumns = (handleOpenDialogBox) => ({
    countriesColumn: {
      field: 'Countries',
      headerName: 'Country',
      width: 130
    },
    mealplanColumn: {
      field: 'MealPlan',
      headerName: 'Meal Plan',
      width: 200,
      renderCell: (params) => displayWithFallback(params.value)
    },
    checkInDateColumn: createDateColumn('CheckInDate', 'Check In'),
    checkOutDateColumn: createDateColumn('CheckOutDate', 'Check Out'),
    cityColumn: {
      field: 'City',
      headerName: 'City',
      width: 130
    },
    hotelNameColumn: {
      field: 'HotelName',
      headerName: 'Hotel Name',
      width: 150
    },
    rooms : {
      field: 'fromToAddress',
      headerName: 'From-To Address',
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const Budget = displayWithFallback(params.row.Budget);
         const MealPlan = displayWithFallback(params.row.MealPlan);
        return(
 <>
       <div>Budget - {Budget}</div>
        <div>MealPlan -{MealPlan}</div>
        <div
          style={{
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            border: '1px solid #ccc',
            backgroundColor: '#2196f3',
            color: '#fff',
            padding: '4px',
            borderRadius: '4px',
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
    hotelRatingColumn: {
      field: 'HotelRating',
      headerName: 'Rating',
      width: 100,
      renderCell: (params) => `${params.value} star` || 'NUll'
    }
  });
  
  // Travel package specific columns
  export const createTravelPackageColumns = () => ({
    packageTypeColumn: {
      field: 'PackageType',
      headerName: 'BookingType',
      width: 130
    },
    travelCountriesColumn: {
      field: 'Countries',
      headerName: 'Countries',
      width: 200,
      renderCell: (params) => displayWithFallback(params.value)
    }
  });
  
  // Visa specific columns
  export const createVisaColumns = () => ({
    visaCountriesColumn: {
      field: 'Countries',
      headerName: 'Countries',
      width: 200,
      renderCell: (params) => displayWithFallback(params.value)
    },
    visaTypeColumn:{
  field: 'visaTravel',
  headerName: 'Visa Type / Travel Date',
  width: 180,  // Adjust as needed
  renderCell: (params) => {
    const visaType = displayWithFallback(params.row.VisaType);
        const rawDate = params.row.DepartureDate;
    const travelDate = formatDate(params.row.DepartureDate);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <div>Visa Type{visaType}</div>
        <div style={{ fontSize: '0.875rem', color: '#555' }}>Travel Date<b> {travelDate}</b></div>
      </div>
    );
  }
},
    travelDate: createDateColumn('DepartureDate', 'Travel Date')
  });
  
  // Column group generator
  export const getColumnsForSourceType = (sourceType, rows, handleAddToQuery, handleOpenDialogBox,hasInProcessQuery,usertype,activeTab,handleTrackQuery) => {
    const common = createCommonColumns(rows, handleAddToQuery, hasInProcessQuery,handleTrackQuery,activeTab);
    const flight = createFlightColumns(handleOpenDialogBox);
    const hotel = createHotelColumns(handleOpenDialogBox);
    const travel = createTravelPackageColumns();
    const visa = createVisaColumns();
    console.log("usertypetable",usertype,);
   console.log("activeTab",activeTab);
   
    console.log("rows",rows);
    
    
    const commonColumnsList = [
     common.CustomerDetailsColumn,
      // ...((activeTab === 0 || activeTab === 1 || activeTab === 2) && common.cancelQueryColumn ? [common.cancelQueryColumn] : []),

      ...((activeTab === 2 && usertype === 2) ||(activeTab === 3 && usertype === 2) ||(activeTab === 4 && usertype === 2) ||(activeTab === 5 && usertype === 2) ? [common.trackQueryColumn] : []),

      ...(((activeTab === 3) ||(activeTab === 5)||(activeTab === 4) || (activeTab === 2 && usertype === 3)) ? [] : [common.addToQueryColumn]),

      ...((activeTab === 3) ? [common.cnfColumn] : []),
       common.pnrColumn,
       common.sourceTypeColumn,
   
    common.bookingStatusColumn,
    common.customername,
    common.mobileColumn,
    common.userCodeColumn,
    common.createdOnColumn,
      common.childrenColumn,
    common.adultsColumn,
  
    common.infantsColumn,
     common.remarksColumn,
    
   
     
    ];
    
   
  
    switch (sourceType) {
      case 'flight':
        return [
       
        common.CustomerDetailsColumn,
          //  ...((activeTab === 0 || activeTab === 1 || activeTab === 2) && common.cancelQueryColumn ? [common.cancelQueryColumn] : []),
      ...((activeTab === 2 && usertype === 2) ||(activeTab === 3 && usertype === 2) ||(activeTab === 4 && usertype === 2) ||(activeTab === 5 && usertype === 2) ? [common.trackQueryColumn] : []),
           ...(((activeTab === 3) || (activeTab === 2 && usertype === 3)) ? [] : [common.addToQueryColumn]),

       ...((activeTab === 3) ? [common.cnfColumn] : []),  
      common.pnrColumn,
        flight.journey,
        common.passengerColumn,
      
        common.bookingStatusColumn,
        

       
        common.createdOnColumn,
           common.userCodeColumn,
          common.remarksColumn,
      
     
    
        ];
  
      case 'hotel':
        return [
          common.CustomerDetailsColumn,
            ...((activeTab === 0 || activeTab === 1 || activeTab === 2) && common.cancelQueryColumn ? [common.cancelQueryColumn] : []),
               ...((activeTab === 2 && usertype === 2) ||(activeTab === 3 && usertype === 2) ||(activeTab === 4 && usertype === 2) ||(activeTab === 5 && usertype === 2) ? [common.trackQueryColumn] : []),
           ...(((activeTab === 3) || (activeTab === 2 && usertype === 3)) ? [] : [common.addToQueryColumn]),
          ...((activeTab === 3) ? [common.cnfColumn] : []),
         common.pnrColumn,
      
       
       
      
      
        hotel.rooms,
      
       common.bookingStatusColumn,
     
     
        common.createdOnColumn,
          common.userCodeColumn,
         common.remarksColumn,
        ];
        case 'package':
          return [
             common.CustomerDetailsColumn,
              ...((activeTab === 0 || activeTab === 1 || activeTab === 2) && common.cancelQueryColumn ? [common.cancelQueryColumn] : []),
               ...((activeTab === 2 && usertype === 2) ||(activeTab === 3 && usertype === 2) ||(activeTab === 4 && usertype === 2) ||(activeTab === 5 && usertype === 2) ? [common.trackQueryColumn] : []),
            ...(((activeTab === 3) || (activeTab === 2 && usertype === 3)) ? [] : [common.addToQueryColumn]),
     ...((activeTab === 3) ? [common.cnfColumn] : []),
          common.pnrColumn,
         
         hotel.rooms,
     
     common.bookingStatusColumn,
     
     
        common.createdOnColumn,
          common.userCodeColumn,
         common.remarksColumn,       ];
  
      case 'travelpackage':
        return [
            common.CustomerDetailsColumn,
            ...((activeTab === 0 || activeTab === 1 || activeTab === 2) && common.cancelQueryColumn ? [common.cancelQueryColumn] : []),
              ...((activeTab === 2 && usertype === 2) ||(activeTab === 3 && usertype === 2) ||(activeTab === 4 && usertype === 2) ||(activeTab === 5 && usertype === 2) ? [common.trackQueryColumn] : []),
    ...(((activeTab === 3) || (activeTab === 2 && usertype === 3)) ? [] : [common.addToQueryColumn]),
       ...((activeTab === 3) ? [common.cnfColumn] : []),
          common.pnrColumn,
        common.userCodeColumn,
        common.sourceTypeColumn,
        common.customername,
        common.mobileColumn,
        travel.packageTypeColumn,
        travel.travelCountriesColumn,
        hotel.cityColumn,
        common.adultsColumn,
        common.childrenColumn,
        common.infantsColumn,
        hotel.hotelRatingColumn,
        common.childrenAgesColumn,
        common.budgetColumn,
        hotel.checkInDateColumn,
        hotel.checkOutDateColumn,
        hotel.mealplanColumn,
        common.bookingStatusColumn,
        common.createdOnColumn,
        common.remarksColumn
        ];
  
      case 'visa':
        return [
         common.CustomerDetailsColumn,
           ...((activeTab === 0 || activeTab === 1 || activeTab === 2) && common.cancelQueryColumn ? [common.cancelQueryColumn] : []),
           ...((activeTab === 2 && usertype === 2) ||(activeTab === 3 && usertype === 2) ||(activeTab === 4 && usertype === 2) ||(activeTab === 5 && usertype === 2) ? [common.trackQueryColumn] : []),
     ...(((activeTab === 3) || (activeTab === 2 && usertype === 3)) ? [] : [common.addToQueryColumn]),
          ...((activeTab === 3) ? [common.cnfColumn] : []),
             
           common.pnrColumn,
      
        common.bookingStatusColumn,
         common.passengerColumn,
     
        visa.visaCountriesColumn,
        visa.visaTypeColumn,
      
       
       
        common.createdOnColumn,
           common.userCodeColumn,
          common.remarksColumn,
        ];
  
      default:
        return commonColumnsList;
    }
  };
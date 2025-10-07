import React, { useState } from 'react';
import { Tooltip, Typography, Chip } from '@mui/material';
import { Room as RoomIcon } from '@mui/icons-material';
import ActionMenu from './ActionMenu';
 import { getBookingTypeDetails, getStatusColor } from '../utils/constants';
import { displayWithFallback } from '../utils/formatting';
import { formatUTCDate } from '../../helper';
import { formatDurationFromNow, formatDatewithTime,formatDate } from '../utils/formatting';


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



export function getColumnDefinitions(currentTabName, { onStatusChange, onTrackQuery,handleOpenDialogBox, handleOpenOldQueryModal ,statusFilter}) {
  const display = displayWithFallback;
   console.log("status",statusFilter);
   
    const statusColumn = {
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
  };
  
   const visabookingstatus={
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
          };
   const baseColumns = {
        All: [
          // { field: 'id', headerName: 'Booking ID', width: 110 },
      
        {
            field: 'CustomerDetails',
            headerName: 'Customer',
            width: 200,
              
          renderCell: (params) => {
            const customerName = displayWithFallback(params.row.customername);
            const mobileNumber = displayWithFallback(params.row.MobileNumber);
         
          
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
            field: 'SourceType',
            headerName: 'SourceType',
            width: 200,
              
          renderCell: (params) => {
            const customerName = displayWithFallback(params.row.SourceType);
            const mobileNumber = displayWithFallback(params.row.MobileNumber);
         
          
         //   console.log("USERTYPE",usertype);
          
          
          // console.log("trackQuery",trackQuery,params.row);
           
            return (
              <div style={{ display: "flex", flexDirection: "column", gap: "2px",alignItems: "flex-start" ,marginLeft:"3px"}}>
                <div><b>{customerName}</b></div>
              
                {/* <div><b>pnrCode-{pnrCode}</b></div> */}
                 
                
              </div>
            );
          }
          
          
          },     {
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
            //  ...(statusFilter === 'all' ? [statusColumn] : []),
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
//            {
//   field: 'Journey',
//   headerName: 'Journey',
//   width: 250,
//   renderCell: (params) => {
//     const FlightCity = params.row.FlightCity;

//     // ✅ Handle null/empty safely
//     if (!FlightCity || FlightCity.trim() === "") {
//       return <span></span>;
//     }

//     // Split into journeys
//     const journeys = FlightCity.split(",").map(j => j.trim());

//     // Local state for expand/collapse
//     const [expanded, setExpanded] = useState(false);

//     // Show first 3 unless expanded
//     const visibleJourneys = expanded ? journeys : journeys.slice(0, 3);

//     return (
//       <div style={{ display: "flex", flexDirection: "column" }}>
//         {visibleJourneys.map((j, index) => (
//           <span key={index}>{j}</span>
//         ))}

//         {journeys.length > 3 && (
//           <button
//             style={{
//               marginTop: "4px",
//               padding: "2px 6px",
//               fontSize: "12px",
//               cursor: "pointer",
//               color: "#1976d2",
//               border: "none",
//               background: "transparent",
//               textAlign: "left"
//             }}
//             onClick={() => setExpanded(!expanded)}
//           >
//             {expanded ? "View Less" : "View More"}
//           </button>
//         )}
//       </div>
//     );
//   }
// }
{
  field: 'Journey',
  headerName: 'Journey',
  width: 250,
  renderCell: (params) => <JourneyCell value={params.row.FlightCity} />
}
,
            {
            field: 'Created History',
            headerName: 'Created Details',
            width: 210,
            sortable: false, // Optional: make it sortable if desired
            renderCell: (params) => {
              // Use the correct field names as per your data
              const createTime =formatUTCDate(params.row.CreatedOn);
              const updatedBy = displayWithFallback(params.row.UserName);
            
              return (
            
           <span
  style={{
    display: "flex",
    flexDirection: "column", // ✅ stack vertically
    alignItems: "flex-start", // left align (use 'center' if you want center)
    justifyContent: "center",
    width: "100%",
    height: "100%",
  }}
>
 
  <span>
    {updatedBy}<br />({createTime})
  </span>
</span>

          );
          
             
            },
          }, {
            field: 'Submitted History',
            headerName: 'Submitted Detail',
            width: 210,
            sortable: false, // Optional: make it sortable if desired
            renderCell: (params) => {
              // Use the correct field names as per your data
              const createTime = formatUTCDate(params.row.updatedAt);
              const updatedBy = displayWithFallback(params.row.UpdatedUser);
            
              return (
            
           <span
  style={{
    display: "flex",
    flexDirection: "column", // ✅ stack vertically
    alignItems: "flex-start", // left align (use 'center' if you want center)
    justifyContent: "center",
    width: "100%",
    height: "100%",
  }}
>
 
<span>
    {updatedBy}<br />({createTime})
  </span>
</span>

          );
          
             
            },
          },
          {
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
                {adults=="Null"?(
                  <></>
                ):(
                  <> Adults {adults} &nbsp;  child {children}&nbsp; Infants {infants}</>
                )}
          
            </span>
          );
          
             
            },
          },
         
          {
            field: 'Duration',
            headerName: 'Duration',
            width: 240,
            sortable: false,
            renderCell: (params) => {
              const duration = params.row.duration;
              const QuoteGiven = params.row.QuoteGiven ;
          
              return (
                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  width: "100%",
                  padding: "4px"
                }}>
                   <span>QuoteGiven :{QuoteGiven}</span>
                  <span>TotalTime :{duration}</span>
                   
                  {/* <span style={{ fontSize: "0.85rem", color: "#555" }}>
                    Updated By: <b>{updatedBy}</b>
                  </span> */}
                </div>
              );
            }
          }
      , {
            field: 'Remarks',
            headerName: 'Remarks',
            width: 200,
            renderCell: (params) => (
              <Tooltip title={params.value || 'No remarks'}>
                <Typography
                  variant="body2"
                  sx={{
                    // overflow: 'hidden',
                    // textOverflow: 'ellipsis',
                    // whiteSpace: 'nowrap',
                    // maxWidth: '180px',
                    fontSize: '0.75rem'
                  }}
                >
                  {params.value || '-'}
                </Typography>
              </Tooltip>
            )
          },
  

        
        ],
        flight: [
           {
        field: 'actions',
        headerName: 'Actions',
        width: 80,
        sortable: false,
        filterable: false,
        renderCell: (params) => (
          <ActionMenu
            row={params.row}
            tabType={currentTabName}
            onStatusChange={onStatusChange}
            onTrackQuery={onTrackQuery}
          />
        ),
      },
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
           ...(statusFilter === 'all' ? [statusColumn] : []),
          // {
          //   field: 'bookingStatus',
          //   headerName: 'Status',
          //   width: 110,
          //   renderCell: (params) => (
          //     <Chip 
          //       label={params.value} 
          //       color={getStatusColor(params.value)} 
          //       size="small" 
          //       variant="outlined"
          //     />
          //   )
          // },

//             {
//   field: 'oldtestcnfCode',
//   headerName: 'Old-Data && PNRcode',
//   width: 220,
// renderCell: (params) => {
//   const pnrCode = params?.row?.oldPnrCode ?? 'Not Yet Assigned';
//   const reissueId = params?.row?.reissues ?? null;
//   const sourceType = params?.row?.SourceType ;
//   const currentpnrCode = params.row.cnfCode;
//   return (
//     <div style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
//       <div>
//         { currentpnrCode &&  (
// <b>PNR CODE: {currentpnrCode}</b>
//        )

//        } 
//       </div>
//       {reissueId ? (
//         <> <div>
//         <b>Old PNR CODE: {pnrCode}</b>
//       </div>
//         <br />
//         <button
//           style={{
//             fontSize: '0.8rem',
//             backgroundColor: '#2196f3',
//             color: '#fff',
//             border: 'none',
//             borderRadius: '8px',
//             padding: '6px 6px',
//             cursor: 'pointer',
//             marginBottom: '4px',
//           }}
//           onClick={() => handleOpenOldQueryModal(reissueId, "Flight")}
//         >
//           View Old Query
//         </button>  </>
//       ) : (
//         <div style={{ fontSize: '0.75rem', marginTop: 6 }}>
//           {/* Not Assigned New  Query */}
//         </div>
//       )}
//     </div>
//   );
// }

// },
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
              Adults {adults} &nbsp;  child {children}&nbsp; Infants {infants}
            </span>
          );
          
             
            },
          },
          {
            field: 'Journey',
            headerName: 'Details',
            width: 200,
              
          renderCell: (params) => {
          
            const tripType = displayWithFallback(params.row.tripType, 'One Way');
            const fareType = displayWithFallback(params.row.fareType, 'Economy');
               //const pnrCode = displayWithFallback(params.row.cnfCode, 'Not Yet Assigned');
         const pnrCode = params?.row?.oldPnrCode ?? 'Not Yet Assigned';
 // const reissueId = params?.row?.reissues ?? null;
               //  const pnrCode = params?.row?.oldPnrCode ?? 'Not Yet Assigned';
  const reissueId = params?.row?.reissues ?? null;
               return (
              <div style={{ display: "flex", flexDirection: "column", gap: "2px",marginTop: '4px',marginBottom: '4px',marginLeft: '1px'}}>
                 <div style={{   fontSize: '0.8rem',  }}>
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
                
                 {pnrCode && pnrCode !== 'Not Yet Assigned' && (
                  <div style={{ fontSize: '0.875rem',  textAlign: "center" }}>
                     PNR CODE: <b>{pnrCode}</b>
                  </div>
                )}
                {reissueId && (
                  <div style={{ fontSize: '0.875rem',  textAlign: "center" }}>
                    <button
                      style={{
                        fontSize: '0.8rem',
                        backgroundColor: '#2196f3',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '6px 6px',
                        cursor: 'pointer',
                        marginBottom: '4px',
                      }}
                      onClick={() => handleOpenOldQueryModal(reissueId, "Flight")}
                    >
                      View Old Query
                    </button>
                  </div>
                )}
               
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
                    // overflow: 'hidden',
                    // textOverflow: 'ellipsis',
                    // whiteSpace: 'nowrap',
                    // maxWidth: '180px',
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
              const duration = params.row.duration;
              const QuoteGiven = params.row.QuoteDuration ;
          
              return (
                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  width: "100%",
                  padding: "4px"
                }}>
                   <span>QuoteGiven :{QuoteGiven}</span>
                  <span>TotalTime :{duration}</span>
                   
                  {/* <span style={{ fontSize: "0.85rem", color: "#555" }}>
                    Updated By: <b>{updatedBy}</b>
                  </span> */}
                </div>
              );
            }
          }
  ,        
         {
            field: 'Created History',
            headerName: 'Created Detail',
            width: 210,
            sortable: false, // Optional: make it sortable if desired
            renderCell: (params) => {
              // Use the correct field names as per your data
              const createTime =formatUTCDate(params.row.createdAt);
              const updatedBy = displayWithFallback(params.row.userName);
            
              return (
            
           <span
  style={{
    display: "flex",
    flexDirection: "column", // ✅ stack vertically
    alignItems: "flex-start", // left align (use 'center' if you want center)
    justifyContent: "center",
    width: "100%",
    height: "100%",
  }}
>
 
  <span>
    {updatedBy}<br />({createTime})
  </span>
</span>

          );
          
             
            },
          }, {
            field: 'Submitted History',
            headerName: 'Submitted Detai ',
            width: 210,
            sortable: false, // Optional: make it sortable if desired
            renderCell: (params) => {
              // Use the correct field names as per your data
              const createTime = formatUTCDate(params.row.updatedAt);
              const updatedBy = displayWithFallback(params.row.queryByUserName);
            
              return (
            
           <span
  style={{
    display: "flex",
    flexDirection: "column", // ✅ stack vertically
    alignItems: "flex-start", // left align (use 'center' if you want center)
    justifyContent: "center",
    width: "100%",
    height: "100%",
  }}
>
 
<span>
    {updatedBy}<br />({createTime})
  </span>
</span>

          );
          
             
            },
          },
        ],
        hotel: [
           {
        field: 'actions',
        headerName: 'Actions',
        width: 80,
        sortable: false,
        filterable: false,
        renderCell: (params) => (
          <ActionMenu
            row={params.row}
            tabType={currentTabName}
            onStatusChange={onStatusChange}
            onTrackQuery={onTrackQuery}
          />
        ),
      },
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
           ...(statusFilter === 'all' ? [statusColumn] : []),
          // {
          //   field: 'bookingStatus',
          //   headerName: 'Status',
          //   width: 110,
          //   renderCell: (params) => (
          //     <Chip 
          //       label={params.value} 
          //       color={getStatusColor(params.value)} 
          //       size="small" 
          //       variant="outlined"
          //     />
          //   )
          // },
//            {
//   field: 'oldtestcnfCode',
//   headerName: 'Old-Data && PNRcode',
//   width: 220,
// renderCell: (params) => {
//   const pnrCode = params?.row?.oldPnrCode ?? 'Not Yet Assigned';
//   const reissueId = params?.row?.reissues ?? null;
//   const sourceType = params?.row?.SourceType ;
//   const currentpnrCode = params.row.cnfCode;
//   return (
//     <div style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
//       <div>
//          { currentpnrCode &&  (
// <b>PNR CODE: {currentpnrCode}</b>
//        )

//        } 
//       </div>
//       {reissueId ? (
//         <> <div>
//         <b>Old PNR CODE: {pnrCode}</b>
//       </div>
//         <br />
//         <button
//           style={{
//             fontSize: '0.8rem',
//             backgroundColor: '#2196f3',
//             color: '#fff',
//             border: 'none',
//             borderRadius: '8px',
//             padding: '6px 6px',
//             cursor: 'pointer',
//             marginBottom: '4px',
//           }}
//           onClick={() => handleOpenOldQueryModal(reissueId, "Flight")}
//         >
//           View Old Query
//         </button>  </>
//       ) : (
//         <div style={{ fontSize: '0.75rem', marginTop: 6 }}>
//           {/* Not Assigned New  Query */}
//         </div>
//       )}
//     </div>
//   );
// }

// },
          {
            field: 'fromToAddress',
            headerName: 'Details',
            width: 170,
            sortable: false,
            filterable: false,
            renderCell: (params) => {
              const Budget = displayWithFallback(params.row.BudgetRange);
               const MealPlan = displayWithFallback(params.row.MealPlan);
                 const pnrCode = params.row.cnfCode;
                 const currentpnrCode = params.row.cnfCode;
                   const reissueId = params?.row?.reissues ?? null;
              return(
       <>
         <div>Budget - {Budget}</div>
              <div>MealPlan -{MealPlan}</div>
              <div
                style={{
                   fontSize: '0.8rem',
                  backgroundColor: '#2196f3',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                   marginTop: '4px',
                   marginLeft: '10px',
                  cursor: 'pointer',
                  marginBottom: '4px',
                }}
                onClick={() => handleOpenDialogBox(params.row)}
              >
      
                <RoomIcon style={{ fontSize: '1.2rem', color: '#ffffffff' }} />
                <span style={{ fontSize: '1rem' }}> City & Room</span>
              </div>
       <div  style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
             { currentpnrCode &&  (
<b>PNR CODE: {currentpnrCode}</b>
       )

       }  
          {reissueId ? (
        <>
         {/* <div>
        <b>Old PNR CODE: {pnrCode}</b>
      </div> */}
        <br />
        <button
          style={{
            fontSize: '0.8rem',
            backgroundColor: '#2196f3',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '6px 6px',
            cursor: 'pointer',
            marginBottom: '4px',
          }}
          onClick={() => handleOpenOldQueryModal(reissueId, "Hotel")}
        >
          View Old Query
        </button>  </>
      ) : (
        <div style={{ fontSize: '0.75rem', marginTop: 6 }}>
          {/* Not Assigned New  Query */}
        </div>
      )}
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
              const duration = params.row.duration;
              const QuoteGiven = params.row.QuoteDuration ;
          
              return (
                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  width: "100%",
                  padding: "4px"
                }}>
                   <span>QuoteGiven :{QuoteGiven}</span>
                  <span>TotalTime :{duration}</span>
                   
                  {/* <span style={{ fontSize: "0.85rem", color: "#555" }}>
                    Updated By: <b>{updatedBy}</b>
                  </span> */}
                </div>
              );
            }
          }
  ,        
          {
            field: 'Created History',
            headerName: 'Created Details',
            width: 210,
            sortable: false, // Optional: make it sortable if desired
            renderCell: (params) => {
              // Use the correct field names as per your data
              const createTime =formatUTCDate(params.row.CreatedOn);
              const updatedBy = displayWithFallback(params.row.userName);
            
              return (
            
           <span
  style={{
    display: "flex",
    flexDirection: "column", // ✅ stack vertically
    alignItems: "flex-start", // left align (use 'center' if you want center)
    justifyContent: "center",
    width: "100%",
    height: "100%",
  }}
>
 
  <span>
    {updatedBy}<br />({createTime})
  </span>
</span>

          );
          
             
            },
          }, {
            field: 'Submitted History',
            headerName: 'Submitted Detail',
            width: 210,
            sortable: false, // Optional: make it sortable if desired
            renderCell: (params) => {
              // Use the correct field names as per your data
              const createTime = formatUTCDate(params.row.UpdatedAt);
              const updatedBy = displayWithFallback(params.row.queryByUserName);
            
              return (
            
           <span
  style={{
    display: "flex",
    flexDirection: "column", // ✅ stack vertically
    alignItems: "flex-start", // left align (use 'center' if you want center)
    justifyContent: "center",
    width: "100%",
    height: "100%",
  }}
>
 
<span>
    {updatedBy}<br />({createTime})
  </span>
</span>

          );
          
             
            },
          },
        ],
        package: [
           {
        field: 'actions',
        headerName: 'Actions',
        width: 80,
        sortable: false,
        filterable: false,
        renderCell: (params) => (
          <ActionMenu
            row={params.row}
            tabType={currentTabName}
            onStatusChange={onStatusChange}
            onTrackQuery={onTrackQuery}
          />
        ),
      },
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
           ...(statusFilter === 'all' ? [statusColumn] : []),
          // {
          //   field: 'bookingStatus',
          //   headerName: 'Status',
          //   width: 110,
          //   renderCell: (params) => (
          //     <Chip 
          //       label={params.value} 
          //       color={getStatusColor(params.value)} 
          //       size="small" 
          //       variant="outlined"
          //     />
          //   )
          // },
//            {
//   field: 'oldtestcnfCode',
//   headerName: 'Old-Data && PNRcode',
//   width: 220,
// renderCell: (params) => {
//   const pnrCode = params?.row?.oldPnrCode ?? 'Not Yet Assigned';
//   const reissueId = params?.row?.reissues ?? null;
//   const sourceType = params?.row?.SourceType ;
//   const currentpnrCode = params.row.cnfCode;
//   return (
//     <div style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
//       <div>
//        { currentpnrCode &&  (
// <b>PNR CODE: {currentpnrCode}</b>
//        )

//        } 
//       </div>
//       {reissueId ? (
//         <> <div>
//         <b>Old PNR CODE: {pnrCode}</b>
//       </div>
//         <br />
//         <button
//           style={{
//             fontSize: '0.8rem',
//             backgroundColor: '#2196f3',
//             color: '#fff',
//             border: 'none',
//             borderRadius: '8px',
//             padding: '6px 6px',
//             cursor: 'pointer',
//             marginBottom: '4px',
//           }}
//           onClick={() => handleOpenOldQueryModal(reissueId, "Flight")}
//         >
//           View Old Query
//         </button>  </>
//       ) : (
//         <div style={{ fontSize: '0.75rem', marginTop: 6 }}>
//           {/* Not Assigned New  Query */}
//         </div>
//       )}
//     </div>
//   );
// }

// },
         {
            field: 'fromToAddress',
            headerName: 'Details',
            width: 170,
            sortable: false,
            filterable: false,
            renderCell: (params) => {
              const Budget = displayWithFallback(params.row.BudgetRange);
               const MealPlan = displayWithFallback(params.row.MealPlan);
                 const pnrCode = params.row.cnfCode;
                 const currentpnrCode = params.row.cnfCode;
                   const reissueId = params?.row?.reissues ?? null;
              return(
       <>
         <div>Budget - {Budget}</div>
              <div>MealPlan -{MealPlan}</div>
              <div
                style={{
                   fontSize: '0.8rem',
                  backgroundColor: '#2196f3',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                   marginTop: '4px',
                   marginLeft: '10px',
                  cursor: 'pointer',
                  marginBottom: '4px',
                }}
                onClick={() => handleOpenDialogBox(params.row)}
              >
      
                <RoomIcon style={{ fontSize: '1.2rem', color: '#ffffffff' }} />
                <span style={{ fontSize: '1rem' }}> City & Room</span>
              </div>
       <div  style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
             { currentpnrCode &&  (
<b>PNR CODE: {currentpnrCode}</b>
       )

       }  
          {reissueId ? (
        <> 
        {/* <div>
        <b>Old PNR CODE: {pnrCode}</b>
      </div> */}
        <br />
        <button
          style={{
            fontSize: '0.8rem',
            backgroundColor: '#2196f3',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '6px 6px',
            cursor: 'pointer',
            marginBottom: '4px',
          }}
          onClick={() => handleOpenOldQueryModal(reissueId, "Hotel")}
        >
          View Old Query
        </button>  </>
      ) : (
        <div style={{ fontSize: '0.75rem', marginTop: 6 }}>
          {/* Not Assigned New  Query */}
        </div>
      )}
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
              const duration = params.row.duration;
              const QuoteGiven = params.row.QuoteDuration ;
          
              return (
                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  width: "100%",
                  padding: "4px"
                }}>
                   <span>QuoteGiven :{QuoteGiven}</span>
                  <span>TotalTime :{duration}</span>
                   
                  {/* <span style={{ fontSize: "0.85rem", color: "#555" }}>
                    Updated By: <b>{updatedBy}</b>
                  </span> */}
                </div>
              );
            }
          }
  ,        
         {
            field: 'Created History',
            headerName: 'Created Detail',
            width: 210,
            sortable: false, // Optional: make it sortable if desired
            renderCell: (params) => {
              // Use the correct field names as per your data
              const createTime =formatUTCDate(params.row.CreatedOn);
              const updatedBy = displayWithFallback(params.row.userName);
            
              return (
            
           <span
  style={{
    display: "flex",
    flexDirection: "column", // ✅ stack vertically
    alignItems: "flex-start", // left align (use 'center' if you want center)
    justifyContent: "center",
    width: "100%",
    height: "100%",
  }}
>
 
  <span>
    {updatedBy}<br />({createTime})
  </span>
</span>

          );
          
             
            },
          }, {
            field: 'Submitted History',
            headerName: 'Submitted Detail',
            width: 210,
            sortable: false, // Optional: make it sortable if desired
            renderCell: (params) => {
              // Use the correct field names as per your data
              const createTime = formatUTCDate(params.row.UpdatedAt);
              const updatedBy = displayWithFallback(params.row.queryByUserName);
            
              return (
            
           <span
  style={{
    display: "flex",
    flexDirection: "column", // ✅ stack vertically
    alignItems: "flex-start", // left align (use 'center' if you want center)
    justifyContent: "center",
    width: "100%",
    height: "100%",
  }}
>
 
<span>
    {updatedBy}<br />({createTime})
  </span>
</span>

          );
          
             
            },
          },
        ],
        visa: [
     {
        field: 'actions',
        headerName: 'Actions',
        width: 80,
        sortable: false,
        filterable: false,
        renderCell: (params) => (
          <ActionMenu
            row={params.row}
            tabType={currentTabName}
            onStatusChange={onStatusChange}
            onTrackQuery={onTrackQuery}
          />
        ),
      },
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
           ...(statusFilter === 'all' ? [visabookingstatus] : []),
          // {
          //   field: 'bookingStatus',
          //   headerName: 'Status',
          //   width: 110,
          //   renderCell: (params) => (
          //     <Chip 
          //       label={params.value} 
          //       color={getStatusColor(params.value)} 
          //       size="small" 
          //       variant="outlined"
          //     />
          //   )
          // },
//            {
//   field: 'oldtestcnfCode',
//   headerName: 'Old-Data && PNRcode',
//   width: 220,
// renderCell: (params) => {
//   const pnrCode = params?.row?.oldPnrCode ?? 'Not Yet Assigned';
//   const reissueId = params?.row?.reissues ?? null;
//   const sourceType = params?.row?.SourceType ;
//   const currentpnrCode = params.row.cnfCode;
//   return (
//     <div style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
//       <div>
//          { currentpnrCode &&  (
// <b>PNR CODE: {currentpnrCode}</b>
//        )

//        } 
//       </div>
//       {reissueId ? (
//         <> <div>
//         <b>Old PNR CODE: {pnrCode}</b>
//       </div>
//         <br />
//         <button
//           style={{
//             fontSize: '0.8rem',
//             backgroundColor: '#2196f3',
//             color: '#fff',
//             border: 'none',
//             borderRadius: '8px',
//             padding: '6px 6px',
//             cursor: 'pointer',
//             marginBottom: '4px',
//           }}
//           onClick={() => handleOpenOldQueryModal(reissueId, "Flight")}
//         >
//           View Old Query
//         </button>  </>
//       ) : (
//         <div style={{ fontSize: '0.75rem', marginTop: 6 }}>
//           {/* Not Assigned New  Query */}
//         </div>
//       )}
//     </div>
//   );
// }

// },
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
              Adults {adults} &nbsp; child {children}&nbsp; Infants {infants}
            </span>
          );
          
             
            },
          },
          {
            field: 'visaTravel',
            headerName: 'Details',
            width: 180,  // Adjust as needed
            renderCell: (params) => {
              const visaType = displayWithFallback(params.row.visa_type);
             //     const rawDate = params.row.DepartureDate;
              const travelDate = formatDate(params.row.travel_date);
              const pnrCode = params?.row?.oldPnrCode ?? 'Not Yet Assigned';
  const reissueId = params?.row?.reissues ?? null;
  const sourceType = params?.row?.SourceType ;
  const currentpnrCode = params.row.cnfCode;
            
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <div>Visa Type{visaType}</div>
                  <div style={{ fontSize: '0.875rem', color: '#555' }}>Travel Date<b> {travelDate}</b></div>
                   <div style={{ fontSize: '0.875rem', color: '#555', textAlign: "center" }}>
      <div>
         { currentpnrCode &&  (
<b>PNR CODE: {currentpnrCode}</b>
       )

       } 
      </div>
      {reissueId ? (
        <> 
        {/* <div>
        <b>Old PNR CODE: {pnrCode}</b>
      </div> */}
        <br />
        <button
          style={{
            fontSize: '0.8rem',
            backgroundColor: '#2196f3',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '6px 6px',
            cursor: 'pointer',
            marginBottom: '4px',
          }}
          onClick={() => handleOpenOldQueryModal(reissueId, "Visa")}
        >
          View Old Query
        </button>  </>
      ) : (
        <div style={{ fontSize: '0.75rem', marginTop: 6 }}>
          {/* Not Assigned New  Query */}
        </div>
      )}
    </div>
            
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
              const duration = params.row.duration;
              const QuoteGiven = params.row.QuoteDuration ;
          
              return (
                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  width: "100%",
                  padding: "4px"
                }}>
                   <span>QuoteGiven :{QuoteGiven}</span>
                  <span>TotalTime :{duration}</span>
                   
                  {/* <span style={{ fontSize: "0.85rem", color: "#555" }}>
                    Updated By: <b>{updatedBy}</b>
                  </span> */}
                </div>
              );
            }
          }
  ,        
            {
            field: 'Created History',
            headerName: 'Created Details',
            width: 210,
            sortable: false, // Optional: make it sortable if desired
            renderCell: (params) => {
              // Use the correct field names as per your data
              const createTime =formatUTCDate(params.row.created_on);
              const updatedBy = displayWithFallback(params.row.userName);
            
              return (
            
           <span
  style={{
    display: "flex",
    flexDirection: "column", // ✅ stack vertically
    alignItems: "flex-start", // left align (use 'center' if you want center)
    justifyContent: "center",
    width: "100%",
    height: "100%",
  }}
>
 
  <span>
    {updatedBy}<br />({createTime})
  </span>
</span>

          );
          
             
            },
          }, {
            field: 'Submitted History',
            headerName: 'Submitted Details ',
            width: 210,
            sortable: false, // Optional: make it sortable if desired
            renderCell: (params) => {
              // Use the correct field names as per your data
              const createTime = formatUTCDate(params.row.UpdatedAt);
              const updatedBy = displayWithFallback(params.row.queryByUserName);
            
              return (
            
           <span
  style={{
    display: "flex",
    flexDirection: "column", // ✅ stack vertically
    alignItems: "flex-start", // left align (use 'center' if you want center)
    justifyContent: "center",
    width: "100%",
    height: "100%",
  }}
>
 
<span>
    {updatedBy}<br />({createTime})
  </span>
</span>

          );
          
             
            },
          },
         
         
         
         
        ]
      };
        

 
  return [...baseColumns[currentTabName] ]||[];
}

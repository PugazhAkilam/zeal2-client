import React, { useEffect, useState } from "react";
import { Tabs, Tab, Box, Typography, TextField, Button } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import axios from "axios";
import * as XLSX from 'xlsx';

const apiUrl = import.meta.env.VITE_API_URL;

const TrackingPage = () => {
  const [tab, setTab] = useState(0);
  const [data, setData] = useState({
    Flight: [],
    Hotel: [],
    Package: [],
    Visa: [],
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredData, setFilteredData] = useState([]);

  useEffect(() => {
    const fetchTrackingData = async () => {
      try {
        const res = await axios.get(`${apiUrl}/status/track-query/d`, {
          withCredentials: true,
        });
        setData(res.data);
      } catch (err) {
        console.error("Error fetching tracking data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrackingData();
  }, []);

  const datasetKeys = ["Flight", "Hotel", "Package", "Visa"];

  useEffect(() => {
    const currentKey = datasetKeys[tab];
    const currentData = data[currentKey] || [];
    if (searchTerm === '') {
      setFilteredData(currentData);
    } else {
      const lowercasedFilter = searchTerm.toLowerCase();
      const filtered = currentData.filter(item =>
        (item.name && item.name.toLowerCase().includes(lowercasedFilter)) ||
        (item.mobile && item.mobile.toString().toLowerCase().includes(lowercasedFilter))
      );
      setFilteredData(filtered);
    }
  }, [searchTerm, data, tab]);

  const handleChange = (event, newValue) => {
    setTab(newValue);
  };

  const handleExport = () => {
    const currentKey = datasetKeys[tab];
    const dataToExport = filteredData;

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    XLSX.utils.book_append_sheet(wb, ws, currentKey);
    XLSX.writeFile(wb, `${currentKey}_data.xlsx`);
  };

  const formatDateTime = (value) => {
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
      if (hours === 0) hours = 12;
      const hoursStr = String(hours).padStart(2, '0');
      return `${day}-${month}-${year} ${hoursStr}:${minutes}:${seconds} ${ampm}`;
    } catch {
      return value;
    }
  };

  const columns = [
    { field: "name", headerName: "Name", flex: 1 },
    { field: "mobile", headerName: "Mobile", flex: 1 },
    {
      field: "pending",
      headerName: "Pending",
      flex: 2,
      renderCell: (params) =>
        params.value ? (
          <div>
            <Typography variant="body1">{params.value.updateBy}</Typography>
            <Typography variant="body2" color="textSecondary">
              {formatDateTime(params.value.time)}
            </Typography>
          </div>
        ) : (
          "-"
        ),
    },
    {
      field: "inProgress",
      headerName: "In Progress",
      flex: 2,
      renderCell: (params) =>
        params.value ? (
          <div>
            <Typography variant="body1">{params.value.updateBy}</Typography>
            <Typography variant="body2" color="textSecondary">
              {formatDateTime(params.value.time)}
            </Typography>
          </div>
        ) : (
          "-"
        ),
    },
    {
      field: "onHold",
      headerName: "On Hold",
      flex: 2,
      renderCell: (params) =>
        params.value ? (
          <div>
            <Typography variant="body1">{params.value.updateBy}</Typography>
            <Typography variant="body2" color="textSecondary">
              {formatDateTime(params.value.time)}
            </Typography>
          </div>
        ) : (
          "-"
        ),
    },
    {
      field: "quoteGiven",
      headerName: "Quote Given",
      flex: 2,
      renderCell: (params) =>
        params.value ? (
          <div>
            <Typography variant="body1">{params.value.updateBy}</Typography>
            <Typography variant="body2" color="textSecondary">
              {formatDateTime(params.value.time)}
            </Typography>
          </div>
        ) : (
          "-"
        ),
    },
    {
      field: "completed",
      headerName: "Completed",
      flex: 2,
      renderCell: (params) =>
        params.value ? (
          <div>
            <Typography variant="body1">{params.value.updateBy}</Typography>
            <Typography variant="body2" color="textSecondary">
              {formatDateTime(params.value.time)}
            </Typography>
          </div>
        ) : (
          "-"
        ),
    },
  ];

  return (
    <Box sx={{ width: "100%", p: 2 }}>
  
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
        <Tabs value={tab} onChange={handleChange} aria-label="tracking tabs">
          {datasetKeys.map((key) => (
            <Tab label={key} key={key} />
          ))}
        </Tabs>
        <Box>
          <TextField
            label="Search by Name or Mobile"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ width: '300px', mr: 2 }}
          />
          <Button variant="outlined" size="small" color="primary" sx={{ mt: 1 }} onClick={handleExport}>
            Export to Excel
          </Button>
        </Box>
      </Box>

      {datasetKeys.map((key, idx) => (
        <Box
          key={idx}
          role="tabpanel"
          hidden={tab !== idx}
          sx={{ height: 500, width: "100%", mt: 2 }}
        >
          {tab === idx && (
            <DataGrid
              rows={filteredData.map((row, i) => ({ id: i + 1, ...row }))}
              columns={columns}
              loading={loading}
              getRowHeight={() => "auto"}
              pageSize={5}
              rowsPerPageOptions={[5, 10, 20]}
              disableSelectionOnClick
              sx={{
                "& .MuiDataGrid-cell": {
                  alignItems: "flex-start",
                  py: 1,
                  px: 1.5,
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
              }}
            />
          )}
        </Box>
      ))}
    </Box>
  );
};

export default TrackingPage;

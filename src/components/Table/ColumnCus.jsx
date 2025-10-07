


import React from "react";
import {
  Popover,
  Checkbox,
  FormControlLabel,
  Box,
  Button,
  TextField,
  Divider,
} from "@mui/material";

const ColumnCustomizationMenu = ({
  anchorEl,
  open,
  handleClose,
  allColumns,
  visibleIndexes,
  toggleVisibility,
  selectAll,
  deselectAll,
  resetDefaults,
  searchValue,
  setSearchValue,
}) => (
  <Popover
    open={open}
    anchorEl={anchorEl}
    onClose={handleClose}
    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
  >
    <Box
      sx={{
        p: 2,
        minWidth: 250,
        maxHeight: 350,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 1, // vertical spacing
      }}
    >
      <TextField
        size="small"
        placeholder="Search"
        fullWidth
        value={searchValue}
        onChange={e => setSearchValue(e.target.value)}
      />
      <FormControlLabel
        sx={{ ml: 0 }} // Align all checkboxes to start
        control={
          <Checkbox
            checked={visibleIndexes.length === allColumns.length}
            indeterminate={
              visibleIndexes.length > 0 && visibleIndexes.length < allColumns.length
            }
            onChange={e => (e.target.checked ? selectAll() : deselectAll())}
          />
        }
        label="Show/Hide All"
      />
      <Divider />
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
        {allColumns
          .map((col, i) => ({ ...col, _idx: i }))
          .filter(col =>
            (col.headerName || col.field || '')
              .toLowerCase()
              .includes(searchValue.toLowerCase())
          )
          .map(col => (
            <FormControlLabel
              key={col.field || col.headerName || col._idx}
              control={
                <Checkbox
                  checked={visibleIndexes.includes(col._idx)}
                  onChange={() => toggleVisibility(col._idx)}
                />
              }
              label={col.headerName || col.field || `Column ${col._idx + 1}`}
              sx={{ ml: 0 }}
            />
          ))}
      </Box>
      <Divider sx={{ my: 1 }} />
      <Button
        fullWidth
        color="secondary"
        size="small"
        variant="outlined"
        onClick={resetDefaults}
      >
        RESET
      </Button>
    </Box>
  </Popover>
);

export default ColumnCustomizationMenu;

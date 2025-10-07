import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { 
  Menu, 
  MenuItem, 
  FormControlLabel, 
  Checkbox,
  Typography,
  Divider,
  Box 
} from '@mui/material';
import { useEffect, useState } from 'react';

const ColumnCustomizationMenu = ({ 
  anchorEl, 
  open, 
  onClose, 
  allColumns, 
  visibleColumns, 
  onToggleColumn, 
  onReorderColumns, 
  onResetColumns 
}) => {
  // Local state for columns to allow reordering
  const [columns, setColumns] = useState(
    allColumns.filter(col => col && col.field)
  );

  useEffect(() => {
    if (allColumns && allColumns.length > 0) {
      setColumns(allColumns.filter(col => col && col.field));
    }
  }, [allColumns]);

  const handleToggle = (columnField) => {
    if (columnField) {
      onToggleColumn(columnField);
    }
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(columns);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setColumns(items);
    onReorderColumns(items.map(col => col.field));
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      PaperProps={{
        style: {
          maxHeight: 400,
          width: 250,
        },
      }}
    >
      <Box sx={{ p: 2 }}>
        <Typography variant="subtitle1" gutterBottom>
          Column Visibility
        </Typography>
      </Box>
      <Divider />
      
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="column-list">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef}>
              {columns.map((column, index) => (
                <Draggable 
                  key={column.field} 
                  draggableId={column.field} 
                  index={index}
                >
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                    >
                      <MenuItem>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={visibleColumns.includes(column.field)}
                              onChange={() => handleToggle(column.field)}
                            />
                          }
                          label={column.headerName || column.field}
                        />
                      </MenuItem>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
      
      <Divider />
      <MenuItem onClick={onResetColumns}>
        <Typography color="primary">Reset Columns</Typography>
      </MenuItem>
    </Menu>
  );
};

export default ColumnCustomizationMenu;
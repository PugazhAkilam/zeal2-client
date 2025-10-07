import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Divider, Collapse } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { useNavigate, useLocation } from 'react-router-dom';
import { getMenuItems } from './MenuItems';
import { useState } from 'react';
import logo from '../../assets/logot.png';

const SideDrawer = ({ handleLogout, isDarkMode, isMobile, setMobileOpen, user, loading }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const menuItems = getMenuItems(user, loading);
  const [openSubMenu, setOpenSubMenu] = useState('');

  const handleMenuClick = (item) => {
    if (item.subMenu) {
      setOpenSubMenu(openSubMenu === item.text ? '' : item.text);
    } else {
      navigate(item.path);
      if (isMobile) setMobileOpen(false);
    }
  };

  return (
    <Box
      sx={{
        width: {
          xs: 180, // small screens
          sm: 220, // tablets
          md: 260, // desktops
        },
      }}
    >
      {/* Sidebar Header */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          bgcolor: isDarkMode ? "rgb(39,39,39)" : "GrayText",
        }}
      >
        <img
          src={logo}
          alt="ZEAL Logo"
          style={{ 
            width: "auto", 
            height: "30px",
            maxHeight: "34px"
          }}
        />
        <Typography
          variant="h6"
          sx={{
            fontWeight: 'bold',
            color: 'white',
            fontSize: {
              xs: '0.9rem', // small
              sm: '1rem',   // medium
              md: '1.1rem', // desktop
            },
          }}
        >
          ZEAL Travels
        </Typography>
      </Box>

      {/* Menu Section */}
      <List sx={{ p: 0, m: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Box sx={{ flexGrow: 1 }}>
          {menuItems.map((item) => (
            <Box key={item.text}>
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleMenuClick(item)}
                  selected={location.pathname === item.path}
                  sx={{
                    '&.Mui-selected': {
                      backgroundColor: '#1976d2',
                      color: '#fff',
                      '& .MuiListItemIcon-root': { color: '#fff' },
                    },
                    '&.Mui-selected:hover': {
                      backgroundColor: '#1565c0',
                    },
                    fontSize: {
                      xs: '0.8rem',
                      sm: '0.9rem',
                      md: '1rem',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: {
                        xs: 32,
                        sm: 40,
                      },
                      '& svg': {
                        fontSize: {
                          xs: 18,
                          sm: 20,
                          md: 24,
                        },
                      },
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: {
                        xs: '0.8rem',
                        sm: '0.9rem',
                        md: '1rem',
                      },
                    }}
                  />
                  {item.subMenu &&
                    (openSubMenu === item.text ? <ExpandLess /> : <ExpandMore />)}
                </ListItemButton>
              </ListItem>

              {/* Submenu */}
              {item.subMenu && (
                <Collapse in={openSubMenu === item.text} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {item.subMenu.map((subItem) => (
                      <ListItemButton
                        key={subItem.text}
                        sx={{ pl: { xs: 3, sm: 4 } }}
                        onClick={() => {
                          navigate(subItem.path);
                          if (isMobile) setMobileOpen(false);
                        }}
                        selected={location.pathname === subItem.path}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: {
                              xs: 28,
                              sm: 36,
                            },
                            '& svg': {
                              fontSize: {
                                xs: 16,
                                sm: 20,
                              },
                            },
                          }}
                        >
                          {subItem.icon}
                        </ListItemIcon>
                        <ListItemText
                          primary={subItem.text}
                          primaryTypographyProps={{
                            fontSize: {
                              xs: '0.75rem',
                              sm: '0.9rem',
                            },
                          }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Collapse>
              )}
            </Box>
          ))}
        </Box>

        {/* Divider & Logout */}
        <Divider />
        <Box>
          <ListItem disablePadding>
            <ListItemButton
              onClick={handleLogout}
              sx={{
                '&:hover': {
                  backgroundColor: '#ff5252',
                  color: '#fff',
                  '& .MuiListItemIcon-root': { color: '#fff' },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  '& svg': {
                    fontSize: {
                      xs: 18,
                      sm: 22,
                    },
                  },
                }}
              >
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText
                primary="Logout"
                primaryTypographyProps={{
                  fontSize: {
                    xs: '0.8rem',
                    sm: '0.9rem',
                  },
                }}
              />
            </ListItemButton>
          </ListItem>
        </Box>
      </List>
    </Box>
  );
};

export default SideDrawer;

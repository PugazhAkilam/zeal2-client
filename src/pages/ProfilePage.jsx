import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Grid,
  IconButton,
  Button,
  Divider
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';

import { formatDate } from '../utils/dateFormat';
import { fetchme } from '../service/auth';

const ProfilePage = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await fetchme();
        setUserData(data);
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);
console.log("userData",userData);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!userData) {
    return <div>Failed to load user data.</div>;
  }

  const displayUser = userData;

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center',  p: 3 }}>
      <Card sx={{ maxWidth: 600, width: '100%', boxShadow: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5" component="div">
              Profile
            </Typography>
           
          </Box>
          <Divider sx={{ my: 2 }} />
          <Grid container spacing={2} sx={{ alignItems: 'center' }}>
            <Grid item xs={12} sm={4} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Avatar
                alt={displayUser.name}
                src={displayUser.avatar}
                sx={{ width: 100, height: 100, fontSize: '3rem' }}
              >
                {displayUser.name ? displayUser.name.charAt(0) : ''}
              </Avatar>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography variant="h6" component="div">
                {displayUser.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {displayUser.role}
              </Typography>
            </Grid>
          </Grid>
          <Divider sx={{ my: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body1"><strong>Email:</strong> {displayUser.email}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body1"><strong>Mobile:</strong> {displayUser.mobileNumber}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body1"><strong>DOB:</strong> {formatDate(displayUser.dob)}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body1"><strong>Role:</strong> {displayUser.userType === 2 ? 'Admin' : displayUser.userType === 3 ? 'Anchor' : 'Customer'}</Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ProfilePage;
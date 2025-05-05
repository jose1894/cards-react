import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { HOST_URL } from '@/config/config';

const UserAvatar = () => {
  console.log('avatar');
  const { user } = useAuth();
  const [avatarPreview, setAvatarPreview] = useState(user.image ? user.image_url : `${HOST_URL}/storage/uploads/users/no-user.jpg`); 
  return (
    avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-8 h-8 object-cover rounded-full" />
                ) : (<></>)
  )
}

export default UserAvatar;
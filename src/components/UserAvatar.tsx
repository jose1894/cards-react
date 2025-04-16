import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { HOST_URL } from '@/config/config';

const UserAvatar = () => {
  const { user } = useAuth();
  const [avatarPreview, setAvatarPreview] = useState(user.image); 

  return (
    avatarPreview ? (
                  <img src={HOST_URL + '/' + avatarPreview} alt="Avatar" className="w-8 h-8 object-cover rounded-full" />
                ) : (<></>)
  )
}

export default UserAvatar;
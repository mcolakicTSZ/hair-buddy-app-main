import React from 'react';

export const EditProfileForm = ({ onCancel, onSuccess }: { onCancel: () => void, onSuccess: () => void }) => {
  return (
    <div>
      <h2>Edit Profile</h2>
      <p>This is a placeholder for the edit profile form.</p>
      <button onClick={onCancel}>Cancel</button>
      <button onClick={onSuccess}>Save</button>
    </div>
  );
};
